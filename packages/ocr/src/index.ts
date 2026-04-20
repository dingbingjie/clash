/**
 * @yueyu/ocr
 *
 * 题目识别（OCR）适配器层。
 * Provider 路由：YUEYU_OCR_PROVIDER = mock(默认) | tencent | baidu
 *
 * 仅服务端使用。前端通过 /api/ocr 接口间接调用。
 */

export type OcrProviderName = "mock" | "tencent" | "baidu";

export interface OcrInput {
  /** 图片二进制（建议 < 4MB），或 base64 data url */
  image: ArrayBuffer | string;
  /** 客户端可选传入的 mime 提示 */
  mime?: "image/jpeg" | "image/png" | "image/webp";
}

export interface OcrTextBlock {
  text: string;
  /** 0-100 置信度 */
  confidence: number;
  /** 可选：相对位置（百分比） */
  bbox?: { x: number; y: number; w: number; h: number };
}

export interface OcrResult {
  provider: OcrProviderName;
  /** 识别出的全文（已合并所有 block 并去多余空白） */
  fullText: string;
  blocks: OcrTextBlock[];
  /** 学科猜测（启发式 / 模型推断） */
  subjectGuess?: "math" | "chinese" | "english" | "science" | "other";
  latencyMs: number;
  mock: boolean;
}

export interface OcrAdapter {
  readonly name: OcrProviderName;
  recognize(input: OcrInput): Promise<OcrResult>;
}

import { mockOcr } from "./providers/mock";
import { tencentOcr } from "./providers/tencent";
import { baiduOcr } from "./providers/baidu";

const REGISTRY: Record<OcrProviderName, OcrAdapter> = {
  mock: mockOcr,
  tencent: tencentOcr,
  baidu: baiduOcr,
};

export function resolveOcrProvider(): OcrAdapter {
  const raw = (process.env.YUEYU_OCR_PROVIDER ?? "mock").toLowerCase() as OcrProviderName;
  return REGISTRY[raw] ?? REGISTRY.mock;
}

export async function recognize(input: OcrInput): Promise<OcrResult> {
  return resolveOcrProvider().recognize(input);
}

/** 启发式学科猜测：基于文本特征 */
export function guessSubject(text: string): OcrResult["subjectGuess"] {
  if (/[+\-×x*÷/=]\s*\d/.test(text) || /\d+\s*[+\-]\s*\d+/.test(text)) return "math";
  if (/[a-zA-Z]{4,}/.test(text)) return "english";
  if (/[\u4e00-\u9fff]{6,}/.test(text)) return "chinese";
  return "other";
}

export { mockOcr, tencentOcr, baiduOcr };
