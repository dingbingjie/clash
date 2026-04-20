import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/admin/auth";
import { deleteMonthlyReport } from "@/lib/data/repository";

export const runtime = "nodejs";

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ month: string }> }
) {
  const gate = await requireApiRole("finance", true);
  if (gate.response) return gate.response;
  const { month } = await ctx.params;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return NextResponse.json({ ok: false, error: "月份格式错误" }, { status: 400 });
  }
  await deleteMonthlyReport(month, gate.session.username);
  return NextResponse.json({ ok: true });
}
