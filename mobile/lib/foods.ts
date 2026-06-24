import type { Food } from "./types";

// Banco de alimentos padrão — valores por 100 g / 100 ml (aproximados, base TACO/USDA).
// Os ids "p-*" são fixos para que registros antigos no diário continuem ligados.
type SeedFood = Omit<Food, "id" | "custom"> & { id: string };

export const SEED_FOODS: SeedFood[] = [
  // Proteínas
  { id: "p-frango", name: "Peito de frango grelhado", category: "Proteínas", kcal: 165, protein: 31, carb: 0, fat: 3.6, fiber: 0, servingLabel: "1 filé", servingGrams: 120 },
  { id: "p-patinho", name: "Patinho moído cozido", category: "Proteínas", kcal: 219, protein: 27, carb: 0, fat: 12, fiber: 0, servingGrams: 100 },
  { id: "p-ovo", name: "Ovo de galinha cozido", category: "Proteínas", kcal: 155, protein: 13, carb: 1.1, fat: 11, fiber: 0, servingLabel: "1 ovo", servingGrams: 50 },
  { id: "p-tilapia", name: "Filé de tilápia grelhado", category: "Proteínas", kcal: 128, protein: 26, carb: 0, fat: 2.7, fiber: 0, servingGrams: 100 },
  { id: "p-atum", name: "Atum em água (lata)", category: "Proteínas", kcal: 116, protein: 26, carb: 0, fat: 1, fiber: 0, servingGrams: 100 },
  { id: "p-whey", name: "Whey protein (pó)", category: "Proteínas", kcal: 400, protein: 80, carb: 8, fat: 6, fiber: 0, servingLabel: "1 scoop", servingGrams: 30 },
  { id: "p-tofu", name: "Tofu", category: "Proteínas", kcal: 76, protein: 8, carb: 1.9, fat: 4.8, fiber: 0, servingGrams: 100 },
  // Carboidratos
  { id: "c-arroz", name: "Arroz branco cozido", category: "Carboidratos", kcal: 128, protein: 2.5, carb: 28, fat: 0.2, fiber: 1.6, servingLabel: "4 col. sopa", servingGrams: 100 },
  { id: "c-arrozint", name: "Arroz integral cozido", category: "Carboidratos", kcal: 124, protein: 2.6, carb: 26, fat: 1, fiber: 2.7, servingGrams: 100 },
  { id: "c-feijao", name: "Feijão carioca cozido", category: "Carboidratos", kcal: 76, protein: 4.8, carb: 13.6, fat: 0.5, fiber: 8.5, servingLabel: "1 concha", servingGrams: 80 },
  { id: "c-batatadoce", name: "Batata-doce cozida", category: "Carboidratos", kcal: 77, protein: 0.6, carb: 18, fat: 0.1, fiber: 2.2, servingGrams: 100 },
  { id: "c-macarrao", name: "Macarrão cozido", category: "Carboidratos", kcal: 158, protein: 5.8, carb: 31, fat: 0.9, fiber: 1.8, servingGrams: 100 },
  { id: "c-paofrances", name: "Pão francês", category: "Carboidratos", kcal: 300, protein: 8, carb: 59, fat: 3.1, fiber: 2.3, servingLabel: "1 unidade", servingGrams: 50 },
  { id: "c-paoint", name: "Pão integral", category: "Carboidratos", kcal: 253, protein: 9.4, carb: 43, fat: 4.2, fiber: 6.9, servingLabel: "1 fatia", servingGrams: 30 },
  { id: "c-aveia", name: "Aveia em flocos", category: "Carboidratos", kcal: 394, protein: 14, carb: 67, fat: 8, fiber: 9.1, servingLabel: "2 col. sopa", servingGrams: 30 },
  { id: "c-tapioca", name: "Tapioca (goma)", category: "Carboidratos", kcal: 240, protein: 0, carb: 60, fat: 0, fiber: 0, servingGrams: 60 },
  { id: "c-mandioca", name: "Mandioca cozida", category: "Carboidratos", kcal: 125, protein: 0.6, carb: 30, fat: 0.3, fiber: 1.6, servingGrams: 100 },
  // Frutas
  { id: "f-banana", name: "Banana prata", category: "Frutas", kcal: 98, protein: 1.3, carb: 26, fat: 0.1, fiber: 2, servingLabel: "1 unidade", servingGrams: 70 },
  { id: "f-maca", name: "Maçã", category: "Frutas", kcal: 56, protein: 0.3, carb: 15, fat: 0.4, fiber: 1.3, servingLabel: "1 unidade", servingGrams: 130 },
  { id: "f-mamao", name: "Mamão papaya", category: "Frutas", kcal: 40, protein: 0.5, carb: 10, fat: 0.1, fiber: 1.8, servingGrams: 100 },
  { id: "f-laranja", name: "Laranja", category: "Frutas", kcal: 46, protein: 1, carb: 11.5, fat: 0.1, fiber: 4, servingLabel: "1 unidade", servingGrams: 130 },
  { id: "f-abacate", name: "Abacate", category: "Frutas", kcal: 96, protein: 1.2, carb: 6, fat: 8.4, fiber: 6.3, servingGrams: 100 },
  { id: "f-morango", name: "Morango", category: "Frutas", kcal: 30, protein: 0.9, carb: 6.8, fat: 0.3, fiber: 1.7, servingGrams: 100 },
  // Laticínios
  { id: "l-leitedesn", name: "Leite desnatado", category: "Laticínios", kcal: 35, protein: 3.4, carb: 4.9, fat: 0.2, fiber: 0, servingLabel: "1 copo", servingGrams: 200 },
  { id: "l-iogurtenat", name: "Iogurte natural integral", category: "Laticínios", kcal: 61, protein: 3.5, carb: 4.7, fat: 3.3, fiber: 0, servingLabel: "1 pote", servingGrams: 170 },
  { id: "l-iogurtegrego", name: "Iogurte grego zero", category: "Laticínios", kcal: 60, protein: 9, carb: 4, fat: 0, fiber: 0, servingLabel: "1 pote", servingGrams: 130 },
  { id: "l-minas", name: "Queijo minas frescal", category: "Laticínios", kcal: 264, protein: 17, carb: 3, fat: 20, fiber: 0, servingLabel: "1 fatia", servingGrams: 30 },
  { id: "l-requeijao", name: "Requeijão light", category: "Laticínios", kcal: 184, protein: 10, carb: 5, fat: 14, fiber: 0, servingGrams: 30 },
  // Vegetais
  { id: "v-brocolis", name: "Brócolis cozido", category: "Vegetais", kcal: 25, protein: 2.1, carb: 4, fat: 0.5, fiber: 3.4, servingGrams: 100 },
  { id: "v-alface", name: "Alface", category: "Vegetais", kcal: 15, protein: 1.4, carb: 2.9, fat: 0.2, fiber: 1.8, servingGrams: 50 },
  { id: "v-tomate", name: "Tomate", category: "Vegetais", kcal: 21, protein: 1.1, carb: 4.5, fat: 0.2, fiber: 1.2, servingGrams: 80 },
  { id: "v-cenoura", name: "Cenoura crua", category: "Vegetais", kcal: 41, protein: 0.9, carb: 9.6, fat: 0.2, fiber: 2.8, servingGrams: 60 },
  // Gorduras e oleaginosas
  { id: "g-azeite", name: "Azeite de oliva", category: "Gorduras", kcal: 884, protein: 0, carb: 0, fat: 100, fiber: 0, servingLabel: "1 col. sopa", servingGrams: 10 },
  { id: "g-pastaamendoim", name: "Pasta de amendoim", category: "Gorduras", kcal: 588, protein: 25, carb: 20, fat: 50, fiber: 6, servingLabel: "1 col. sopa", servingGrams: 15 },
  { id: "g-caju", name: "Castanha de caju", category: "Gorduras", kcal: 553, protein: 18, carb: 30, fat: 44, fiber: 3.3, servingGrams: 30 },
  { id: "g-amendoa", name: "Amêndoas", category: "Gorduras", kcal: 579, protein: 21, carb: 22, fat: 50, fiber: 12.5, servingGrams: 30 },
  // Bebidas / outros
  { id: "b-cafe", name: "Café preto sem açúcar", category: "Bebidas", kcal: 2, protein: 0.1, carb: 0, fat: 0, fiber: 0, servingLabel: "1 xícara", servingGrams: 50 },
  { id: "o-chocolate", name: "Chocolate 70% cacau", category: "Outros", kcal: 598, protein: 7.8, carb: 46, fat: 43, fiber: 11, servingLabel: "1 quadrado", servingGrams: 10 },
  { id: "o-mel", name: "Mel", category: "Outros", kcal: 304, protein: 0.3, carb: 82, fat: 0, fiber: 0, servingLabel: "1 col. chá", servingGrams: 7 },
];

export const FOOD_CATEGORIES = [
  "Proteínas",
  "Carboidratos",
  "Frutas",
  "Laticínios",
  "Vegetais",
  "Gorduras",
  "Bebidas",
  "Outros",
];
