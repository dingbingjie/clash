import { NextResponse } from "next/server";
import { z } from "zod";
import { loginLookup, signSession, SESSION_COOKIE } from "@/lib/admin/session";
import { clientIp, limit } from "@/lib/security/ratelimit";

export const runtime = "nodejs";

const loginSchema = z.object({
  username: z.string().min(1).max(40),
  password: z.string().min(1).max(120),
});

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILS = 5;
const LOGIN_BLOCK_MS = 15 * 60 * 1000;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "请求体不是合法 JSON" },
      { status: 400 }
    );
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "用户名或密码格式错误" },
      { status: 422 }
    );
  }
  // 限流：按 (ip, username) 双维度退避
  const ip = clientIp(req);
  const key = `login:${ip}:${parsed.data.username.toLowerCase()}`;
  const r = limit(key, {
    windowMs: LOGIN_WINDOW_MS,
    max: LOGIN_MAX_FAILS,
    blockMs: LOGIN_BLOCK_MS,
  });
  if (!r.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: `登录尝试次数过多，请 ${Math.ceil(r.retryAfterMs / 60000)} 分钟后再试`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(r.retryAfterMs / 1000)) },
      }
    );
  }

  const account = loginLookup(parsed.data.username, parsed.data.password);
  if (!account) {
    return NextResponse.json(
      { ok: false, error: "用户名或密码错误" },
      { status: 401 }
    );
  }
  const { value, maxAge } = await signSession({
    sub: account.id,
    username: account.username,
    role: account.role,
  });
  const res = NextResponse.json({
    ok: true,
    data: {
      username: account.username,
      role: account.role,
    },
  });
  // 关键安全标志：
  // - __Host- 前缀（生产）要求 path=/, secure=true, 不可设 domain
  // - sameSite=strict 杜绝跨站 CSRF
  // - httpOnly 阻止 JS 读取 cookie
  res.cookies.set({
    name: SESSION_COOKIE,
    value,
    maxAge,
    path: "/",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
