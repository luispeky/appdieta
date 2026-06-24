import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { todayStr } from "@/lib/utils";

// GET /api/diary?date=YYYY-MM-DD
export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || todayStr();

  const entries = await prisma.diaryEntry.findMany({
    where: { userId: session.id, date },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ entries });
}

// POST /api/diary — adiciona alimento ao diário (calcula macros a partir de gramas)
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  try {
    const b = await req.json();
    const foodId = String(b.foodId || "");
    const grams = Number(b.grams);
    const meal = String(b.meal || "breakfast");
    const date = String(b.date || todayStr());

    if (!foodId || !grams || grams <= 0) {
      return NextResponse.json({ error: "Selecione um alimento e a quantidade." }, { status: 400 });
    }

    const food = await prisma.food.findUnique({ where: { id: foodId } });
    if (!food || (!food.isPublic && food.userId !== session.id)) {
      return NextResponse.json({ error: "Alimento inválido." }, { status: 404 });
    }

    const f = grams / 100;
    const entry = await prisma.diaryEntry.create({
      data: {
        userId: session.id,
        date,
        meal,
        grams,
        foodId: food.id,
        foodName: food.name,
        kcal: Math.round(food.kcal * f),
        protein: +(food.protein * f).toFixed(1),
        carb: +(food.carb * f).toFixed(1),
        fat: +(food.fat * f).toFixed(1),
      },
    });

    return NextResponse.json({ entry });
  } catch {
    return NextResponse.json({ error: "Erro ao registrar alimento." }, { status: 500 });
  }
}
