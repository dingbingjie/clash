/**
 * 公开上传前的短时会话（进程内）
 * 防止未先领取会话的批量直传；多实例需换 Redis。
 */

interface Entry {
  exp: number;
  ip: string;
  uses: number;
}

const TTL_MS = 30 * 60 * 1000;
const MAX_USES_PER_SESSION = 12;

const STORE_KEY = Symbol.for("yueyu.uploadSessions.v1");
type G = typeof globalThis & { [STORE_KEY]?: Map<string, Entry> };
const sessions: Map<string, Entry> = ((globalThis as G)[STORE_KEY] ??=
  new Map<string, Entry>());

export function createUploadSession(ip: string): string {
  const id = crypto.randomUUID();
  sessions.set(id, { exp: Date.now() + TTL_MS, ip, uses: 0 });
  return id;
}

/**
 * 校验 IP、未过期、未超次数；成功则占用一次配额。
 */
export function validateAndUseUploadSession(
  sessionId: string | null,
  ip: string
): boolean {
  if (!sessionId) return false;
  const e = sessions.get(sessionId);
  if (!e || e.exp < Date.now() || e.ip !== ip) return false;
  e.uses += 1;
  if (e.uses > MAX_USES_PER_SESSION) return false;
  sessions.set(sessionId, e);
  return true;
}
