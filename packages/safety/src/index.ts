/**
 * @yueyu/safety
 *
 * 内容安全（合规层）。所有用户上传的文本（OCR 结果、孩子提问、留言）
 * 与 LLM 输出的文本，必须经过 check() 才能流转。
 *
 * 国家网信办《生成式 AI 服务管理办法》要求未成年人产品做内容过滤。
 * Provider 路由：YUEYU_SAFETY_PROVIDER = mock(默认) | aliyun | tencent
 *
 * 默认 mock 内置一份关键词黑名单，覆盖最常见的政治/暴力/色情/宗教/迷信/消费诱导/
 * 自伤倾向 7 类，作为底线兜底。
 */

export type SafetyProviderName = "mock" | "aliyun" | "tencent";

export type RiskCategory =
  | "politics"
  | "violence"
  | "sexual"
  | "religion"
  | "superstition"
  | "consumption"
  | "self_harm"
  | "personal_info"
  | "other";

export type RiskLevel = "ok" | "warn" | "block";

export interface SafetyCheckInput {
  text: string;
  /** 检测场景：影响阈值与提示话术 */
  scene: "child_input" | "ai_output" | "volunteer_message" | "parent_message";
}

export interface SafetyCheckResult {
  provider: SafetyProviderName;
  level: RiskLevel;
  /** 命中的风险类别（可能多个） */
  categories: RiskCategory[];
  /** 命中的具体词语 / 片段（用于审计与人工复核） */
  hits: string[];
  /** 给前端展示的话术（友好替代） */
  message?: string;
  latencyMs: number;
  mock: boolean;
}

export interface SafetyAdapter {
  readonly name: SafetyProviderName;
  check(input: SafetyCheckInput): Promise<SafetyCheckResult>;
}

import { mockSafety } from "./providers/mock";
import { aliyunSafety } from "./providers/aliyun";
import { tencentSafety } from "./providers/tencent";

const REGISTRY: Record<SafetyProviderName, SafetyAdapter> = {
  mock: mockSafety,
  aliyun: aliyunSafety,
  tencent: tencentSafety,
};

export function resolveSafetyProvider(): SafetyAdapter {
  const raw = (process.env.YUEYU_SAFETY_PROVIDER ?? "mock").toLowerCase() as SafetyProviderName;
  return REGISTRY[raw] ?? REGISTRY.mock;
}

/** 应用层入口 */
export async function check(input: SafetyCheckInput): Promise<SafetyCheckResult> {
  return resolveSafetyProvider().check(input);
}

/** 双过滤组合：mock 先粗筛 → 真 provider 复核（性能 / 兜底）。 */
export async function checkDoubleLayer(input: SafetyCheckInput): Promise<SafetyCheckResult> {
  const m = await mockSafety.check(input);
  if (m.level === "block") return m;
  const real = resolveSafetyProvider();
  if (real.name === "mock") return m;
  const r = await real.check(input);
  if (r.level === "block") return r;
  if (r.level === "warn" || m.level === "warn") {
    return { ...r, level: "warn" };
  }
  return r;
}

export { mockSafety, aliyunSafety, tencentSafety };
