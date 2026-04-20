import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/admin/auth";
import { createReferralCode } from "@/lib/data/repository";

export const runtime = "nodejs";

const createSchema = z.object({
  code: z
    .string()
    .min(6, "推荐码至少 6 位")
    .max(24)
    .transform((s) => s.trim().toUpperCase()),
  organization: z.string().min(2).max(80),
  orgType: z.enum([
    "civil_affairs",
    "welfare_home",
    "school",
    "village_committee",
    "foundation",
    "other",
  ]),
  monthlyQuota: z.number().int().min(1).max(9999),
  remainingQuota: z.number().int().min(0).max(9999),
  status: z.enum(["active", "paused", "expired"]),
  contactName: z.string().max(40).optional(),
  contactPhone: z.string().max(20).optional(),
  notes: z.string().max(500).optional(),
});

export async function POST(req: Request) {
  const gate = await requireApiRole("referral", true);
  if (gate.response) return gate.response;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "请求体非法" }, { status: 400 });
  }
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    const err = parsed.error.issues[0];
    return NextResponse.json(
      { ok: false, error: err?.message ?? "参数错误" },
      { status: 422 }
    );
  }
  try {
    const created = await createReferralCode(parsed.data, gate.session.username);
    return NextResponse.json({ ok: true, data: created });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "创建失败" },
      { status: 500 }
    );
  }
}
