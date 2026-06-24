import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { todayStr } from "@/lib/utils";
import { recommendedCalories, macroTargets } from "@/lib/nutrition";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || todayStr();

  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user) return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });

  // Meta calórica: manual ou recomendada
  const targetKcal =
    user.targetCalories ??
    recommendedCalories({
      sex: user.sex,
      weightKg: user.currentWeight,
      heightCm: user.heightCm,
      age: user.age,
      activityLevel: user.activityLevel,
      goal: user.goal,
    }) ??
    2000;

  const mt = macroTargets(targetKcal, user.proteinPct, user.carbPct, user.fatPct);

  // Diário do dia
  const entries = await prisma.diaryEntry.findMany({
    where: { userId: user.id, date },
    orderBy: { createdAt: "asc" },
  });

  const consumed = entries.reduce(
    (acc, e) => ({
      kcal: acc.kcal + e.kcal,
      protein: acc.protein + e.protein,
      carb: acc.carb + e.carb,
      fat: acc.fat + e.fat,
    }),
    { kcal: 0, protein: 0, carb: 0, fat: 0 }
  );

  const meals: Record<string, typeof entries> = { breakfast: [], lunch: [], snack: [], dinner: [] };
  for (const e of entries) (meals[e.meal] ??= []).push(e);

  // Água do dia
  const waterLogs = await prisma.waterLog.findMany({ where: { userId: user.id, date } });
  const waterMl = waterLogs.reduce((s, l) => s + l.amountMl, 0);

  // Série de peso (últimos 90 dias)
  const weightLogs = await prisma.weightLog.findMany({
    where: { userId: user.id },
    orderBy: { date: "asc" },
  });
  const weightSeries = weightLogs.map((w) => ({ date: w.date, weight: w.weight }));

  // Sequência (streak) de dias consecutivos com algum registro no diário, terminando em "date"
  const recentDates = await prisma.diaryEntry.findMany({
    where: { userId: user.id },
    select: { date: true },
    distinct: ["date"],
    orderBy: { date: "desc" },
  });
  const dateSet = new Set(recentDates.map((d) => d.date));
  let streak = 0;
  const cursor = new Date(date + "T00:00:00");
  while (dateSet.has(todayStr(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return NextResponse.json({
    date,
    target: {
      kcal: Math.round(targetKcal),
      protein: mt.protein,
      carb: mt.carb,
      fat: mt.fat,
      waterMl: user.waterGoalMl,
    },
    consumed: {
      kcal: Math.round(consumed.kcal),
      protein: +consumed.protein.toFixed(1),
      carb: +consumed.carb.toFixed(1),
      fat: +consumed.fat.toFixed(1),
    },
    waterMl,
    meals,
    weightSeries,
    currentWeight: user.currentWeight,
    goalWeight: user.goalWeight,
    startWeight: weightSeries[0]?.weight ?? user.currentWeight,
    streak,
  });
}
