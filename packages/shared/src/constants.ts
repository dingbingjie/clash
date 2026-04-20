export const BRAND = {
  name: "悦语 Yueyu",
  fullName: "「悦语」困境青少年 AI 学习陪伴平台",
  tagline: "让付得起的人付费，让付不起的人免费",
  contactEmail: "hello@yueyu.org",
} as const;

export const ETHICS_RULES = [
  "永远不做心理诊断 / 危机干预",
  "永远不让 AI 直接给作业答案",
  "永远不让陌生人直接联系到孩子",
  "永远不向公益用户展示广告 / 升级提示",
  "永远不收集儿童生物特征 / 实时位置",
  "永远不让孩子直接对话开放式 LLM",
  "永远不用儿童照片 / 视频做营销",
  "永远不参与「PR / 营销操控」公益数据",
] as const;

/** 未成年人模式默认每日学习时长上限（分钟） */
export const MINOR_DAILY_MINUTES_LIMIT = 60;

/** 大学生 1v1 通话单次最长时长（分钟） */
export const VOLUNTEER_CALL_MAX_MINUTES = 60;

/** 调取儿童敏感信息的二次校验有效期（毫秒） */
export const GUARDIAN_VERIFY_TTL_MS = 5 * 60 * 1000;
