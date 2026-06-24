import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await params;

  try {
    const log = await prisma.weightLog.findUnique({ where: { id } });
    if (!log || log.userId !== session.id) {
      return NextResponse.json({ error: "Registro não encontrado." }, { status: 404 });
    }
    await prisma.weightLog.delete({ where: { id } });

    const latest = await prisma.weightLog.findFirst({
      where: { userId: session.id },
      orderBy: { date: "desc" },
    });
    await prisma.user.update({
      where: { id: session.id },
      data: { currentWeight: latest?.weight ?? null },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erro ao excluir registro." }, { status: 500 });
  }
}
