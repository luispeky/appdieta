"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import Modal from "@/components/Modal";
import type { Food } from "@/lib/types";

const CATEGORIES = [
  "Proteínas",
  "Carboidratos",
  "Frutas",
  "Laticínios",
  "Vegetais",
  "Gorduras",
  "Bebidas",
  "Outros",
];

const EMPTY = {
  id: "",
  name: "",
  brand: "",
  category: "Outros",
  kcal: "",
  protein: "",
  carb: "",
  fat: "",
  fiber: "",
  servingLabel: "",
  servingGrams: "",
};

export default function AlimentosPage() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<typeof EMPTY>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category) params.set("category", category);
    const res = await fetch(`/api/foods?${params}`);
    const data = await res.json();
    setFoods(data.foods || []);
    setLoading(false);
  }, [query, category]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  function openNew() {
    setForm(EMPTY);
    setError("");
    setModalOpen(true);
  }

  function openEdit(f: Food) {
    setForm({
      id: f.id,
      name: f.name,
      brand: f.brand || "",
      category: f.category,
      kcal: String(f.kcal),
      protein: String(f.protein),
      carb: String(f.carb),
      fat: String(f.fat),
      fiber: String(f.fiber),
      servingLabel: f.servingLabel || "",
      servingGrams: f.servingGrams != null ? String(f.servingGrams) : "",
    });
    setError("");
    setModalOpen(true);
  }

  async function save() {
    if (!form.name.trim()) {
      setError("Informe o nome do alimento.");
      return;
    }
    setSaving(true);
    const url = form.id ? `/api/foods/${form.id}` : "/api/foods";
    const res = await fetch(url, {
      method: form.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Erro ao salvar.");
      return;
    }
    setModalOpen(false);
    load();
  }

  async function remove(f: Food) {
    if (!confirm(`Excluir "${f.name}"?`)) return;
    await fetch(`/api/foods/${f.id}`, { method: "DELETE" });
    load();
  }

  const set = (k: keyof typeof EMPTY, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Alimentos</h1>
          <p className="text-sm text-slate-500">
            Valores nutricionais por 100 g. Crie seus próprios alimentos quando precisar.
          </p>
        </div>
        <button onClick={openNew} className="btn-primary">
          <Plus size={18} /> Novo alimento
        </button>
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-slate-400" />
          <input
            className="input pl-10"
            placeholder="Buscar alimento..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select className="input sm:w-56" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Todas as categorias</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Tabela */}
      <div className="card overflow-hidden">
        <div className="hidden grid-cols-12 gap-2 border-b border-slate-100 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-400 sm:grid">
          <span className="col-span-5">Alimento</span>
          <span className="col-span-2 text-right">kcal</span>
          <span className="col-span-1 text-right">Prot</span>
          <span className="col-span-1 text-right">Carb</span>
          <span className="col-span-1 text-right">Gord</span>
          <span className="col-span-2 text-right">Ações</span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-slate-400">
            <Loader2 className="animate-spin" />
          </div>
        ) : foods.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-400">Nenhum alimento encontrado.</p>
        ) : (
          <ul className="divide-y divide-slate-50">
            {foods.map((f) => (
              <li
                key={f.id}
                className="grid grid-cols-2 items-center gap-2 px-5 py-3 sm:grid-cols-12"
              >
                <div className="col-span-2 sm:col-span-5">
                  <p className="text-sm font-medium text-slate-700">
                    {f.name}
                    {!f.isPublic && (
                      <span className="ml-2 rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700">
                        meu
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400">{f.category}</p>
                </div>
                <span className="col-span-2 text-right text-sm font-semibold text-slate-600 sm:col-span-2">
                  {Math.round(f.kcal)}
                </span>
                <span className="hidden text-right text-sm text-slate-500 sm:col-span-1 sm:block">{f.protein}</span>
                <span className="hidden text-right text-sm text-slate-500 sm:col-span-1 sm:block">{f.carb}</span>
                <span className="hidden text-right text-sm text-slate-500 sm:col-span-1 sm:block">{f.fat}</span>
                <div className="col-span-2 flex justify-end gap-1 sm:col-span-2">
                  {!f.isPublic && (
                    <>
                      <button
                        onClick={() => openEdit(f)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => remove(f)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Modal de criar/editar */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Editar alimento" : "Novo alimento"}
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Nome *</label>
              <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} />
            </div>
            <div>
              <label className="label">Marca</label>
              <input className="input" value={form.brand} onChange={(e) => set("brand", e.target.value)} />
            </div>
            <div>
              <label className="label">Categoria</label>
              <select className="input" value={form.category} onChange={(e) => set("category", e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Por 100 g</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {([
              ["kcal", "Calorias"],
              ["protein", "Proteína"],
              ["carb", "Carbo."],
              ["fat", "Gordura"],
            ] as const).map(([k, label]) => (
              <div key={k}>
                <label className="label">{label}</label>
                <input
                  type="number"
                  className="input"
                  value={form[k]}
                  onChange={(e) => set(k, e.target.value)}
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Fibras</label>
              <input type="number" className="input" value={form.fiber} onChange={(e) => set("fiber", e.target.value)} />
            </div>
            <div>
              <label className="label">Porção (rótulo)</label>
              <input
                className="input"
                placeholder="1 fatia"
                value={form.servingLabel}
                onChange={(e) => set("servingLabel", e.target.value)}
              />
            </div>
            <div>
              <label className="label">Porção (g)</label>
              <input
                type="number"
                className="input"
                value={form.servingGrams}
                onChange={(e) => set("servingGrams", e.target.value)}
              />
            </div>
          </div>

          {error && <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-sm text-rose-600">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="btn-ghost flex-1">
              Cancelar
            </button>
            <button onClick={save} className="btn-primary flex-1" disabled={saving}>
              {saving && <Loader2 size={16} className="animate-spin" />}
              Salvar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
