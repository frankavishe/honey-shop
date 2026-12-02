import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Minimal, non-sensitive status for the checkout status page poller. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    select: { status: true, payments: { orderBy: { createdAt: "desc" }, take: 1, select: { status: true } } },
  });
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(
    { status: order.status, payment: order.payments[0]?.status ?? null },
    { headers: { "Cache-Control": "no-store" } },
  );
}
