import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SEED_FOODS } from "./foods";
import { uid } from "./date";
import type { DiaryEntry, Food, Profile, WaterLog, WeightLog } from "./types";

const KEYS = {
  profile: "@nutri/profile",
  foods: "@nutri/foods", // apenas alimentos personalizados
  diary: "@nutri/diary",
  weight: "@nutri/weight",
  water: "@nutri/water",
};

export const DEFAULT_PROFILE: Profile = {
  name: "Você",
  sex: null,
  age: null,
  heightCm: null,
  currentWeight: null,
  goalWeight: null,
  activityLevel: "moderate",
  goal: "maintain",
  manualCalories: null,
  proteinPct: 30,
  carbPct: 40,
  fatPct: 30,
  waterGoalMl: 2500,
};

const SEED_AS_FOOD: Food[] = SEED_FOODS.map((f) => ({ ...f, custom: false }));

type Store = {
  loaded: boolean;
  profile: Profile;
  foods: Food[]; // seed + personalizados
  diary: DiaryEntry[];
  weight: WeightLog[];
  water: WaterLog[];

  saveProfile: (p: Profile) => Promise<void>;

  addDiary: (food: Food, grams: number, meal: string, date: string) => Promise<void>;
  updateDiaryGrams: (id: string, grams: number) => Promise<void>;
  removeDiary: (id: string) => Promise<void>;

  addFood: (f: Omit<Food, "id" | "custom">) => Promise<void>;
  updateFood: (id: string, f: Omit<Food, "id" | "custom">) => Promise<void>;
  removeFood: (id: string) => Promise<void>;

  addWater: (amountMl: number, date: string) => Promise<void>;
  removeLastWater: (date: string) => Promise<void>;

  addWeight: (weight: number, date: string, note?: string) => Promise<void>;
  removeWeight: (id: string) => Promise<void>;

  resetAll: () => Promise<void>;
};

const StoreContext = createContext<Store | null>(null);

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [customFoods, setCustomFoods] = useState<Food[]>([]);
  const [diary, setDiary] = useState<DiaryEntry[]>([]);
  const [weight, setWeight] = useState<WeightLog[]>([]);
  const [water, setWater] = useState<WaterLog[]>([]);

  useEffect(() => {
    (async () => {
      const [p, f, d, w, a] = await Promise.all([
        readJSON<Profile>(KEYS.profile, DEFAULT_PROFILE),
        readJSON<Food[]>(KEYS.foods, []),
        readJSON<DiaryEntry[]>(KEYS.diary, []),
        readJSON<WeightLog[]>(KEYS.weight, []),
        readJSON<WaterLog[]>(KEYS.water, []),
      ]);
      setProfile({ ...DEFAULT_PROFILE, ...p });
      setCustomFoods(f);
      setDiary(d);
      setWeight(w);
      setWater(a);
      setLoaded(true);
    })();
  }, []);

  const foods = useMemo(
    () => [...SEED_AS_FOOD, ...customFoods].sort((a, b) => a.name.localeCompare(b.name)),
    [customFoods]
  );

  const saveProfile = useCallback(async (p: Profile) => {
    setProfile(p);
    await AsyncStorage.setItem(KEYS.profile, JSON.stringify(p));
  }, []);

  const persistDiary = useCallback(async (next: DiaryEntry[]) => {
    setDiary(next);
    await AsyncStorage.setItem(KEYS.diary, JSON.stringify(next));
  }, []);

  const addDiary = useCallback(
    async (food: Food, grams: number, meal: string, date: string) => {
      const f = grams / 100;
      const entry: DiaryEntry = {
        id: uid(),
        date,
        meal,
        grams,
        foodName: food.name,
        kcal: Math.round(food.kcal * f),
        protein: Math.round(food.protein * f * 10) / 10,
        carb: Math.round(food.carb * f * 10) / 10,
        fat: Math.round(food.fat * f * 10) / 10,
      };
      await persistDiary([...diary, entry]);
    },
    [diary, persistDiary]
  );

  const updateDiaryGrams = useCallback(
    async (id: string, grams: number) => {
      const next = diary.map((e) => {
        if (e.id !== id) return e;
        const per100 = {
          kcal: (e.kcal / e.grams) * 100,
          protein: (e.protein / e.grams) * 100,
          carb: (e.carb / e.grams) * 100,
          fat: (e.fat / e.grams) * 100,
        };
        const f = grams / 100;
        return {
          ...e,
          grams,
          kcal: Math.round(per100.kcal * f),
          protein: Math.round(per100.protein * f * 10) / 10,
          carb: Math.round(per100.carb * f * 10) / 10,
          fat: Math.round(per100.fat * f * 10) / 10,
        };
      });
      await persistDiary(next);
    },
    [diary, persistDiary]
  );

  const removeDiary = useCallback(
    async (id: string) => {
      await persistDiary(diary.filter((e) => e.id !== id));
    },
    [diary, persistDiary]
  );

  const persistFoods = useCallback(async (next: Food[]) => {
    setCustomFoods(next);
    await AsyncStorage.setItem(KEYS.foods, JSON.stringify(next));
  }, []);

  const addFood = useCallback(
    async (f: Omit<Food, "id" | "custom">) => {
      await persistFoods([...customFoods, { ...f, id: uid(), custom: true }]);
    },
    [customFoods, persistFoods]
  );

  const updateFood = useCallback(
    async (id: string, f: Omit<Food, "id" | "custom">) => {
      await persistFoods(customFoods.map((x) => (x.id === id ? { ...f, id, custom: true } : x)));
    },
    [customFoods, persistFoods]
  );

  const removeFood = useCallback(
    async (id: string) => {
      await persistFoods(customFoods.filter((x) => x.id !== id));
    },
    [customFoods, persistFoods]
  );

  const persistWater = useCallback(async (next: WaterLog[]) => {
    setWater(next);
    await AsyncStorage.setItem(KEYS.water, JSON.stringify(next));
  }, []);

  const addWater = useCallback(
    async (amountMl: number, date: string) => {
      await persistWater([...water, { id: uid(), date, amountMl }]);
    },
    [water, persistWater]
  );

  const removeLastWater = useCallback(
    async (date: string) => {
      const ofDay = water.filter((w) => w.date === date);
      if (ofDay.length === 0) return;
      const last = ofDay[ofDay.length - 1];
      await persistWater(water.filter((w) => w.id !== last.id));
    },
    [water, persistWater]
  );

  const persistWeight = useCallback(async (next: WeightLog[]) => {
    const sorted = [...next].sort((a, b) => a.date.localeCompare(b.date));
    setWeight(sorted);
    await AsyncStorage.setItem(KEYS.weight, JSON.stringify(sorted));
  }, []);

  const addWeight = useCallback(
    async (w: number, date: string, note?: string) => {
      // um registro por dia (substitui)
      const filtered = weight.filter((x) => x.date !== date);
      const next = [...filtered, { id: uid(), date, weight: w, note: note || null }];
      await persistWeight(next);
      // sincroniza peso atual do perfil com o registro mais recente
      const latest = [...next].sort((a, b) => a.date.localeCompare(b.date)).pop();
      if (latest) await saveProfile({ ...profile, currentWeight: latest.weight });
    },
    [weight, persistWeight, profile, saveProfile]
  );

  const removeWeight = useCallback(
    async (id: string) => {
      const next = weight.filter((x) => x.id !== id);
      await persistWeight(next);
      const latest = [...next].sort((a, b) => a.date.localeCompare(b.date)).pop();
      await saveProfile({ ...profile, currentWeight: latest ? latest.weight : profile.currentWeight });
    },
    [weight, persistWeight, profile, saveProfile]
  );

  const resetAll = useCallback(async () => {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    setProfile(DEFAULT_PROFILE);
    setCustomFoods([]);
    setDiary([]);
    setWeight([]);
    setWater([]);
  }, []);

  const value: Store = {
    loaded,
    profile,
    foods,
    diary,
    weight,
    water,
    saveProfile,
    addDiary,
    updateDiaryGrams,
    removeDiary,
    addFood,
    updateFood,
    removeFood,
    addWater,
    removeLastWater,
    addWeight,
    removeWeight,
    resetAll,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore deve ser usado dentro de StoreProvider");
  return ctx;
}
