export type Profile = {
  id: string;
  name: string;
  email: string;
  sex: string | null;
  age: number | null;
  heightCm: number | null;
  currentWeight: number | null;
  goalWeight: number | null;
  activityLevel: string;
  goal: string;
  targetCalories: number | null;
  proteinPct: number;
  carbPct: number;
  fatPct: number;
  waterGoalMl: number;
};

export type Food = {
  id: string;
  name: string;
  brand: string | null;
  category: string;
  kcal: number;
  protein: number;
  carb: number;
  fat: number;
  fiber: number;
  servingLabel: string | null;
  servingGrams: number | null;
  isPublic: boolean;
  userId: string | null;
};

export type DiaryEntry = {
  id: string;
  date: string;
  meal: string;
  grams: number;
  kcal: number;
  protein: number;
  carb: number;
  fat: number;
  foodId: string | null;
  foodName: string;
};

export type WeightLog = {
  id: string;
  date: string;
  weight: number;
  note: string | null;
};

export type DashboardData = {
  date: string;
  target: { kcal: number; protein: number; carb: number; fat: number; waterMl: number };
  consumed: { kcal: number; protein: number; carb: number; fat: number };
  waterMl: number;
  meals: Record<string, DiaryEntry[]>;
  weightSeries: { date: string; weight: number }[];
  currentWeight: number | null;
  goalWeight: number | null;
  startWeight: number | null;
  streak: number;
};
