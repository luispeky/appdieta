import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { todayStr } from "@/lib/utils";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const logs = await prisma.weightLog.findMany({
    where: { userId: session.id },
    orderBy: { date: "asc" },
  });
  return NextResponse.json({ logs });
}

// POST — registra/atualiza peso do dia e sincroniza o peso atual do perfil
export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  try {
    const b = await req.json();
    const weight = Number(b.weight);
    const date = String(b.date || todayStr());
    if (!weight || weight <= 0) {
      return NextResponse.json({ error: "Informe um peso válido." }, { status: 400 });
    }

    const log = await prisma.weightLog.upsert({
      where: { userId_date: { userId: session.id, date } },
      update: { weight, note: b.note ? String(b.note).trim() : null },
      create: { userId: session.id, date, weight, note: b.note ? String(b.note).trim() : null },
    });

    // Atualiza o peso atual do perfil com o registro mais recente
    const latest = await prisma.weightLog.findFirst({
      where: { userId: session.id },
      orderBy: { date: "desc" },
    });
    if (latest) {
      await prisma.user.update({
        where: { id: session.id },
        data: { currentWeight: latest.weight },
      });
    }

    return NextResponse.json({ log });
  } catch {
    return NextResponse.json({ error: "Erro ao registrar peso." }, { status: 500 });
  }
}
