import { NextResponse } from "next/server";
import { validateReferralCode } from "@/lib/data/repository";
import { clientIp, limit } from "@/lib/security/ratelimit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  // 防爆破：每 IP 每分钟最多 30 次校验
  const r = limit(`refchk:${clientIp(req)}`, {
    windowMs: 60_000,
    max: 30,
    blockMs: 5 * 60_000,
  });
  if (!r.ok) {
    return NextResponse.json(
      { ok: false, error: "校验过于频繁，请稍后再试" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(r.retryAfterMs / 1000)) } }
    );
  }
  let body: { code?: string };
  try {
    body = (await req.json()) as { code?: string };
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求体不是合法 JSON" },
      { status: 400 }
    );
  }
  const code = (body.code ?? "").trim();
  if (code.length < 6) {
    return NextResponse.json({ ok: false, error: "推荐码至少 6 位" }, { status: 422 });
  }
  const result = await validateReferralCode(code);
  return NextResponse.json(result, { status: result.ok ? 200 : 422 });
}
