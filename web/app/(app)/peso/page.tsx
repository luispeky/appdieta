"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Loader2, TrendingDown, Target, Scale } from "lucide-react";
import WeightChart from "@/components/WeightChart";
import Modal from "@/components/Modal";
import { bmi } from "@/lib/nutrition";
import { formatDateLong, todayStr, num } from "@/lib/utils";
import type { Profile, WeightLog } from "@/lib/types";

export default function PesoPage() {
  const [logs, setLogs] = useState<WeightLog[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [weight, setWeight] = useState("");
  const [date, setDate] = useState(todayStr());
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const [w, p] = await Promise.all([
      fetch("/api/weight").then((r) => r.json()),
      fetch("/api/profile").then((r) => r.json()),
    ]);
    setLogs(w.logs || []);
    setProfile(p.profile || null);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save() {
    if (!weight) return;
    setSaving(true);
    await fetch("/api/weight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight: Number(weight), date, note }),
    });
    setSaving(false);
    setModalOpen(false);
    setWeight("");
    setNote("");
    setDate(todayStr());
    load();
  }

  async function remove(id: string) {
    if (!confirm("Excluir este registro de peso?")) return;
    await fetch(`/api/weight/${id}`, { method: "DELETE" });
    load();
  }

  const series = logs.map((l) => ({ date: l.date, weight: l.weight }));
  const current = logs.length ? logs[logs.length - 1].weight : profile?.currentWeight ?? null;
  const start = logs.length ? logs[0].weight : null;
  const diff = current != null && start != null ? +(current - start).toFixed(1) : null;
  const toGoal =
    current != null && profile?.goalWeight != null ? +(current - profile.goalWeight).toFixed(1) : null;
  const imc = bmi(current, profile?.heightCm);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Peso & progresso</h1>
          <p className="text-sm text-slate-500">Acompanhe sua evolução ao longo do tempo.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus size={18} /> Registrar peso
        </button>
      </div>

      {/* Cartões */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon={<Scale size={18} className="text-brand-500" />} label="Peso atual" value={current != null ? `${num(current)} kg` : "—"} />
        <Stat
          icon={<TrendingDown size={18} className="text-emerald-500" />}
          label="Variação total"
          value={diff != null ? `${diff > 0 ? "+" : ""}${num(diff)} kg` : "—"}
        />
        <Stat
          icon={<Target size={18} className="text-carb" />}
          label="Falta p/ meta"
          value={toGoal != null ? `${num(Math.abs(toGoal))} kg` : "—"}
        />
        <Stat
          icon={<Scale size={18} className="text-water" />}
          label="IMC"
          value={imc ? `${imc.value}` : "—"}
          hint={imc?.label}
          hintColor={imc?.color}
        />
      </div>

      {/* Gráfico */}
      <div className="card p-6">
        <p className="mb-3 text-sm font-semibold text-slate-700">Curva de peso</p>
        <WeightChart data={series} goal={profile?.goalWeight} height={260} />
      </div>

      {/* Histórico */}
      <div className="card overflow-hidden">
        <p className="border-b border-slate-100 px-5 py-3.5 text-sm font-semibold text-slate-700">
          Histórico de registros
        </p>
        {logs.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-400">Nenhum peso registrado ainda.</p>
        ) : (
          <ul className="divide-y divide-slate-50">
            {[...logs].reverse().map((l, i, arr) => {
              const prev = arr[i + 1];
              const delta = prev ? +(l.weight - prev.weight).toFixed(1) : null;
              return (
                <li key={l.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-sm font-medium capitalize text-slate-700">{formatDateLong(l.date)}</p>
                    {l.note && <p className="text-xs text-slate-400">{l.note}</p>}
                  </div>
                  <div className="flex items-center gap-4">
                    {delta != null && (
                      <span
                        className={`text-xs font-medium ${
                          delta < 0 ? "text-emerald-500" : delta > 0 ? "text-rose-400" : "text-slate-400"
                        }`}
                      >
                        {delta > 0 ? "+" : ""}
                        {num(delta)} kg
                      </span>
                    )}
                    <span className="text-sm font-bold text-slate-700">{num(l.weight)} kg</span>
                    <button
                      onClick={() => remove(l.id)}
                      className="rounded-lg p-1.5 text-slate-300 hover:bg-rose-50 hover:text-rose-500"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Registrar peso">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Peso (kg)</label>
              <input
                type="number"
                step="0.1"
                autoFocus
                className="input"
                placeholder="82.5"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Data</label>
              <input type="date" max={todayStr()} className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Observação (opcional)</label>
            <input className="input" placeholder="Ex.: após treino, em jejum..." value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <button onClick={save} className="btn-primary w-full" disabled={saving || !weight}>
            {saving && <Loader2 size={16} className="animate-spin" />}
            Salvar registro
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  hint,
  hintColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
  hintColor?: string;
}) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50">{icon}</div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
      </div>
      <p className="mt-2 text-xl font-bold text-slate-800">{value}</p>
      {hint && <p className={`text-xs font-medium ${hintColor || "text-slate-400"}`}>{hint}</p>}
    </div>
  );
}
