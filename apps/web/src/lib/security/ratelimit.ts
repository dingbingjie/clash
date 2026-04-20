/**
 * 进程内滑动窗口限流
 *
 * 仅适用于单实例部署；多实例需替换为 Redis / Upstash Ratelimit。
 * 接口设计为可替换：把 `limit()` 抽到 `RateLimiter` 类型即可平滑替换。
 */

interface Bucket {
  hits: number[];
  blockedUntil?: number;
}

const buckets = new Map<string, Bucket>();

function gc(now: number) {
  if (buckets.size < 5000) return;
  for (const [k, b] of buckets.entries()) {
    if (b.hits.length === 0 && (b.blockedUntil ?? 0) < now) buckets.delete(k);
  }
}

export interface LimitOptions {
  /** 滑动窗口大小（毫秒） */
  windowMs: number;
  /** 窗口内最大请求数 */
  max: number;
  /** 触发上限后封锁的额外时长（毫秒） */
  blockMs?: number;
}

export interface LimitResult {
  ok: boolean;
  remaining: number;
  retryAfterMs: number;
}

/**
 * 校验给定 key 是否允许通过。命中即占用 1 次配额。
 */
export function limit(key: string, opts: LimitOptions): LimitResult {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { hits: [] };

  if (bucket.blockedUntil && bucket.blockedUntil > now) {
    return { ok: false, remaining: 0, retryAfterMs: bucket.blockedUntil - now };
  }
  // 修剪过期
  const since = now - opts.windowMs;
  bucket.hits = bucket.hits.filter((t) => t > since);

  if (bucket.hits.length >= opts.max) {
    bucket.blockedUntil = now + (opts.blockMs ?? opts.windowMs);
    buckets.set(key, bucket);
    gc(now);
    return { ok: false, remaining: 0, retryAfterMs: bucket.blockedUntil - now };
  }

  bucket.hits.push(now);
  buckets.set(key, bucket);
  gc(now);
  return {
    ok: true,
    remaining: Math.max(0, opts.max - bucket.hits.length),
    retryAfterMs: 0,
  };
}

/**
 * 从 Request 中提取客户端 IP；优先信任反向代理头，失败时退回 0.0.0.0。
 * 部署在 Vercel 时会有 `x-forwarded-for`；自建反代需在 nginx 里设置该头。
 */
export function clientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() || "0.0.0.0";
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  return "0.0.0.0";
}
