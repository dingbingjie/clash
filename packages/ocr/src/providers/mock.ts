import type { OcrAdapter, OcrInput, OcrResult } from "../index";
import { guessSubject } from "../index";

/**
 * Mock OCR：根据"上传的字节大小奇偶性"返回预设题目，
 * 让前端开发可以脱离真实 OCR 看到不同识别结果，便于联调。
 */

const MOCK_QUESTIONS: { text: string; subject: OcrResult["subjectGuess"] }[] = [
  { text: "23 + 45 = ?", subject: "math" },
  { text: "78 - 39 = ?", subject: "math" },
  { text: "12 × 6 = ?", subject: "math" },
  { text: "把下面的句子改成陈述句：「难道不应该爱护花草吗？」", subject: "chinese" },
  { text: "Translate: I have a dream.", subject: "english" },
  { text: "为什么白天我们看不到月亮？", subject: "science" },
];

function pickByImage(image: ArrayBuffer | string): number {
  if (typeof image === "string") {
    return image.length % MOCK_QUESTIONS.length;
  }
  return image.byteLength % MOCK_QUESTIONS.length;
}

export const mockOcr: OcrAdapter = {
  name: "mock",
  async recognize(input: OcrInput): Promise<OcrResult> {
    const start = Date.now();
    const idx = pickByImage(input.image);
    const item = MOCK_QUESTIONS[idx]!;
    return {
      provider: "mock",
      fullText: item.text,
      blocks: [{ text: item.text, confidence: 96 }],
      subjectGuess: item.subject ?? guessSubject(item.text),
      latencyMs: Date.now() - start + 120, // 模拟网络延迟
      mock: true,
    };
  },
};
