import { NextResponse } from "next/server";
import { clientIp, limit } from "@/lib/security/ratelimit";
import { createUploadSession } from "@/lib/security/uploadSession";

export const runtime = "nodejs";

/**
 * 领取上传会话 ID，后续 POST /api/upload 必须携带 `uploadSessionId`。
 */
export async function GET(req: Request) {
  const ip = clientIp(req);
  const gate = limit(`upload-session:${ip}`, { windowMs: 60 * 60_000, max: 40 });
  if (!gate.ok) {
    return NextResponse.json(
      { ok: false, error: "领取过于频繁，请稍后再试" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(gate.retryAfterMs / 1000)) } }
    );
  }
  const uploadSessionId = createUploadSession(ip);
  return NextResponse.json({ ok: true, uploadSessionId });
}
