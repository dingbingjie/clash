import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/admin/auth";
import { updateBusinessInquiry } from "@/lib/data/repository";

export const runtime = "nodejs";

const patchSchema = z.object({
  status: z
    .enum(["new", "contacted", "mou_signed", "closed_won", "closed_lost"])
    .optional(),
  assignee: z.string().max(40).optional(),
  followUpAt: z.string().optional(),
});

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const gate = await requireApiRole("business", true);
  if (gate.response) return gate.response;
  const { id } = await ctx.params;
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
  const updated = await updateBusinessInquiry(id, parsed.data, gate.session.username);
  if (!updated) {
    return NextResponse.json({ ok: false, error: "线索不存在" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: updated });
}
