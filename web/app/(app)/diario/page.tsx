"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2, Flame } from "lucide-react";
import AddFoodModal from "@/components/AddFoodModal";
import { MEALS } from "@/lib/nutrition";
import { addDays, formatDateLong, isToday, todayStr, num } from "@/lib/utils";
import type { DiaryEntry, Profile } from "@/lib/types";

export default function DiarioPage() {
  const [date, setDate] = useState(todayStr());
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [modalMeal, setModalMeal] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [d, p] = await Promise.all([
      fetch(`/api/diary?date=${date}`).then((r) => r.json()),
      profile ? Promise.resolve({ profile }) : fetch("/api/profile").then((r) => r.json()),
    ]);
    setEntries(d.entries || []);
    if (p.profile) setProfile(p.profile);
    setLoading(false);
  }, [date, profile]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  async function remove(id: string) {
    await fetch(`/api/diary/${id}`, { method: "DELETE" });
    load();
  }

  const totals = entries.reduce(
    (a, e) => ({
      kcal: a.kcal + e.kcal,
      protein: a.protein + e.protein,
      carb: a.carb + e.carb,
      fat: a.fat + e.fat,
    }),
    { kcal: 0, protein: 0, carb: 0, fat: 0 }
  );

  const targetKcal = profile?.targetCalories ?? 2000;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Diário alimentar</h1>
        <p className="text-sm text-slate-500">Registre tudo o que você comeu no dia.</p>
      </div>

      {/* Navegação de data */}
      <div className="card flex items-center justify-between p-3">
        <button onClick={() => setDate(addDays(date, -1))} className="btn-ghost px-3 py-2">
          <ChevronLeft size={18} />
        </button>
        <div className="text-center">
          <p className="font-semibold capitalize text-slate-800">{formatDateLong(date)}</p>
          {!isToday(date) && (
            <button onClick={() => setDate(todayStr())} className="text-xs text-brand-600 hover:underline">
              voltar para hoje
            </button>
          )}
        </div>
        <button
          onClick={() => setDate(addDays(date, 1))}
          disabled={isToday(date)}
          className="btn-ghost px-3 py-2"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Resumo do dia */}
      <div className="card grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
        <Summary label="Calorias" value={`${num(totals.kcal)}`} sub={`/ ${num(targetKcal)} kcal`} color="text-brand-600" icon={<Flame size={16} />} />
        <Summary label="Proteínas" value={`${num(totals.protein)}g`} color="text-protein" />
        <Summary label="Carboidratos" value={`${num(totals.carb)}g`} color="text-carb" />
        <Summary label="Gorduras" value={`${num(totals.fat)}g`} color="text-fat" />
      </div>

      {/* Refeições */}
      <div className="space-y-4">
        {MEALS.map((m) => {
          const items = entries.filter((e) => e.meal === m.value);
          const mealKcal = items.reduce((s, e) => s + e.kcal, 0);
          return (
            <div key={m.value} className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                <div>
                  <p className="font-semibold text-slate-800">
                    {m.icon} {m.label}
                  </p>
                  <p className="text-xs text-slate-400">{num(mealKcal)} kcal</p>
                </div>
                <button onClick={() => setModalMeal(m.value)} className="btn-ghost px-3 py-2 text-brand-600">
                  <Plus size={16} /> Adicionar
                </button>
              </div>
              {items.length > 0 ? (
                <ul className="divide-y divide-slate-50">
                  {items.map((e) => (
                    <li key={e.id} className="flex items-center justify-between px-5 py-3">
                      <div>
                        <p className="text-sm font-medium text-slate-700">{e.foodName}</p>
                        <p className="text-xs text-slate-400">
                          {num(e.grams)} g · P {num(e.protein)} · C {num(e.carb)} · G {num(e.fat)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold tabular-nums text-slate-600">
                          {num(e.kcal)} kcal
                        </span>
                        <button
                          onClick={() => remove(e.id)}
                          className="rounded-lg p-1.5 text-slate-300 transition hover:bg-rose-50 hover:text-rose-500"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-5 text-center text-sm text-slate-400">
                  {loading ? "Carregando..." : "Nenhum alimento nesta refeição."}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <AddFoodModal
        open={modalMeal !== null}
        onClose={() => setModalMeal(null)}
        date={date}
        defaultMeal={modalMeal || "breakfast"}
        onAdded={load}
      />
    </div>
  );
}

function Summary({
  label,
  value,
  sub,
  color,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  color: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="text-center sm:text-left">
      <p className="flex items-center justify-center gap-1 text-xs font-medium text-slate-400 sm:justify-start">
        {icon} {label}
      </p>
      <p className={`mt-1 text-xl font-bold ${color}`}>
        {value} {sub && <span className="text-xs font-normal text-slate-400">{sub}</span>}
      </p>
    </div>
  );
}
