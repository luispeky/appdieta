"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Flame,
  Droplets,
  TrendingDown,
  Trophy,
  GlassWater,
  Minus,
  ArrowRight,
} from "lucide-react";
import ProgressRing from "@/components/ProgressRing";
import MacroBar from "@/components/MacroBar";
import WeightChart from "@/components/WeightChart";
import AddFoodModal from "@/components/AddFoodModal";
import { MEALS } from "@/lib/nutrition";
import { formatDateLong, todayStr, num } from "@/lib/utils";
import type { DashboardData } from "@/lib/types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const today = todayStr();

  const load = useCallback(async () => {
    const res = await fetch(`/api/dashboard?date=${today}`);
    if (res.ok) setData(await res.json());
  }, [today]);

  useEffect(() => {
    load();
  }, [load]);

  async function addWater(amount: number) {
    await fetch("/api/water", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amountMl: amount, date: today }),
    });
    load();
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid gap-4 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  const kcalLeft = Math.max(data.target.kcal - data.consumed.kcal, 0);
  const kcalOver = data.consumed.kcal > data.target.kcal;
  const waterPct = data.target.waterMl > 0 ? Math.min(data.waterMl / data.target.waterMl, 1) : 0;
  const lost =
    data.startWeight != null && data.currentWeight != null
      ? +(data.startWeight - data.currentWeight).toFixed(1)
      : null;

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Olá! 👋</h1>
          <p className="text-sm capitalize text-slate-500">{formatDateLong(data.date)}</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus size={18} /> Registrar refeição
        </button>
      </div>

      {/* Cards de resumo */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Calorias */}
        <div className="card flex flex-col items-center justify-center p-6 lg:row-span-1">
          <ProgressRing
            value={data.consumed.kcal}
            max={data.target.kcal}
            color={kcalOver ? "#f43f5e" : "#10b981"}
          >
            <Flame size={20} className={kcalOver ? "text-rose-500" : "text-brand-500"} />
            <p className="mt-1 text-3xl font-bold text-slate-800">{num(kcalLeft)}</p>
            <p className="text-xs text-slate-400">{kcalOver ? "acima da meta" : "kcal restantes"}</p>
          </ProgressRing>
          <div className="mt-4 flex w-full justify-around text-center text-sm">
            <div>
              <p className="font-semibold text-slate-700">{num(data.consumed.kcal)}</p>
              <p className="text-xs text-slate-400">consumido</p>
            </div>
            <div>
              <p className="font-semibold text-slate-700">{num(data.target.kcal)}</p>
              <p className="text-xs text-slate-400">meta</p>
            </div>
          </div>
        </div>

        {/* Macros */}
        <div className="card flex flex-col justify-center gap-4 p-6">
          <p className="text-sm font-semibold text-slate-700">Macronutrientes de hoje</p>
          <MacroBar label="Proteínas" value={data.consumed.protein} max={data.target.protein} color="#6366f1" />
          <MacroBar label="Carboidratos" value={data.consumed.carb} max={data.target.carb} color="#f59e0b" />
          <MacroBar label="Gorduras" value={data.consumed.fat} max={data.target.fat} color="#ec4899" />
        </div>

        {/* Água */}
        <div className="card flex flex-col justify-between p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">Hidratação</p>
            <Droplets size={18} className="text-water" />
          </div>
          <div className="my-3 text-center">
            <p className="text-3xl font-bold text-water">
              {(data.waterMl / 1000).toFixed(1)}
              <span className="text-lg font-medium text-slate-400"> / {(data.target.waterMl / 1000).toFixed(1)} L</span>
            </p>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-sky-100">
            <div
              className="h-full rounded-full bg-water transition-all duration-500"
              style={{ width: `${waterPct * 100}%` }}
            />
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => addWater(250)} className="btn-ghost flex-1 py-2 text-sky-600">
              <GlassWater size={16} /> +250ml
            </button>
            <button onClick={() => addWater(500)} className="btn-ghost flex-1 py-2 text-sky-600">
              <GlassWater size={16} /> +500ml
            </button>
            <button onClick={() => addWater(-250)} className="btn-ghost px-3 py-2 text-slate-500">
              <Minus size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Estatísticas rápidas */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={<Trophy size={18} className="text-amber-500" />}
          label="Sequência"
          value={`${data.streak} ${data.streak === 1 ? "dia" : "dias"}`}
          hint="registros seguidos"
        />
        <StatCard
          icon={<Flame size={18} className="text-brand-500" />}
          label="Peso atual"
          value={data.currentWeight != null ? `${num(data.currentWeight)} kg` : "—"}
          hint={data.goalWeight != null ? `meta ${num(data.goalWeight)} kg` : "defina sua meta"}
        />
        <StatCard
          icon={<TrendingDown size={18} className="text-emerald-500" />}
          label="Perda total"
          value={lost != null ? `${lost > 0 ? "" : "+"}${num(Math.abs(lost))} kg` : "—"}
          hint="desde o início"
        />
        <StatCard
          icon={<Droplets size={18} className="text-water" />}
          label="Água hoje"
          value={`${(data.waterMl / 1000).toFixed(1)} L`}
          hint={`${Math.round(waterPct * 100)}% da meta`}
        />
      </div>

      {/* Refeições + Peso */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Refeições de hoje */}
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">Refeições de hoje</p>
            <Link href="/diario" className="flex items-center gap-1 text-sm text-brand-600 hover:underline">
              ver diário <ArrowRight size={14} />
            </Link>
          </div>
          <div className="space-y-3">
            {MEALS.map((m) => {
              const items = data.meals[m.value] || [];
              const total = items.reduce((s, e) => s + e.kcal, 0);
              return (
                <div key={m.value} className="rounded-xl border border-slate-100 p-3.5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-700">
                      {m.icon} {m.label}
                    </p>
                    <span className="text-sm font-semibold text-slate-500">{num(total)} kcal</span>
                  </div>
                  {items.length > 0 ? (
                    <ul className="mt-2 space-y-1">
                      {items.map((e) => (
                        <li key={e.id} className="flex justify-between text-sm text-slate-500">
                          <span>
                            {e.foodName} <span className="text-slate-400">· {num(e.grams)} g</span>
                          </span>
                          <span className="tabular-nums">{num(e.kcal)} kcal</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-slate-400">Nada registrado ainda.</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Mini gráfico de peso */}
        <div className="card p-6">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">Evolução do peso</p>
            <Link href="/peso" className="text-sm text-brand-600 hover:underline">
              detalhes
            </Link>
          </div>
          <WeightChart data={data.weightSeries} goal={data.goalWeight} height={200} />
        </div>
      </div>

      <AddFoodModal open={modalOpen} onClose={() => setModalOpen(false)} date={today} onAdded={load} />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50">{icon}</div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
      </div>
      <p className="mt-2 text-xl font-bold text-slate-800">{value}</p>
      <p className="text-xs text-slate-400">{hint}</p>
    </div>
  );
}
