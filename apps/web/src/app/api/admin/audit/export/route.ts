import { requireApiRole } from "@/lib/admin/auth";
import { appendAuditLog, listAuditLogs } from "@/lib/data/repository";
import { redactObject } from "@/lib/security/redact";
import { limit } from "@/lib/security/ratelimit";

export const runtime = "nodejs";

export async function GET() {
  const gate = await requireApiRole("audit");
  if (gate.response) return gate.response;

  const rl = limit(`audit-export:${gate.session.username}`, {
    windowMs: 60 * 60_000,
    max: 20,
  });
  if (!rl.ok) {
    return new Response(JSON.stringify({ ok: false, error: "导出过于频繁，请稍后再试" }), {
      status: 429,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Retry-After": String(Math.ceil(rl.retryAfterMs / 1000)),
      },
    });
  }

  const logs = await listAuditLogs({ limit: 1000 });

  await appendAuditLog({
    actor: gate.session.username,
    action: "export_csv",
    entity: "audit_logs",
    diff: { rows: logs.length },
  });

  const header = [
    "id",
    "created_at",
    "actor",
    "action",
    "entity",
    "entity_id",
    "diff",
  ];
  const rows = logs.map((l) =>
    [
      l.id,
      l.createdAt,
      l.actor,
      l.action,
      l.entity,
      l.entityId ?? "",
      l.diff ? JSON.stringify(redactObject(l.diff)) : "",
    ]
      .map(csvEscape)
      .join(",")
  );
  const body = "\ufeff" + [header.join(","), ...rows].join("\n");
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename=yueyu-audit-${
        new Date().toISOString().slice(0, 10)
      }.csv`,
    },
  });
}

function csvEscape(v: unknown): string {
  const s = String(v ?? "");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}
