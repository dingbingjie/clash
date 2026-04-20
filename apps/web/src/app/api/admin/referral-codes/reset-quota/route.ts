import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/admin/auth";
import { resetReferralQuotas } from "@/lib/data/repository";

export const runtime = "nodejs";

export async function POST() {
  const gate = await requireApiRole("referral", true);
  if (gate.response) return gate.response;
  const affected = await resetReferralQuotas(gate.session.username);
  return NextResponse.json({ ok: true, data: { affected } });
}
