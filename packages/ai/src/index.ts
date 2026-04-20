/**
 * @yueyu/ai
 *
 * 统一 LLM 适配器层。所有"AI 启发式辅导"调用必须经过 explainHomework()，
 * 不允许应用层直接 fetch LLM Provider —— 这是合规与可替换性的边界。
 *
 * Provider 路由：
 *   YUEYU_AI_PROVIDER = mock(默认) | deepseek | qianwen | wenxin
 *
 * 请勿在客户端代码中 import 本包；仅服务端（API Route / Server Component / Edge）使用。
 */

export type AIProviderName = "mock" | "deepseek" | "qianwen" | "wenxin";

export interface ExplainHomeworkInput {
  /** 题目原文（OCR 后的纯文本） */
  questionText: string;
  /** 学段（grade1..grade6 / junior1..junior3 / preschool） */
  gradeLevel: string;
  /** 学科猜测（OCR / 用户标注） */
  subject?: "math" | "chinese" | "english" | "science" | "other";
  /** 学生上下文：年龄段、是否曾错读 */
  studentHints?: {
    ageMonths?: number;
    /** 历史错题次数（越多越要更慢） */
    weakSpotCount?: number;
  };
}

export interface ExplainStep {
  index: number;
  title: string;
  detail: string;
  /** 这一步是否需要孩子先自己想（启发式核心） */
  promptStudent?: string;
}

export interface ExplainHomeworkResult {
  provider: AIProviderName;
  /** 一句话告诉孩子「这题考什么」 */
  topicHint: string;
  /** 启发式分步引导（绝不直接给最终数值答案） */
  steps: ExplainStep[];
  /** 推荐的下一步训练词条（最小对立 / 同类题） */
  nextPractice: string[];
  /** 给家长 / 老师的复盘提示 */
  caregiverNote: string;
  /** 模型用时（毫秒） */
  latencyMs: number;
  /** 仅 mock 模式下为 true，前端可显示「Mock 模式」徽标 */
  mock: boolean;
}

export interface AIAdapter {
  readonly name: AIProviderName;
  explainHomework(input: ExplainHomeworkInput): Promise<ExplainHomeworkResult>;
}

import { mockAdapter } from "./providers/mock";
import { deepseekAdapter } from "./providers/deepseek";
import { qianwenAdapter } from "./providers/qianwen";

const REGISTRY: Record<AIProviderName, AIAdapter> = {
  mock: mockAdapter,
  deepseek: deepseekAdapter,
  qianwen: qianwenAdapter,
  wenxin: mockAdapter, // 占位：未来接入文心
};

/** 从环境变量解析 provider；缺失或未知值回退 mock */
export function resolveProvider(): AIAdapter {
  const raw = (process.env.YUEYU_AI_PROVIDER ?? "mock").toLowerCase() as AIProviderName;
  return REGISTRY[raw] ?? REGISTRY.mock;
}

/** 应用层入口 —— 始终通过这里调用，避免直连 SDK */
export async function explainHomework(
  input: ExplainHomeworkInput
): Promise<ExplainHomeworkResult> {
  const adapter = resolveProvider();
  return adapter.explainHomework(input);
}

export { mockAdapter, deepseekAdapter, qianwenAdapter };
