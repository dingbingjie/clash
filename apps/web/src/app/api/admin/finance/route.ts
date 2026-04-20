import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/admin/auth";
import { upsertMonthlyReport } from "@/lib/data/repository";

export const runtime = "nodejs";

const lineSchema = z.object({
  label: z.string().min(1).max(40),
  amountCNY: z.number().min(0).max(1_000_000_000),
});

const reportSchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "月份格式需为 YYYY-MM"),
  publishedAt: z.string().optional(),
  auditor: z.string().min(2).max(60),
  inflow: z.array(lineSchema).min(1).max(20),
  outflow: z.array(lineSchema).min(1).max(20),
  service: z.object({
    cumulativeAidUsers: z.number().int().min(0),
    monthlyNewAidUsers: z.number().int().min(0),
    studySessions: z.number().int().min(0),
    volunteerCalls: z.number().int().min(0),
  }),
  health: z.object({
    coverageRate: z.number().min(0).max(10),
    reserveCNY: z.number().min(0),
  }),
  notes: z.string().max(800).optional(),
});

export async function POST(req: Request) {
  const gate = await requireApiRole("finance", true);
  if (gate.response) return gate.response;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "请求体非法" }, { status: 400 });
  }
  const wrapper = z.object({ report: reportSchema }).safeParse(body);
  if (!wrapper.success) {
    return NextResponse.json(
      { ok: false, error: wrapper.error.issues[0]?.message ?? "参数错误" },
      { status: 422 }
    );
  }
  const saved = await upsertMonthlyReport(
    {
      ...wrapper.data.report,
      publishedAt: wrapper.data.report.publishedAt ?? new Date().toISOString(),
    },
    gate.session.username
  );
  return NextResponse.json({ ok: true, data: saved });
}
