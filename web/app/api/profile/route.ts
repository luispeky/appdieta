import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { recommendedCalories } from "@/lib/nutrition";

const SELECT = {
  id: true,
  name: true,
  email: true,
  sex: true,
  age: true,
  heightCm: true,
  currentWeight: true,
  goalWeight: true,
  activityLevel: true,
  goal: true,
  targetCalories: true,
  proteinPct: true,
  carbPct: true,
  fatPct: true,
  waterGoalMl: true,
} as const;

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const profile = await prisma.user.findUnique({
    where: { id: session.id },
    select: SELECT,
  });
  return NextResponse.json({ profile });
}

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  try {
    const b = await req.json();

    const numOrNull = (v: unknown) =>
      v === "" || v === null || v === undefined ? null : Number(v);

    const sex = b.sex === "M" || b.sex === "F" ? b.sex : null;
    const age = numOrNull(b.age);
    const heightCm = numOrNull(b.heightCm);
    const currentWeight = numOrNull(b.currentWeight);
    const goalWeight = numOrNull(b.goalWeight);
    const activityLevel = b.activityLevel || "moderate";
    const goal = b.goal || "maintain";

    // Percentuais de macros — normaliza para somar 100 se possível
    let proteinPct = Number(b.proteinPct) || 30;
    let carbPct = Number(b.carbPct) || 40;
    let fatPct = Number(b.fatPct) || 30;

    const name = String(b.name || session.name).trim();

    // Meta calórica: usa valor manual se enviado, senão recalcula
    let targetCalories: number | null = null;
    if (b.targetCalories !== undefined && b.targetCalories !== null && b.targetCalories !== "") {
      targetCalories = Number(b.targetCalories);
    } else {
      targetCalories = recommendedCalories({
        sex,
        weightKg: currentWeight,
        heightCm,
        age,
        activityLevel,
        goal,
      });
    }

    const profile = await prisma.user.update({
      where: { id: session.id },
      data: {
        name,
        sex,
        age: age === null ? null : Math.round(age),
        heightCm,
        currentWeight,
        goalWeight,
        activityLevel,
        goal,
        targetCalories: targetCalories === null ? null : Math.round(targetCalories),
        proteinPct: Math.round(proteinPct),
        carbPct: Math.round(carbPct),
        fatPct: Math.round(fatPct),
        waterGoalMl: Math.round(Number(b.waterGoalMl) || 2500),
      },
      select: SELECT,
    });

    return NextResponse.json({ profile });
  } catch {
    return NextResponse.json({ error: "Erro ao salvar perfil." }, { status: 500 });
  }
}
