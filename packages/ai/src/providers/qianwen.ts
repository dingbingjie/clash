import type {
  AIAdapter,
  ExplainHomeworkInput,
  ExplainHomeworkResult,
} from "../index";
import { buildHeuristicSystemPrompt } from "../prompts";
import { mockAdapter } from "./mock";
import { parseLLMJson } from "./deepseek";

/**
 * 通义千问 (Qwen) 适配器
 *
 * 必需环境变量：
 *   DASHSCOPE_API_KEY    —— 阿里云百炼平台
 *   QIANWEN_MODEL        —— 默认 "qwen-plus"
 *
 * 当前状态：接口位 + 国内合规备案兜底；未配置 KEY 自动回落 mock。
 */

const DEFAULT_MODEL = "qwen-plus";
const ENDPOINT =
  "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions";

interface QwenResponse {
  choices?: { message?: { content?: string } }[];
}

export const qianwenAdapter: AIAdapter = {
  name: "qianwen",
  async explainHomework(input: ExplainHomeworkInput): Promise<ExplainHomeworkResult> {
    const apiKey = process.env.DASHSCOPE_API_KEY;
    if (!apiKey) {
      const fallback = await mockAdapter.explainHomework(input);
      return { ...fallback, provider: "qianwen", mock: true };
    }
    const start = Date.now();
    const model = process.env.QIANWEN_MODEL ?? DEFAULT_MODEL;
    const system = buildHeuristicSystemPrompt({
      gradeLevel: input.gradeLevel,
      subject: input.subject,
      ageMonths: input.studentHints?.ageMonths,
    });
    const res = await fetch(ENDPOINT, {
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
      return { ...fallback, provider: "qianwen", mock: true };
    }
    const json = (await res.json()) as QwenResponse;
    const content = json.choices?.[0]?.message?.content ?? "{}";
    return parseLLMJson(content, "qianwen", Date.now() - start);
  },
};
