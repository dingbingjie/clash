/**
 * 敏感字段脱敏工具
 *
 * 用于 API 响应、CSV 导出、审计日志展示等任何离开服务端边界的数据通路。
 * 原则：永远在出口前再脱敏一次（防御性纵深）。
 */

const ID_CARD_KEYS = new Set(["guardianIdCard", "idCard", "id_card"]);
const PHONE_KEYS = new Set([
  "guardianPhone",
  "contactPhone",
  "phone",
  "mobile",
]);
const TEXT_KEYS_LONG = new Set(["hardshipNarrative", "narrative", "remark"]);

export function maskIdCard(id: string | undefined | null): string {
  if (!id) return "";
  const s = String(id);
  if (s.length < 10) return s.replace(/./g, "*");
  return `${s.slice(0, 3)}***********${s.slice(-4)}`;
}

export function maskPhone(p: string | undefined | null): string {
  if (!p) return "";
  const s = String(p);
  if (s.length < 7) return s.replace(/./g, "*");
  return `${s.slice(0, 3)}****${s.slice(-4)}`;
}

export function summarizeLongText(t: string | undefined | null, len = 40): string {
  if (!t) return "";
  const s = String(t);
  if (s.length <= len) return s;
  return `${s.slice(0, len)}…（共 ${s.length} 字）`;
}

/**
 * 通用对象脱敏：递归遍历，对命中的字段名做相应处理。
 * 不会修改原对象。
 */
export function redactObject<T>(input: T): T {
  return walk(input) as T;
}

function walk(v: unknown): unknown {
  if (v === null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map(walk);
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if (ID_CARD_KEYS.has(k) && typeof val === "string") out[k] = maskIdCard(val);
    else if (PHONE_KEYS.has(k) && typeof val === "string") out[k] = maskPhone(val);
    else if (TEXT_KEYS_LONG.has(k) && typeof val === "string")
      out[k] = summarizeLongText(val);
    else out[k] = walk(val);
  }
  return out;
}
