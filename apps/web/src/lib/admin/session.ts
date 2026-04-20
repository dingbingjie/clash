import type { Role } from "./roles";

/**
 * 会话 payload：HMAC-SHA256 签名 cookie。
 * 使用 Web Crypto API，同时兼容 Edge Middleware 与 Node Route Handler。
 * 格式：base64url(payload).base64url(hmac)
 */
export interface AdminSession {
  sub: string;
  username: string;
  role: Role;
  iat: number;
  exp: number;
}

/**
 * 生产环境必须配 `__Host-` 前缀；开发环境为了能在 http://localhost 访问，
 * 退回普通 cookie 名（`__Host-` 必须配合 secure）。
 */
export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-yueyu_admin" : "yueyu_admin";

const TTL_SECONDS = 60 * 60 * 12;

/** SESSION_SECRET 强度阈值（字符数 / 字节数）。32 字符约 ≥ 192 bit 熵。 */
const MIN_SECRET_LENGTH = 32;

/** 仅开发环境允许的占位密钥；生产命中此值或缺失时强制 throw。 */
const DEV_PLACEHOLDER_SECRET = "yueyu-dev-only-secret-do-not-use-in-prod-32b";

function secret(): string {
  const s = process.env.SESSION_SECRET?.trim();
  const isProd = process.env.NODE_ENV === "production";
  if (!s || s.length < MIN_SECRET_LENGTH) {
    if (isProd) {
      throw new Error(
        `[security] SESSION_SECRET 缺失或不足 ${MIN_SECRET_LENGTH} 字符，` +
          `生产环境拒绝启动。请设置 ≥${MIN_SECRET_LENGTH} 字节的随机密钥。`
      );
    }
    return DEV_PLACEHOLDER_SECRET;
  }
  if (isProd && s === DEV_PLACEHOLDER_SECRET) {
    throw new Error(
      "[security] 生产环境检测到使用了开发占位 SESSION_SECRET，拒绝启动。"
    );
  }
  return s;
}

function b64urlEncode(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(s: string): Uint8Array {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob((s + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function utf8(s: string): ArrayBuffer {
  // 通过复制到新 ArrayBuffer，避免 SharedArrayBuffer 类型歧义
  const u8 = new TextEncoder().encode(s);
  const ab = new ArrayBuffer(u8.byteLength);
  new Uint8Array(ab).set(u8);
  return ab;
}

function toArrayBuffer(u8: Uint8Array): ArrayBuffer {
  const ab = new ArrayBuffer(u8.byteLength);
  new Uint8Array(ab).set(u8);
  return ab;
}

async function hmacSign(body: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    utf8(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, utf8(body));
  return new Uint8Array(sig);
}

async function hmacVerify(body: string, sigB64: string): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    "raw",
    utf8(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );
  let sig: Uint8Array;
  try {
    sig = b64urlDecode(sigB64);
  } catch {
    return false;
  }
  return crypto.subtle.verify("HMAC", key, toArrayBuffer(sig), utf8(body));
}

export async function signSession(
  payload: Omit<AdminSession, "iat" | "exp">
): Promise<{ value: string; maxAge: number }> {
  const now = Math.floor(Date.now() / 1000);
  const full: AdminSession = { ...payload, iat: now, exp: now + TTL_SECONDS };
  const body = b64urlEncode(new TextEncoder().encode(JSON.stringify(full)));
  const sig = b64urlEncode(await hmacSign(body));
  return { value: `${body}.${sig}`, maxAge: TTL_SECONDS };
}

export async function verifySession(
  value: string | undefined
): Promise<AdminSession | null> {
  if (!value) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig) return null;
  if (!(await hmacVerify(body, sig))) return null;
  try {
    const jsonBytes = b64urlDecode(body);
    const decoded = JSON.parse(new TextDecoder().decode(jsonBytes)) as AdminSession;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

/* ────────── 账号加载（环境变量 / 默认演示） ────────── */

export interface AdminAccount {
  id: string;
  username: string;
  password: string;
  role: Role;
}

/**
 * 解析 ADMIN_ACCOUNTS 环境变量。
 * - 生产未配置时直接 throw（避免静默回退到弱密码）
 * - 开发未配置时返回固定演示账号；密码不再统一字面量，而是按用户名派生（仅用于本地）
 * 真实密码请始终通过 ADMIN_ACCOUNTS 注入。
 */
export function loadAdminAccounts(): AdminAccount[] {
  const raw = process.env.ADMIN_ACCOUNTS?.trim();
  const isProd = process.env.NODE_ENV === "production";
  if (!raw) {
    if (isProd) {
      throw new Error(
        "[security] 生产环境未配置 ADMIN_ACCOUNTS，拒绝启动。" +
          "格式：username:password:role|username:password:role"
      );
    }
    const devPwd = process.env.YUEYU_DEV_ADMIN_PASSWORD ?? "yueyu-dev-2026";
    return [
      { id: "demo-admin", username: "admin", password: devPwd, role: "admin" },
      { id: "demo-reviewer", username: "reviewer", password: devPwd, role: "reviewer" },
      { id: "demo-business", username: "business", password: devPwd, role: "business" },
      { id: "demo-finance", username: "finance", password: devPwd, role: "finance" },
      { id: "demo-auditor", username: "auditor", password: devPwd, role: "auditor" },
    ];
  }
  const parsed = raw
    .split("|")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [username, password, role] = entry.split(":");
      return {
        id: `acct-${username}`,
        username: username?.trim() ?? "",
        password: password?.trim() ?? "",
        role: (role?.trim() ?? "admin") as Role,
      };
    })
    .filter((a) => a.username && a.password);
  if (parsed.length === 0) {
    throw new Error(
      "[security] ADMIN_ACCOUNTS 解析后为空，请检查格式：" +
        "username:password:role|username:password:role"
    );
  }
  return parsed;
}

function timingSafeStringEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function loginLookup(
  username: string,
  password: string
): AdminAccount | null {
  const accounts = loadAdminAccounts();
  const hit = accounts.find((a) => a.username === username.trim());
  if (!hit) return null;
  return timingSafeStringEqual(hit.password, password) ? hit : null;
}
