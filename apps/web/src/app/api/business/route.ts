import { NextResponse } from "next/server";
import { businessInquirySchema } from "@/lib/schema";
import { submitBusinessInquiry } from "@/lib/data/repository";
import { clientIp, limit } from "@/lib/security/ratelimit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const r = limit(`biz:${clientIp(req)}`, {
    windowMs: 60 * 60 * 1000,
    max: 5,
    blockMs: 60 * 60 * 1000,
  });
  if (!r.ok) {
    return NextResponse.json(
      { ok: false, error: "提交过于频繁，请稍后再试" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(r.retryAfterMs / 1000)) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求体不是合法 JSON" },
      { status: 400 }
    );
  }
  const parsed = businessInquirySchema.safeParse(body);
  if (!parsed.success) {
    const issues: Record<string, string> = {};
    for (const it of parsed.error.issues) {
      issues[it.path.join(".") || "_"] = it.message;
    }
    return NextResponse.json(
      { ok: false, error: "表单校验未通过", issues },
      { status: 422 }
    );
  }
  try {
    const result = await submitBusinessInquiry(parsed.data);
    return NextResponse.json({ ok: true, data: result });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "服务异常" },
      { status: 500 }
    );
  }
}
