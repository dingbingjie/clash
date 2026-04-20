import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/admin/auth";
import { deleteReferralCode, updateReferralCode } from "@/lib/data/repository";

export const runtime = "nodejs";

const patchSchema = z.object({
  organization: z.string().min(2).max(80).optional(),
  orgType: z
    .enum([
      "civil_affairs",
      "welfare_home",
      "school",
      "village_committee",
      "foundation",
      "other",
    ])
    .optional(),
  monthlyQuota: z.number().int().min(0).max(9999).optional(),
  remainingQuota: z.number().int().min(0).max(9999).optional(),
  status: z.enum(["active", "paused", "expired"]).optional(),
  contactName: z.string().max(40).optional(),
  contactPhone: z.string().max(20).optional(),
  notes: z.string().max(500).optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ code: string }> }
) {
  const gate = await requireApiRole("referral", true);
  if (gate.response) return gate.response;
  const { code } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "请求体非法" }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "参数错误" }, { status: 422 });
  }
  try {
    const updated = await updateReferralCode(
      decodeURIComponent(code),
      parsed.data,
      gate.session.username
    );
    return NextResponse.json({ ok: true, data: updated });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "更新失败" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ code: string }> }
) {
  const gate = await requireApiRole("referral", true);
  if (gate.response) return gate.response;
  const { code } = await ctx.params;
  await deleteReferralCode(decodeURIComponent(code), gate.session.username);
  return NextResponse.json({ ok: true });
}
