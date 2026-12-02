import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { callbackSchema } from "@/lib/payments";
import { applyPaymentCallback } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function tokenOk(given: string | null): boolean {
  const expected = process.env.AZAMPAY_CALLBACK_SECRET;
  if (!expected) {
    console.error("[azampay] AZAMPAY_CALLBACK_SECRET is not set; rejecting callback");
    return false;
  }
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  if (!tokenOk(req.nextUrl.searchParams.get("token"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = callbackSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  const result = await applyPaymentCallback(parsed.data);
  return NextResponse.json(result.body, { status: result.status });
}
