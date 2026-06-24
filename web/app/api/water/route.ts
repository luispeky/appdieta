import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { todayStr } from "@/lib/utils";

// GET /api/water?date=YYYY-MM-DD -> total do dia
export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") || todayStr();

  const logs = await prisma.waterLog.findMany({ where: { userId: session.id, date } });
  const total = logs.reduce((s, l) => s + l.amountMl, 0);

  return NextResponse.json({ total, count: logs.length });
}

// POST /api/water -> adiciona (ou remove, se amountMl negativo) água
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  try {
    const b = await req.json();
    const amountMl = Math.round(Number(b.amountMl));
    const date = String(b.date || todayStr());
    if (!amountMl) return NextResponse.json({ error: "Quantidade inválida." }, { status: 400 });

    // Para remover, apaga o último registro do dia em vez de gravar valor negativo
    if (amountMl < 0) {
      const last = await prisma.waterLog.findFirst({
        where: { userId: session.id, date },
        orderBy: { createdAt: "desc" },
      });
      if (last) await prisma.waterLog.delete({ where: { id: last.id } });
    } else {
      await prisma.waterLog.create({ data: { userId: session.id, date, amountMl } });
    }

    const logs = await prisma.waterLog.findMany({ where: { userId: session.id, date } });
    const total = logs.reduce((s, l) => s + l.amountMl, 0);
    return NextResponse.json({ total });
  } catch {
    return NextResponse.json({ error: "Erro ao registrar água." }, { status: 500 });
  }
}
