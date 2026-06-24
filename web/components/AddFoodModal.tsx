"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Loader2, Plus } from "lucide-react";
import Modal from "./Modal";
import { MEALS } from "@/lib/nutrition";
import type { Food } from "@/lib/types";

export default function AddFoodModal({
  open,
  onClose,
  date,
  defaultMeal = "breakfast",
  onAdded,
}: {
  open: boolean;
  onClose: () => void;
  date: string;
  defaultMeal?: string;
  onAdded: () => void;
}) {
  const [query, setQuery] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Food | null>(null);
  const [meal, setMeal] = useState(defaultMeal);
  const [grams, setGrams] = useState<number>(100);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setMeal(defaultMeal);
      setSelected(null);
      setQuery("");
      setGrams(100);
    }
  }, [open, defaultMeal]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(async () => {
      setLoading(true);
      const res = await fetch(`/api/foods?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setFoods(data.foods || []);
      setLoading(false);
    }, 250);
    return () => clearTimeout(t);
  }, [query, open]);

  function pick(f: Food) {
    setSelected(f);
    setGrams(f.servingGrams || 100);
  }

  const preview = useMemo(() => {
    if (!selected) return null;
    const f = grams / 100;
    return {
      kcal: Math.round(selected.kcal * f),
      protein: +(selected.protein * f).toFixed(1),
      carb: +(selected.carb * f).toFixed(1),
      fat: +(selected.fat * f).toFixed(1),
    };
  }, [selected, grams]);

  async function save() {
    if (!selected || !grams) return;
    setSaving(true);
    await fetch("/api/diary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ foodId: selected.id, grams, meal, date }),
    });
    setSaving(false);
    onAdded();
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose} title="Adicionar alimento" maxWidth="max-w-xl">
      {!selected ? (
        <div>
          <div className="relative">
            <Search size={18} className="absolute left-3 top-3 text-slate-400" />
            <input
              autoFocus
              className="input pl-10"
              placeholder="Buscar alimento (ex.: arroz, frango, banana)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="mt-3 max-h-80 space-y-1.5 overflow-y-auto">
            {loading && (
              <div className="flex items-center justify-center py-8 text-slate-400">
                <Loader2 className="animate-spin" />
              </div>
            )}
            {!loading && foods.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-400">Nenhum alimento encontrado.</p>
            )}
            {!loading &&
              foods.map((f) => (
                <button
                  key={f.id}
                  onClick={() => pick(f)}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5 text-left transition hover:border-brand-200 hover:bg-brand-50/50"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {f.name}
                      {!f.isPublic && (
                        <span className="ml-2 rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700">
                          meu
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-400">
                      {f.category} · {Math.round(f.kcal)} kcal/100g
                    </p>
                  </div>
                  <Plus size={18} className="text-brand-500" />
                </button>
              ))}
          </div>
        </div>
      ) : (
        <div>
          <button
            onClick={() => setSelected(null)}
            className="mb-3 text-sm text-slate-500 hover:text-brand-600"
          >
            ← voltar à busca
          </button>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-semibold text-slate-800">{selected.name}</p>
            <p className="text-xs text-slate-400">
              {selected.category} · {Math.round(selected.kcal)} kcal por 100 g
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <label className="label">Refeição</label>
              <select className="input" value={meal} onChange={(e) => setMeal(e.target.value)}>
                {MEALS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.icon} {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Quantidade (g)</label>
              <input
                type="number"
                min={1}
                className="input"
                value={grams}
                onChange={(e) => setGrams(Number(e.target.value))}
              />
              {selected.servingLabel && selected.servingGrams && (
                <button
                  onClick={() => setGrams(selected.servingGrams!)}
                  className="mt-1 text-xs text-brand-600 hover:underline"
                >
                  porção: {selected.servingLabel} ({selected.servingGrams} g)
                </button>
              )}
            </div>
          </div>

          {preview && (
            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
              {[
                { label: "kcal", value: preview.kcal, color: "text-brand-600" },
                { label: "Prot", value: `${preview.protein}g`, color: "text-protein" },
                { label: "Carb", value: `${preview.carb}g`, color: "text-carb" },
                { label: "Gord", value: `${preview.fat}g`, color: "text-fat" },
              ].map((m) => (
                <div key={m.label} className="rounded-xl bg-slate-50 py-2.5">
                  <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
                  <p className="text-[11px] text-slate-400">{m.label}</p>
                </div>
              ))}
            </div>
          )}

          <button onClick={save} className="btn-primary mt-5 w-full py-3" disabled={saving}>
            {saving && <Loader2 size={18} className="animate-spin" />}
            Adicionar ao diário
          </button>
        </div>
      )}
    </Modal>
  );
}
