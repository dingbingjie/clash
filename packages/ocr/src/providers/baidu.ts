import type { OcrAdapter, OcrInput, OcrResult } from "../index";
import { mockOcr } from "./mock";

/**
 * 百度 OCR · 通用文字识别
 *
 * 必需环境变量：
 *   BAIDU_OCR_API_KEY
 *   BAIDU_OCR_SECRET_KEY
 *
 * 当前状态：接口位预留；未配置 KEY 自动回落 mock。
 */

export const baiduOcr: OcrAdapter = {
  name: "baidu",
  async recognize(input: OcrInput): Promise<OcrResult> {
    const k = process.env.BAIDU_OCR_API_KEY;
    const s = process.env.BAIDU_OCR_SECRET_KEY;
    if (!k || !s) {
      const fallback = await mockOcr.recognize(input);
      return { ...fallback, provider: "baidu", mock: true };
    }
    // TODO(round-3): 接入百度 OCR HTTP API（需要先获取 access_token）
    const fallback = await mockOcr.recognize(input);
    return { ...fallback, provider: "baidu", mock: true };
  },
};
