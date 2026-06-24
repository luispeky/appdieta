import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await params;

  try {
    const entry = await prisma.diaryEntry.findUnique({ where: { id } });
    if (!entry || entry.userId !== session.id) {
      return NextResponse.json({ error: "Registro não encontrado." }, { status: 404 });
    }
    await prisma.diaryEntry.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir registro." }, { status: 500 });
  }
}

// PUT — atualiza a quantidade (gramas) e recalcula macros
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await params;

  try {
    const entry = await prisma.diaryEntry.findUnique({ where: { id }, include: { food: true } });
    if (!entry || entry.userId !== session.id) {
      return NextResponse.json({ error: "Registro não encontrado." }, { status: 404 });
    }

    const b = await req.json();
    const grams = Number(b.grams);
    if (!grams || grams <= 0) {
      return NextResponse.json({ error: "Quantidade inválida." }, { status: 400 });
    }

    // base nutricional por 100 g vinda do registro original
    const base = {
      kcal: (entry.kcal / entry.grams) * 100,
      protein: (entry.protein / entry.grams) * 100,
      carb: (entry.carb / entry.grams) * 100,
      fat: (entry.fat / entry.grams) * 100,
    };
    const f = grams / 100;

    const updated = await prisma.diaryEntry.update({
      where: { id },
      data: {
        grams,
        meal: b.meal || entry.meal,
        kcal: Math.round(base.kcal * f),
        protein: +(base.protein * f).toFixed(1),
        carb: +(base.carb * f).toFixed(1),
        fat: +(base.fat * f).toFixed(1),
      },
    });

    return NextResponse.json({ entry: updated });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar registro." }, { status: 500 });
  }
}
