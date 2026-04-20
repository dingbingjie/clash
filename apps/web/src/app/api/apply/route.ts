import { NextResponse } from "next/server";
import { z } from "zod";
import { aidApplicationSchema } from "@/lib/schema";
import {
  submitAidApplication,
  validateReferralCode,
} from "@/lib/data/repository";
import { clientIp, limit } from "@/lib/security/ratelimit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  // 防灌库：每 IP 每小时最多 10 次提交
  const r = limit(`apply:${clientIp(req)}`, {
    windowMs: 60 * 60 * 1000,
    max: 10,
    blockMs: 60 * 60 * 1000,
  });
  if (!r.ok) {
    return NextResponse.json(
      { ok: false, error: "提交过于频繁，请稍后再试" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(r.retryAfterMs / 1000)) } }
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求体不是合法 JSON" },
      { status: 400 }
    );
  }

  const parsed = aidApplicationSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "表单校验未通过",
        issues: zodIssues(parsed.error),
      },
      { status: 422 }
    );
  }

  const input = parsed.data;

  // 通道① 推荐码二次校验
  if (input.channel === "referral") {
    const result = await validateReferralCode(input.referralCode);
    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: result.reason ?? "推荐码无效",
          issues: { referralCode: result.reason ?? "推荐码无效" },
        },
        { status: 422 }
      );
    }
  }

  try {
    const result = await submitAidApplication(input);
    return NextResponse.json({ ok: true, data: result });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "服务异常" },
      { status: 500 }
    );
  }
}

function zodIssues(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
