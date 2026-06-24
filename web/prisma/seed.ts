import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Banco de alimentos padrão — valores por 100 g / 100 ml (aproximados, base TACO/USDA)
const FOODS: {
  name: string;
  category: string;
  kcal: number;
  protein: number;
  carb: number;
  fat: number;
  fiber?: number;
  servingLabel?: string;
  servingGrams?: number;
}[] = [
  // Proteínas
  { name: "Peito de frango grelhado", category: "Proteínas", kcal: 165, protein: 31, carb: 0, fat: 3.6, servingLabel: "1 filé", servingGrams: 120 },
  { name: "Patinho moído cozido", category: "Proteínas", kcal: 219, protein: 27, carb: 0, fat: 12, servingGrams: 100 },
  { name: "Ovo de galinha cozido", category: "Proteínas", kcal: 155, protein: 13, carb: 1.1, fat: 11, servingLabel: "1 ovo", servingGrams: 50 },
  { name: "Filé de tilápia grelhado", category: "Proteínas", kcal: 128, protein: 26, carb: 0, fat: 2.7, servingGrams: 100 },
  { name: "Atum em água (lata)", category: "Proteínas", kcal: 116, protein: 26, carb: 0, fat: 1, servingGrams: 100 },
  { name: "Whey protein (pó)", category: "Proteínas", kcal: 400, protein: 80, carb: 8, fat: 6, servingLabel: "1 scoop", servingGrams: 30 },
  { name: "Tofu", category: "Proteínas", kcal: 76, protein: 8, carb: 1.9, fat: 4.8, servingGrams: 100 },
  // Carboidratos
  { name: "Arroz branco cozido", category: "Carboidratos", kcal: 128, protein: 2.5, carb: 28, fat: 0.2, fiber: 1.6, servingLabel: "4 col. sopa", servingGrams: 100 },
  { name: "Arroz integral cozido", category: "Carboidratos", kcal: 124, protein: 2.6, carb: 26, fat: 1, fiber: 2.7, servingGrams: 100 },
  { name: "Feijão carioca cozido", category: "Carboidratos", kcal: 76, protein: 4.8, carb: 13.6, fat: 0.5, fiber: 8.5, servingLabel: "1 concha", servingGrams: 80 },
  { name: "Batata-doce cozida", category: "Carboidratos", kcal: 77, protein: 0.6, carb: 18, fat: 0.1, fiber: 2.2, servingGrams: 100 },
  { name: "Macarrão cozido", category: "Carboidratos", kcal: 158, protein: 5.8, carb: 31, fat: 0.9, fiber: 1.8, servingGrams: 100 },
  { name: "Pão francês", category: "Carboidratos", kcal: 300, protein: 8, carb: 59, fat: 3.1, fiber: 2.3, servingLabel: "1 unidade", servingGrams: 50 },
  { name: "Pão integral", category: "Carboidratos", kcal: 253, protein: 9.4, carb: 43, fat: 4.2, fiber: 6.9, servingLabel: "1 fatia", servingGrams: 30 },
  { name: "Aveia em flocos", category: "Carboidratos", kcal: 394, protein: 14, carb: 67, fat: 8, fiber: 9.1, servingLabel: "2 col. sopa", servingGrams: 30 },
  { name: "Tapioca (goma)", category: "Carboidratos", kcal: 240, protein: 0, carb: 60, fat: 0, servingGrams: 60 },
  { name: "Mandioca cozida", category: "Carboidratos", kcal: 125, protein: 0.6, carb: 30, fat: 0.3, fiber: 1.6, servingGrams: 100 },
  // Frutas
  { name: "Banana prata", category: "Frutas", kcal: 98, protein: 1.3, carb: 26, fat: 0.1, fiber: 2, servingLabel: "1 unidade", servingGrams: 70 },
  { name: "Maçã", category: "Frutas", kcal: 56, protein: 0.3, carb: 15, fat: 0.4, fiber: 1.3, servingLabel: "1 unidade", servingGrams: 130 },
  { name: "Mamão papaya", category: "Frutas", kcal: 40, protein: 0.5, carb: 10, fat: 0.1, fiber: 1.8, servingGrams: 100 },
  { name: "Laranja", category: "Frutas", kcal: 46, protein: 1, carb: 11.5, fat: 0.1, fiber: 4, servingLabel: "1 unidade", servingGrams: 130 },
  { name: "Abacate", category: "Frutas", kcal: 96, protein: 1.2, carb: 6, fat: 8.4, fiber: 6.3, servingGrams: 100 },
  { name: "Morango", category: "Frutas", kcal: 30, protein: 0.9, carb: 6.8, fat: 0.3, fiber: 1.7, servingGrams: 100 },
  // Laticínios
  { name: "Leite desnatado", category: "Laticínios", kcal: 35, protein: 3.4, carb: 4.9, fat: 0.2, servingLabel: "1 copo", servingGrams: 200 },
  { name: "Iogurte natural integral", category: "Laticínios", kcal: 61, protein: 3.5, carb: 4.7, fat: 3.3, servingLabel: "1 pote", servingGrams: 170 },
  { name: "Iogurte grego zero", category: "Laticínios", kcal: 60, protein: 9, carb: 4, fat: 0, servingLabel: "1 pote", servingGrams: 130 },
  { name: "Queijo minas frescal", category: "Laticínios", kcal: 264, protein: 17, carb: 3, fat: 20, servingLabel: "1 fatia", servingGrams: 30 },
  { name: "Requeijão light", category: "Laticínios", kcal: 184, protein: 10, carb: 5, fat: 14, servingGrams: 30 },
  // Vegetais
  { name: "Brócolis cozido", category: "Vegetais", kcal: 25, protein: 2.1, carb: 4, fat: 0.5, fiber: 3.4, servingGrams: 100 },
  { name: "Alface", category: "Vegetais", kcal: 15, protein: 1.4, carb: 2.9, fat: 0.2, fiber: 1.8, servingGrams: 50 },
  { name: "Tomate", category: "Vegetais", kcal: 21, protein: 1.1, carb: 4.5, fat: 0.2, fiber: 1.2, servingGrams: 80 },
  { name: "Cenoura crua", category: "Vegetais", kcal: 41, protein: 0.9, carb: 9.6, fat: 0.2, fiber: 2.8, servingGrams: 60 },
  // Gorduras e oleaginosas
  { name: "Azeite de oliva", category: "Gorduras", kcal: 884, protein: 0, carb: 0, fat: 100, servingLabel: "1 col. sopa", servingGrams: 10 },
  { name: "Pasta de amendoim", category: "Gorduras", kcal: 588, protein: 25, carb: 20, fat: 50, fiber: 6, servingLabel: "1 col. sopa", servingGrams: 15 },
  { name: "Castanha de caju", category: "Gorduras", kcal: 553, protein: 18, carb: 30, fat: 44, fiber: 3.3, servingGrams: 30 },
  { name: "Amêndoas", category: "Gorduras", kcal: 579, protein: 21, carb: 22, fat: 50, fiber: 12.5, servingGrams: 30 },
  // Bebidas / outros
  { name: "Café preto sem açúcar", category: "Bebidas", kcal: 2, protein: 0.1, carb: 0, fat: 0, servingLabel: "1 xícara", servingGrams: 50 },
  { name: "Chocolate 70% cacau", category: "Outros", kcal: 598, protein: 7.8, carb: 46, fat: 43, fiber: 11, servingLabel: "1 quadrado", servingGrams: 10 },
  { name: "Mel", category: "Outros", kcal: 304, protein: 0.3, carb: 82, fat: 0, servingLabel: "1 col. chá", servingGrams: 7 },
];

function dateStr(d: Date) {
  return d.toISOString().slice(0, 10);
}

async function main() {
  const email = process.env.DEMO_EMAIL || "demo@nutriomni.com";
  const password = process.env.DEMO_PASSWORD || "demo123";
  const name = process.env.DEMO_NAME || "Você";

  // 1) Banco de alimentos público
  const foodCount = await prisma.food.count({ where: { isPublic: true } });
  if (foodCount === 0) {
    for (const f of FOODS) {
      await prisma.food.create({
        data: {
          name: f.name,
          category: f.category,
          kcal: f.kcal,
          protein: f.protein,
          carb: f.carb,
          fat: f.fat,
          fiber: f.fiber ?? 0,
          servingLabel: f.servingLabel ?? null,
          servingGrams: f.servingGrams ?? null,
          isPublic: true,
        },
      });
    }
    console.log(`Banco de alimentos criado: ${FOODS.length} itens.`);
  } else {
    console.log(`Banco já possui ${foodCount} alimentos — pulando.`);
  }

  // 2) Usuário demo
  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        role: "user",
        sex: "M",
        age: 28,
        heightCm: 178,
        currentWeight: 82,
        goalWeight: 75,
        activityLevel: "moderate",
        goal: "lose",
        targetCalories: 2100,
        proteinPct: 35,
        carbPct: 40,
        fatPct: 25,
        waterGoalMl: 3000,
      },
    });
    console.log(`Usuário demo criado: ${email} / ${password}`);
  } else {
    console.log(`Usuário demo já existe: ${email}`);
  }

  // 3) Dados de exemplo (peso, água e diário) — só se ainda não houver
  const hasData = await prisma.weightLog.count({ where: { userId: user.id } });
  if (hasData > 0) {
    console.log("Usuário demo já tem dados — pulando exemplos.");
    return;
  }

  const today = new Date();

  // Histórico de peso (últimas 8 semanas, descendo de 86 -> 82)
  const weights = [86, 85.4, 85, 84.3, 83.6, 83.1, 82.5, 82];
  for (let i = 0; i < weights.length; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - (weights.length - 1 - i) * 7);
    await prisma.weightLog.create({
      data: { userId: user.id, date: dateStr(d), weight: weights[i] },
    });
  }

  // Água de hoje (parcial)
  const todayStr = dateStr(today);
  for (const ml of [300, 500, 250, 500]) {
    await prisma.waterLog.create({ data: { userId: user.id, date: todayStr, amountMl: ml } });
  }

  // Diário de hoje — refeições de exemplo
  const byName = async (n: string) =>
    prisma.food.findFirst({ where: { name: n, isPublic: true } });

  const plan: { name: string; meal: string; grams: number }[] = [
    { name: "Aveia em flocos", meal: "breakfast", grams: 40 },
    { name: "Banana prata", meal: "breakfast", grams: 70 },
    { name: "Ovo de galinha cozido", meal: "breakfast", grams: 100 },
    { name: "Arroz integral cozido", meal: "lunch", grams: 150 },
    { name: "Feijão carioca cozido", meal: "lunch", grams: 80 },
    { name: "Peito de frango grelhado", meal: "lunch", grams: 150 },
    { name: "Brócolis cozido", meal: "lunch", grams: 100 },
    { name: "Iogurte grego zero", meal: "snack", grams: 130 },
    { name: "Castanha de caju", meal: "snack", grams: 20 },
  ];

  for (const p of plan) {
    const food = await byName(p.name);
    if (!food) continue;
    const f = p.grams / 100;
    await prisma.diaryEntry.create({
      data: {
        userId: user.id,
        date: todayStr,
        meal: p.meal,
        grams: p.grams,
        foodId: food.id,
        foodName: food.name,
        kcal: Math.round(food.kcal * f),
        protein: +(food.protein * f).toFixed(1),
        carb: +(food.carb * f).toFixed(1),
        fat: +(food.fat * f).toFixed(1),
      },
    });
  }

  console.log("Dados de exemplo criados (peso, água e diário de hoje).");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
