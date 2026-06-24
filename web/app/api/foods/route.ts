import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/foods?q=arroz&category=Frutas
export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const category = searchParams.get("category") || "";

  const foods = await prisma.food.findMany({
    where: {
      AND: [
        { OR: [{ isPublic: true }, { userId: session.id }] },
        q ? { name: { contains: q } } : {},
        category ? { category } : {},
      ],
    },
    orderBy: [{ name: "asc" }],
    take: 200,
  });

  return NextResponse.json({ foods });
}

// POST /api/foods — cria alimento personalizado
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  try {
    const b = await req.json();
    const name = String(b.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Informe o nome do alimento." }, { status: 400 });
    }

    const food = await prisma.food.create({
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
        isPublic: false,
        userId: session.id,
      },
    });

    return NextResponse.json({ food });
  } catch {
    return NextResponse.json({ error: "Erro ao criar alimento." }, { status: 500 });
  }
}
