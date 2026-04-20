import type { OcrAdapter, OcrInput, OcrResult } from "../index";
import { guessSubject } from "../index";
import { mockOcr } from "./mock";

/**
 * 腾讯云 OCR · 通用印刷体识别
 *
 * 必需环境变量：
 *   TENCENT_SECRET_ID
 *   TENCENT_SECRET_KEY
 *   TENCENT_OCR_REGION   —— 默认 ap-guangzhou
 *
 * 当前状态：接口位预留；真实签名（TC3-HMAC-SHA256）待接入腾讯 SDK。
 *           未配置 KEY 自动回落 mock。
 */

export const tencentOcr: OcrAdapter = {
  name: "tencent",
  async recognize(input: OcrInput): Promise<OcrResult> {
    const id = process.env.TENCENT_SECRET_ID;
    const key = process.env.TENCENT_SECRET_KEY;
    if (!id || !key) {
      const fallback = await mockOcr.recognize(input);
      return { ...fallback, provider: "tencent", mock: true };
    }

    // TODO(round-3): 接入腾讯云 OCR SDK
    //   import { ocr } from "tencentcloud-sdk-nodejs-ocr"
    //   const client = new ocr.v20181119.Client({ ... });
    //   const res = await client.GeneralBasicOCR({ ImageBase64: ... });
    //   return mapTencentToResult(res);
    const start = Date.now();
    const fallback = await mockOcr.recognize(input);
    return {
      ...fallback,
      provider: "tencent",
      mock: true,
      subjectGuess: guessSubject(fallback.fullText),
      latencyMs: Date.now() - start,
    };
  },
};
