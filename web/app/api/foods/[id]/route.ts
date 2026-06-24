import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await params;

  try {
    const existing = await prisma.food.findUnique({ where: { id } });
    if (!existing || existing.userId !== session.id) {
      return NextResponse.json({ error: "Alimento não encontrado." }, { status: 404 });
    }

    const b = await req.json();
    const name = String(b.name || "").trim();
    if (!name) return NextResponse.json({ error: "Informe o nome." }, { status: 400 });

    const food = await prisma.food.update({
      where: { id },
      data: {
        name,
        brand: b.brand ? String(b.brand).trim() : null,
        category: b.category || "Outros",
        kcal: Number(b.kcal) || 0,
        protein: Number(b.protein) || 0,
        carb: Number(b.carb) || 0,
        fat: Number(b.fat) || 0,
        fiber: Number(b.fiber) || 0,
        servingLabel: b.servingLabel ? String(b.servingLabel).trim() : null,
        servingGrams: b.servingGrams ? Number(b.servingGrams) : null,
      },
    });

    return NextResponse.json({ food });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar alimento." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await params;

  try {
    const existing = await prisma.food.findUnique({ where: { id } });
    if (!existing || existing.userId !== session.id) {
      return NextResponse.json({ error: "Só é possível excluir alimentos seus." }, { status: 403 });
    }
    await prisma.food.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir alimento." }, { status: 500 });
  }
}
