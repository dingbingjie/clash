import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/admin/auth";
import { applicationActionPayload } from "@/lib/data/applicationResponse";
import { getApplication, updateApplicationStatus } from "@/lib/data/repository";
import type { AidApplicationRecord } from "@/lib/data/store";

export const runtime = "nodejs";

const bodySchema = z.object({
  action: z.enum([
    "approve",
    "reject",
    "revoke",
    "mark_audit_called",
    "reset_pending",
  ]),
  note: z.string().max(500).optional(),
});

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const gate = await requireApiRole("applications", true);
  if (gate.response) return gate.response;
  const { id } = await ctx.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "请求体非法" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "参数校验失败" }, { status: 422 });
  }

  const app = await getApplication(id);
  if (!app) {
    return NextResponse.json({ ok: false, error: "申请不存在" }, { status: 404 });
  }

  const { action, note } = parsed.data;
  let nextStatus: AidApplicationRecord["status"] | null = null;
  let markAuditCalled = false;

  if (action === "approve") nextStatus = "approved";
  else if (action === "reject") nextStatus = "rejected";
  else if (action === "revoke") nextStatus = "revoked";
  else if (action === "reset_pending") nextStatus = "pending_review";
  else if (action === "mark_audit_called") {
    nextStatus = app.status;
    markAuditCalled = true;
  }

  if ((action === "reject" || action === "revoke") && (!note || note.trim().length < 3)) {
    return NextResponse.json(
      { ok: false, error: "驳回 / 撤销必须填写处理说明（≥ 3 字）" },
      { status: 422 }
    );
  }

  if (!nextStatus) {
    return NextResponse.json({ ok: false, error: "非法操作" }, { status: 422 });
  }

  const updated = await updateApplicationStatus(
    id,
    {
      status: nextStatus,
      reviewNote: note,
      reviewerId: gate.session.username,
      markAuditCalled,
    },
    gate.session.username
  );
  if (!updated) {
    return NextResponse.json({ ok: false, error: "更新失败" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, data: applicationActionPayload(updated) });
}
