// Cálculos nutricionais — BMR (Mifflin-St Jeor), TDEE e distribuição de macros.
import type { Profile } from "./types";

export const ACTIVITY_OPTIONS = [
  { value: "sedentary", label: "Sedentário", description: "Pouco ou nenhum exercício", factor: 1.2 },
  { value: "light", label: "Leve", description: "Exercício 1-3x por semana", factor: 1.375 },
  { value: "moderate", label: "Moderado", description: "Exercício 3-5x por semana", factor: 1.55 },
  { value: "active", label: "Ativo", description: "Exercício 6-7x por semana", factor: 1.725 },
  { value: "athlete", label: "Atleta", description: "Treino intenso / 2x ao dia", factor: 1.9 },
];

export const GOAL_OPTIONS = [
  { value: "lose", label: "Emagrecer", description: "Déficit de ~500 kcal/dia", delta: -500 },
  { value: "maintain", label: "Manter peso", description: "Manutenção calórica", delta: 0 },
  { value: "gain", label: "Ganhar massa", description: "Superávit de ~350 kcal/dia", delta: 350 },
];

export const MEALS = [
  { value: "breakfast", label: "Café da manhã", icon: "☕" },
  { value: "lunch", label: "Almoço", icon: "🍽️" },
  { value: "snack", label: "Lanche", icon: "🍎" },
  { value: "dinner", label: "Jantar", icon: "🌙" },
];

export function activityFactor(level: string): number {
  return ACTIVITY_OPTIONS.find((a) => a.value === level)?.factor ?? 1.55;
}

export function goalDelta(goal: string): number {
  return GOAL_OPTIONS.find((g) => g.value === goal)?.delta ?? 0;
}

type CalcInput = {
  sex?: string | null;
  weightKg?: number | null;
  heightCm?: number | null;
  age?: number | null;
  activityLevel?: string | null;
  goal?: string | null;
};

/** Taxa metabólica basal (Mifflin-St Jeor). */
export function bmr(i: CalcInput): number | null {
  if (!i.weightKg || !i.heightCm || !i.age) return null;
  const base = 10 * i.weightKg + 6.25 * i.heightCm - 5 * i.age;
  return Math.round(i.sex === "F" ? base - 161 : base + 5);
}

/** Gasto energético total diário. */
export function tdee(i: CalcInput): number | null {
  const base = bmr(i);
  if (base == null) return null;
  return Math.round(base * activityFactor(i.activityLevel ?? "moderate"));
}

/** Meta calórica recomendada (TDEE + objetivo). */
export function recommendedCalories(i: CalcInput): number | null {
  const total = tdee(i);
  if (total == null) return null;
  return Math.max(1200, Math.round(total + goalDelta(i.goal ?? "maintain")));
}

/** Meta calórica efetiva de um perfil (manual sobrepõe automático). */
export function effectiveCalories(p: Profile): number {
  if (p.manualCalories) return p.manualCalories;
  return (
    recommendedCalories({
      sex: p.sex,
      weightKg: p.currentWeight,
      heightCm: p.heightCm,
      age: p.age,
      activityLevel: p.activityLevel,
      goal: p.goal,
    }) ?? 2000
  );
}

/** Gramas-alvo de cada macro. */
export function macroTargets(calories: number, proteinPct: number, carbPct: number, fatPct: number) {
  return {
    protein: Math.round((calories * (proteinPct / 100)) / 4),
    carb: Math.round((calories * (carbPct / 100)) / 4),
    fat: Math.round((calories * (fatPct / 100)) / 9),
  };
}

/** IMC e classificação. */
export function bmi(weightKg?: number | null, heightCm?: number | null) {
  if (!weightKg || !heightCm) return null;
  const m = heightCm / 100;
  const value = weightKg / (m * m);
  let label = "Peso normal";
  let color = "#10b981";
  if (value < 18.5) {
    label = "Abaixo do peso";
    color = "#0ea5e9";
  } else if (value >= 25 && value < 30) {
    label = "Sobrepeso";
    color = "#f59e0b";
  } else if (value >= 30) {
    label = "Obesidade";
    color = "#f43f5e";
  }
  return { value: Math.round(value * 10) / 10, label, color };
}
