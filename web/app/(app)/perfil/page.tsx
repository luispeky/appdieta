"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Calculator, Check, Sparkles } from "lucide-react";
import {
  ACTIVITY_OPTIONS,
  GOAL_OPTIONS,
  bmr,
  tdee,
  recommendedCalories,
  macroTargets,
} from "@/lib/nutrition";
import type { Profile } from "@/lib/types";

export default function PerfilPage() {
  const [p, setP] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [autoCalc, setAutoCalc] = useState(true);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setP(d.profile));
  }, []);

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) =>
    setP((prev) => (prev ? { ...prev, [k]: v } : prev));

  const calc = useMemo(() => {
    if (!p) return null;
    const input = {
      sex: p.sex,
      weightKg: p.currentWeight,
      heightCm: p.heightCm,
      age: p.age,
      activityLevel: p.activityLevel,
      goal: p.goal,
    };
    const rec = recommendedCalories(input);
    return {
      bmr: bmr(input),
      tdee: tdee(input),
      recommended: rec,
    };
  }, [p]);

  // Aplica meta calculada quando autoCalc está ligado
  const effectiveCalories = useMemo(() => {
    if (!p) return null;
    if (autoCalc && calc?.recommended) return calc.recommended;
    return p.targetCalories ?? calc?.recommended ?? null;
  }, [p, autoCalc, calc]);

  const macros = useMemo(() => {
    if (!p || !effectiveCalories) return null;
    return macroTargets(effectiveCalories, p.proteinPct, p.carbPct, p.fatPct);
  }, [p, effectiveCalories]);

  const macroSum = p ? p.proteinPct + p.carbPct + p.fatPct : 0;

  async function save() {
    if (!p) return;
    setSaving(true);
    const body = { ...p, targetCalories: autoCalc ? null : p.targetCalories };
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const d = await res.json();
    if (res.ok) {
      setP(d.profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
    setSaving(false);
  }

  if (!p) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Perfil & metas</h1>
        <p className="text-sm text-slate-500">
          Seus dados definem suas metas de calorias e macros. Atualize sempre que mudar.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Coluna esquerda — formulário */}
        <div className="space-y-6 lg:col-span-2">
          {/* Dados pessoais */}
          <div className="card p-6">
            <h2 className="mb-4 font-semibold text-slate-800">Dados pessoais</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="col-span-2 sm:col-span-3">
                <label className="label">Nome</label>
                <input className="input" value={p.name} onChange={(e) => set("name", e.target.value)} />
              </div>
              <div>
                <label className="label">Sexo</label>
                <select className="input" value={p.sex ?? ""} onChange={(e) => set("sex", e.target.value || null)}>
                  <option value="">—</option>
                  <option value="M">Masculino</option>
                  <option value="F">Feminino</option>
                </select>
              </div>
              <div>
                <label className="label">Idade</label>
                <input
                  type="number"
                  className="input"
                  value={p.age ?? ""}
                  onChange={(e) => set("age", e.target.value ? Number(e.target.value) : null)}
                />
              </div>
              <div>
                <label className="label">Altura (cm)</label>
                <input
                  type="number"
                  className="input"
                  value={p.heightCm ?? ""}
                  onChange={(e) => set("heightCm", e.target.value ? Number(e.target.value) : null)}
                />
              </div>
              <div>
                <label className="label">Peso atual (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  className="input"
                  value={p.currentWeight ?? ""}
                  onChange={(e) => set("currentWeight", e.target.value ? Number(e.target.value) : null)}
                />
              </div>
              <div>
                <label className="label">Peso meta (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  className="input"
                  value={p.goalWeight ?? ""}
                  onChange={(e) => set("goalWeight", e.target.value ? Number(e.target.value) : null)}
                />
              </div>
            </div>
          </div>

          {/* Nível de atividade */}
          <div className="card p-6">
            <h2 className="mb-4 font-semibold text-slate-800">Nível de atividade</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {ACTIVITY_OPTIONS.map((a) => (
                <button
                  key={a.value}
                  onClick={() => set("activityLevel", a.value)}
                  className={`rounded-xl border p-3 text-left transition ${
                    p.activityLevel === a.value
                      ? "border-brand-500 bg-brand-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-700">{a.label}</p>
                  <p className="text-xs text-slate-400">{a.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Objetivo */}
          <div className="card p-6">
            <h2 className="mb-4 font-semibold text-slate-800">Objetivo</h2>
            <div className="grid gap-2 sm:grid-cols-3">
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g.value}
                  onClick={() => set("goal", g.value)}
                  className={`rounded-xl border p-3 text-center transition ${
                    p.goal === g.value
                      ? "border-brand-500 bg-brand-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-700">{g.label}</p>
                  <p className="text-xs text-slate-400">{g.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Macros e água */}
          <div className="card p-6">
            <h2 className="mb-1 font-semibold text-slate-800">Distribuição de macros</h2>
            <p className={`mb-4 text-xs ${macroSum === 100 ? "text-slate-400" : "text-rose-500"}`}>
              Soma atual: {macroSum}% {macroSum !== 100 && "(o ideal é somar 100%)"}
            </p>
            <div className="grid grid-cols-3 gap-4">
              {([
                ["proteinPct", "Proteínas", "text-protein"],
                ["carbPct", "Carboidratos", "text-carb"],
                ["fatPct", "Gorduras", "text-fat"],
              ] as const).map(([k, label, color]) => (
                <div key={k}>
                  <label className={`label ${color}`}>{label}</label>
                  <div className="relative">
                    <input
                      type="number"
                      className="input pr-7"
                      value={p[k]}
                      onChange={(e) => set(k, Number(e.target.value) as never)}
                    />
                    <span className="absolute right-3 top-2.5 text-sm text-slate-400">%</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4">
              <label className="label">Meta de água diária (ml)</label>
              <input
                type="number"
                step="100"
                className="input sm:w-48"
                value={p.waterGoalMl}
                onChange={(e) => set("waterGoalMl", Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        {/* Coluna direita — resumo das metas */}
        <div className="space-y-6">
          <div className="card sticky top-6 p-6">
            <div className="mb-4 flex items-center gap-2">
              <Calculator size={18} className="text-brand-600" />
              <h2 className="font-semibold text-slate-800">Suas metas calculadas</h2>
            </div>

            {calc?.bmr == null ? (
              <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
                Preencha sexo, idade, altura e peso para calcular suas metas.
              </p>
            ) : (
              <div className="space-y-3">
                <Row label="Taxa metabólica basal" value={`${calc.bmr} kcal`} />
                <Row label="Gasto total (GET)" value={`${calc.tdee} kcal`} />

                <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-700 p-5 text-center text-white">
                  <p className="text-xs uppercase tracking-wide text-brand-100">Meta calórica diária</p>
                  <p className="my-1 text-4xl font-bold">{effectiveCalories}</p>
                  <p className="text-xs text-brand-100">kcal por dia</p>
                </div>

                {macros && (
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: "Prot", value: macros.protein, color: "text-protein" },
                      { label: "Carb", value: macros.carb, color: "text-carb" },
                      { label: "Gord", value: macros.fat, color: "text-fat" },
                    ].map((m) => (
                      <div key={m.label} className="rounded-xl bg-slate-50 py-2.5">
                        <p className={`text-lg font-bold ${m.color}`}>{m.value}g</p>
                        <p className="text-[11px] text-slate-400">{m.label}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Toggle auto x manual */}
                <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                  <span className="flex items-center gap-2 text-sm text-slate-600">
                    <Sparkles size={15} className="text-brand-500" /> Calcular meta automaticamente
                  </span>
                  <input
                    type="checkbox"
                    checked={autoCalc}
                    onChange={(e) => setAutoCalc(e.target.checked)}
                    className="h-4 w-4 accent-brand-600"
                  />
                </label>

                {!autoCalc && (
                  <div>
                    <label className="label">Meta calórica manual</label>
                    <input
                      type="number"
                      className="input"
                      value={p.targetCalories ?? ""}
                      onChange={(e) => set("targetCalories", e.target.value ? Number(e.target.value) : null)}
                    />
                  </div>
                )}
              </div>
            )}

            <button onClick={save} className="btn-primary mt-5 w-full py-3" disabled={saving}>
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : saved ? (
                <Check size={18} />
              ) : null}
              {saved ? "Salvo!" : "Salvar perfil"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-50 pb-2 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-semibold text-slate-700">{value}</span>
    </div>
  );
}
