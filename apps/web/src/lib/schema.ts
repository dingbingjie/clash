import { z } from "zod";

/* ──────────────────────────────────────────────────────────
 * 公共字段：实名信息 · 儿童与监护人
 * ──────────────────────────────────────────────────────────
 * v2（2026-04）方向调整：受益群体从「0-6 岁听障儿童」切到
 *   ①留守儿童（父母外出务工）
 *   ②事实无人抚养儿童（双亡 / 服刑 / 失联 / 重病）
 *   ③机构孤儿（儿童福利院在册）
 *   ④其他困境儿童（低保 / 重病 / 残疾家庭）
 * 因此核心字段从「听力等级 / 耳蜗」改为「学段 / 监护状况 / 主要照料人」。
 */
const phoneRegex = /^1[3-9]\d{9}$/;
const idCardRegex = /^[1-9]\d{5}(18|19|20)\d{2}(0\d|1[0-2])([0-2]\d|3[01])\d{3}[\dxX]$/;

/** 学段：学前 0、小 1-6、初 1-3 */
export const gradeLevelEnum = z.enum([
  "preschool",
  "grade1",
  "grade2",
  "grade3",
  "grade4",
  "grade5",
  "grade6",
  "junior1",
  "junior2",
  "junior3",
  "other",
]);
export type GradeLevel = z.infer<typeof gradeLevelEnum>;

/** 监护状况 */
export const custodyStatusEnum = z.enum([
  "left_behind_both", // 父母双方均外出务工 6 个月以上
  "left_behind_one", // 单方外出务工
  "fact_orphan", // 事实无人抚养（双亡 / 服刑 / 失联 / 重病等）
  "institution", // 机构孤儿（儿童福利院在册）
  "low_income", // 低保 / 建档立卡困境家庭
  "disability_family", // 有残疾成员的困境家庭
  "major_illness", // 大病家庭
  "other", // 其他隐性困境
]);
export type CustodyStatus = z.infer<typeof custodyStatusEnum>;

/** 主要照料人 */
export const caregiverEnum = z.enum([
  "grandparents", // 祖辈
  "relative", // 其他亲属
  "institution", // 机构（福利院 / 寄宿学校）
  "self", // 自我照管
  "parent_single", // 留守单亲
  "other",
]);
export type Caregiver = z.infer<typeof caregiverEnum>;

export const childInfoSchema = z.object({
  childName: z.string().min(1, "请填写孩子姓名").max(40),
  childAgeMonths: z
    .number({ invalid_type_error: "请填写月龄" })
    .int()
    .min(12, "本平台服务 1–18 岁儿童（月龄 ≥ 12）")
    .max(216, "本平台服务 1–18 岁儿童"),
  gradeLevel: gradeLevelEnum,
  custodyStatus: custodyStatusEnum,
  caregiver: caregiverEnum,
});

export const guardianInfoSchema = z.object({
  guardianName: z.string().min(1, "请填写监护人 / 登记人姓名").max(40),
  guardianPhone: z.string().regex(phoneRegex, "请填写有效的中国大陆手机号"),
  guardianIdCard: z
    .string()
    .regex(idCardRegex, "请填写有效的二代居民身份证号")
    .transform((s) => s.toUpperCase()),
  province: z.string().min(2, "请选择省/直辖市").max(20),
  city: z.string().min(2, "请填写城市").max(40),
});

const baseApplicationSchema = childInfoSchema.merge(guardianInfoSchema).extend({
  acceptPrivacy: z.literal(true, {
    errorMap: () => ({ message: "需勾选同意《用户隐私协议》方可提交" }),
  }),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "需勾选同意《公益用户协议》方可提交" }),
  }),
});

/* ──────────────────────────────────────────────────────────
 * 通道 ① 机构推荐码
 * ────────────────────────────────────────────────────────── */
export const referralApplicationSchema = baseApplicationSchema.extend({
  channel: z.literal("referral"),
  referralCode: z
    .string()
    .min(6, "推荐码至少 6 位")
    .max(24, "推荐码过长")
    .transform((s) => s.trim().toUpperCase()),
});
export type ReferralApplicationInput = z.infer<typeof referralApplicationSchema>;

/* ──────────────────────────────────────────────────────────
 * 通道 ② 证件自助
 * ────────────────────────────────────────────────────────── */
export const documentTypeEnum = z.enum([
  "fact_orphan_cert", // 事实无人抚养儿童认定书（民政局）
  "institution_proof", // 儿童福利机构在册证明
  "dibao", // 低保证（街道办盖章）
  "tekun", // 特困人员救助供养证
  "poverty_record", // 原建档立卡 / 边缘户证明
  "disability", // 残疾人证（家庭有残疾成员）
  "major_illness", // 大病诊断书 + 医保结算单
  "parents_away", // 父母外出务工证明（单位或村/居委会出具）
  "other", // 其他（附文字说明）
]);
export type DocumentType = z.infer<typeof documentTypeEnum>;

export const documentApplicationSchema = baseApplicationSchema.extend({
  channel: z.literal("document"),
  documentType: documentTypeEnum,
  documentUrls: z
    .array(z.string().url("证件文件链接无效"))
    .min(1, "至少上传 1 张证件照片")
    .max(6, "最多 6 张证件照片"),
  remark: z.string().max(500).optional(),
});
export type DocumentApplicationInput = z.infer<typeof documentApplicationSchema>;

/* ──────────────────────────────────────────────────────────
 * 通道 ③ 困境承诺书
 * ────────────────────────────────────────────────────────── */
export const monthlyIncomeRangeEnum = z.enum([
  "below_2k",
  "2k_5k",
  "5k_8k",
  "8k_above",
]);
export type MonthlyIncomeRange = z.infer<typeof monthlyIncomeRangeEnum>;

export const pledgeApplicationSchema = baseApplicationSchema.extend({
  channel: z.literal("pledge"),
  hardshipNarrative: z
    .string()
    .min(40, "请至少描述 40 字以便我们理解家庭实际困难")
    .max(1000, "描述过长，请控制在 1000 字以内"),
  monthlyIncomeRange: monthlyIncomeRangeEnum,
  acceptPledge: z.literal(true, {
    errorMap: () => ({
      message: "需勾选《家庭实际困难承诺书》并理解法律责任方可提交",
    }),
  }),
  acceptAudit: z.literal(true, {
    errorMap: () => ({
      message: "需同意 5%–10% 抽核机制（仅电话/视频回访，不上门）",
    }),
  }),
});
export type PledgeApplicationInput = z.infer<typeof pledgeApplicationSchema>;

/* ──────────────────────────────────────────────────────────
 * 应用层 union
 * ────────────────────────────────────────────────────────── */
export const aidApplicationSchema = z.discriminatedUnion("channel", [
  referralApplicationSchema,
  documentApplicationSchema,
  pledgeApplicationSchema,
]);
export type AidApplicationInput = z.infer<typeof aidApplicationSchema>;

/* ──────────────────────────────────────────────────────────
 * 机构合作咨询（B 端 / 资助方）
 * ────────────────────────────────────────────────────────── */
export const partnerTypeEnum = z.enum([
  "welfare_home", // 儿童福利院 / 孤儿院（民政局主管）
  "boarding_school", // 农村寄宿制学校
  "special_school", // 特殊教育学校
  "civil_affairs", // 民政 / 妇联 / 团委 / 乡村振兴（政府 B 端）
  "foundation", // 基金会（中国儿基会 / 春蕾 / 爱佑 等）
  "csr_corporate", // 企业 CSR
  "university_volunteer", // 高校青年志愿者协会（大学生结对来源）
]);
export type PartnerType = z.infer<typeof partnerTypeEnum>;

export const businessInquirySchema = z.object({
  partnerType: partnerTypeEnum,
  organizationName: z.string().min(2, "请填写机构名称").max(80),
  contactName: z.string().min(1, "请填写联系人姓名").max(40),
  contactRole: z.string().min(1, "请填写职务").max(40),
  contactPhone: z.string().regex(phoneRegex, "请填写有效的手机号"),
  contactEmail: z.string().email("请填写有效邮箱").optional().or(z.literal("")),
  province: z.string().min(2).max(20),
  city: z.string().min(2).max(40),
  scaleHint: z.string().max(120).optional(),
  message: z
    .string()
    .min(20, "请简要描述您的合作意向，至少 20 字")
    .max(800),
  source: z.string().max(40).optional(),
});
export type BusinessInquiryInput = z.infer<typeof businessInquirySchema>;

/* ──────────────────────────────────────────────────────────
 * KPI 与月报输出类型（前端使用）
 * ────────────────────────────────────────────────────────── */
export interface KpiSnapshot {
  totalAidUsers: number;
  monthlyNewAidUsers: number;
  totalPaidUsers: number;
  /** B 端合作机构数（福利院 / 学校 / 政府） */
  totalBusinessPartners: {
    welfareHomes: number; // 儿童福利院 / 孤儿院
    schools: number; // 寄宿 / 特教学校
    foundations: number; // 基金会 + 政府 + 高校
  };
  costCoverageRate: number; // 0-2 之间，1 表示 100%
  aidReserveCNY: number;
  perAidUserMonthlyCostCNY: number;
  /** 本月 AI 学习会话数（拍照辅导 / 兴趣课 / 打卡） */
  studySessionsThisMonth: number;
  /** 本月大学生 1v1 通话次数 */
  volunteerCallsThisMonth: number;
  updatedAt: string; // ISO
}

export interface MonthlyReportInflowRow {
  label: string;
  amountCNY: number;
}
export interface MonthlyReportOutflowRow {
  label: string;
  amountCNY: number;
}
export interface MonthlyReport {
  month: string; // "YYYY-MM"
  publishedAt: string; // ISO
  auditor: string;
  inflow: MonthlyReportInflowRow[];
  outflow: MonthlyReportOutflowRow[];
  service: {
    cumulativeAidUsers: number;
    monthlyNewAidUsers: number;
    studySessions: number;
    volunteerCalls: number;
  };
  health: {
    coverageRate: number;
    reserveCNY: number;
  };
  notes?: string;
}
