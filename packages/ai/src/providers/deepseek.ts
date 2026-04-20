import type {
  AIAdapter,
  ExplainHomeworkInput,
  ExplainHomeworkResult,
} from "../index";
import { buildHeuristicSystemPrompt } from "../prompts";
import { mockAdapter } from "./mock";

/**
 * DeepSeek-V3 适配器
 *
 * 必需环境变量：
 *   DEEPSEEK_API_KEY     —— 从 https://platform.deepseek.com 申请
 *   DEEPSEEK_MODEL       —— 默认 "deepseek-chat"（也可指定 deepseek-reasoner）
 *   DEEPSEEK_BASE_URL    —— 默认 https://api.deepseek.com
 *
 * 当前状态：接口位 + 提示词工程已就绪；真实调用待开通账号后接入。
 *           未配置 KEY 时自动回落到 mock，**不会**抛错，保证开发体验。
 */

const DEFAULT_BASE = "https://api.deepseek.com";
const DEFAULT_MODEL = "deepseek-chat";

interface DSResponse {
  choices?: { message?: { content?: string } }[];
}

export const deepseekAdapter: AIAdapter = {
  name: "deepseek",
  async explainHomework(input: ExplainHomeworkInput): Promise<ExplainHomeworkResult> {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      const fallback = await mockAdapter.explainHomework(input);
      return { ...fallback, provider: "deepseek", mock: true };
    }

    const start = Date.now();
    const baseUrl = process.env.DEEPSEEK_BASE_URL ?? DEFAULT_BASE;
    const model = process.env.DEEPSEEK_MODEL ?? DEFAULT_MODEL;

    const system = buildHeuristicSystemPrompt({
      gradeLevel: input.gradeLevel,
      subject: input.subject,
      ageMonths: input.studentHints?.ageMonths,
    });

    const res = await fetch(`${baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: input.questionText },
        ],
        temperature: 0.4,
        response_format: { type: "json_object" },
      }),
    });
    if (!res.ok) {
      const fallback = await mockAdapter.explainHomework(input);
      return { ...fallback, provider: "deepseek", mock: true };
    }
    const json = (await res.json()) as DSResponse;
    const content = json.choices?.[0]?.message?.content ?? "{}";
    return parseLLMJson(content, "deepseek", Date.now() - start);
  },
};

interface LLMJson {
  topic_hint?: string;
  steps?: { title?: string; detail?: string; prompt_student?: string }[];
  next_practice?: string[];
  caregiver_note?: string;
  safety_alert?: boolean;
}

export function parseLLMJson(
  content: string,
  provider: ExplainHomeworkResult["provider"],
  latencyMs: number
): ExplainHomeworkResult {
  let parsed: LLMJson = {};
  try {
    parsed = JSON.parse(content) as LLMJson;
  } catch {
    parsed = {};
  }
  return {
    provider,
    topicHint: parsed.topic_hint ?? "（解析失败）",
    steps: (parsed.steps ?? []).map((s, i) => ({
      index: i + 1,
      title: s.title ?? `第 ${i + 1} 步`,
      detail: s.detail ?? "",
      promptStudent: s.prompt_student,
    })),
    nextPractice: parsed.next_practice ?? [],
    caregiverNote: parsed.caregiver_note ?? "",
    latencyMs,
    mock: false,
  };
}
