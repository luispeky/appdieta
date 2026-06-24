export type Sex = "M" | "F" | null;

export type Profile = {
  name: string;
  sex: Sex;
  age: number | null;
  heightCm: number | null;
  currentWeight: number | null;
  goalWeight: number | null;
  activityLevel: string; // sedentary | light | moderate | active | athlete
  goal: string; // lose | maintain | gain
  manualCalories: number | null; // se definido, sobrepõe o cálculo automático
  proteinPct: number;
  carbPct: number;
  fatPct: number;
  waterGoalMl: number;
};

export type Food = {
  id: string;
  name: string;
  category: string;
  kcal: number; // por 100 g
  protein: number;
  carb: number;
  fat: number;
  fiber: number;
  servingLabel?: string | null;
  servingGrams?: number | null;
  custom?: boolean; // criado pelo usuário
};

export type DiaryEntry = {
  id: string;
  date: string; // YYYY-MM-DD
  meal: string; // breakfast | lunch | snack | dinner
  grams: number;
  foodName: string;
  kcal: number;
  protein: number;
  carb: number;
  fat: number;
};

export type WeightLog = {
  id: string;
  date: string; // YYYY-MM-DD
  weight: number;
  note?: string | null;
};

export type WaterLog = {
  id: string;
  date: string; // YYYY-MM-DD
  amountMl: number;
};
