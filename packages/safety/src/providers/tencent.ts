import type { SafetyAdapter, SafetyCheckInput, SafetyCheckResult } from "../index";
import { mockSafety } from "./mock";

/**
 * 腾讯云天御 · 文本审核（TMS）
 *
 * 必需环境变量：
 *   TENCENT_SECRET_ID
 *   TENCENT_SECRET_KEY
 *
 * 当前状态：接口位预留；未配置 KEY 自动回落 mock。
 */
export const tencentSafety: SafetyAdapter = {
  name: "tencent",
  async check(input: SafetyCheckInput): Promise<SafetyCheckResult> {
    const id = process.env.TENCENT_SECRET_ID;
    const k = process.env.TENCENT_SECRET_KEY;
    if (!id || !k) {
      const fallback = await mockSafety.check(input);
      return { ...fallback, provider: "tencent", mock: true };
    }
    // TODO(round-3): 接入腾讯云 TMS
    const fallback = await mockSafety.check(input);
    return { ...fallback, provider: "tencent", mock: true };
  },
};
