// Cálculos nutricionais — BMR (Mifflin-St Jeor), TDEE e distribuição de macros.

export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "athlete";

export type Goal = "lose" | "maintain" | "gain";

export const ACTIVITY_OPTIONS: {
  value: ActivityLevel;
  label: string;
  description: string;
  factor: number;
}[] = [
  { value: "sedentary", label: "Sedentário", description: "Pouco ou nenhum exercício", factor: 1.2 },
  { value: "light", label: "Leve", description: "Exercício 1-3x por semana", factor: 1.375 },
  { value: "moderate", label: "Moderado", description: "Exercício 3-5x por semana", factor: 1.55 },
  { value: "active", label: "Ativo", description: "Exercício 6-7x por semana", factor: 1.725 },
  { value: "athlete", label: "Atleta", description: "Treino intenso / 2x ao dia", factor: 1.9 },
];

export const GOAL_OPTIONS: {
  value: Goal;
  label: string;
  description: string;
  delta: number; // ajuste calórico aplicado ao TDEE
}[] = [
  { value: "lose", label: "Emagrecer", description: "Déficit de ~500 kcal/dia", delta: -500 },
  { value: "maintain", label: "Manter peso", description: "Manutenção calórica", delta: 0 },
  { value: "gain", label: "Ganhar massa", description: "Superávit de ~350 kcal/dia", delta: 350 },
];

export const MEALS: { value: string; label: string; icon: string }[] = [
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

/** Taxa metabólica basal (Mifflin-St Jeor). */
export function bmr(input: {
  sex?: string | null;
  weightKg?: number | null;
  heightCm?: number | null;
  age?: number | null;
}): number | null {
  const { sex, weightKg, heightCm, age } = input;
  if (!weightKg || !heightCm || !age) return null;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(sex === "F" ? base - 161 : base + 5);
}

/** Gasto energético total diário. */
export function tdee(input: {
  sex?: string | null;
  weightKg?: number | null;
  heightCm?: number | null;
  age?: number | null;
  activityLevel?: string | null;
}): number | null {
  const base = bmr(input);
  if (base == null) return null;
  return Math.round(base * activityFactor(input.activityLevel ?? "moderate"));
}

/** Meta calórica recomendada a partir do TDEE + objetivo. */
export function recommendedCalories(input: {
  sex?: string | null;
  weightKg?: number | null;
  heightCm?: number | null;
  age?: number | null;
  activityLevel?: string | null;
  goal?: string | null;
}): number | null {
  const total = tdee(input);
  if (total == null) return null;
  return Math.max(1200, Math.round(total + goalDelta(input.goal ?? "maintain")));
}

/** Gramas-alvo de cada macro a partir de calorias e percentuais. */
export function macroTargets(calories: number, proteinPct: number, carbPct: number, fatPct: number) {
  return {
    protein: Math.round((calories * (proteinPct / 100)) / 4),
    carb: Math.round((calories * (carbPct / 100)) / 4),
    fat: Math.round((calories * (fatPct / 100)) / 9),
  };
}

/** Índice de massa corporal e classificação. */
export function bmi(weightKg?: number | null, heightCm?: number | null) {
  if (!weightKg || !heightCm) return null;
  const m = heightCm / 100;
  const value = weightKg / (m * m);
  let label = "Peso normal";
  let color = "text-brand-600";
  if (value < 18.5) {
    label = "Abaixo do peso";
    color = "text-water";
  } else if (value >= 25 && value < 30) {
    label = "Sobrepeso";
    color = "text-carb";
  } else if (value >= 30) {
    label = "Obesidade";
    color = "text-fat";
  }
  return { value: +value.toFixed(1), label, color };
}
