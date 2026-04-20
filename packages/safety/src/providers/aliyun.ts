import type { SafetyAdapter, SafetyCheckInput, SafetyCheckResult } from "../index";
import { mockSafety } from "./mock";

/**
 * 阿里云内容安全 · Green TextScan
 *
 * 必需环境变量：
 *   ALIYUN_GREEN_ACCESS_KEY_ID
 *   ALIYUN_GREEN_ACCESS_KEY_SECRET
 *   ALIYUN_GREEN_REGION（默认 cn-shanghai）
 *
 * 当前状态：接口位预留；未配置 KEY 自动回落 mock。
 * 真实接入时使用阿里云 RPC SDK 或 HTTPS POST，签名用 ACS3-HMAC-SHA256。
 */
export const aliyunSafety: SafetyAdapter = {
  name: "aliyun",
  async check(input: SafetyCheckInput): Promise<SafetyCheckResult> {
    const id = process.env.ALIYUN_GREEN_ACCESS_KEY_ID;
    const sec = process.env.ALIYUN_GREEN_ACCESS_KEY_SECRET;
    if (!id || !sec) {
      const fallback = await mockSafety.check(input);
      return { ...fallback, provider: "aliyun", mock: true };
    }
    // TODO(round-3): 接入阿里云 Green TextScan
    const fallback = await mockSafety.check(input);
    return { ...fallback, provider: "aliyun", mock: true };
  },
};
