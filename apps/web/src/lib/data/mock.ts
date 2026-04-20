import type { KpiSnapshot, MonthlyReport } from "@/lib/schema";

/**
 * 内存 mock 数据：当 Supabase 凭据未配置时使用。
 * 数字按《公益运营手册》§6 KPI 表的 Y1 中段水平估算，纯演示用途。
 * v2 方向调整：KPI 维度适配「孤儿 / 留守儿童 AI 学习陪伴」场景。
 * 上线前请改为接 Supabase 实数。
 */

export const mockKpi: KpiSnapshot = {
  totalAidUsers: 1832,
  monthlyNewAidUsers: 214,
  totalPaidUsers: 706,
  totalBusinessPartners: { welfareHomes: 6, schools: 12, foundations: 5 },
  costCoverageRate: 1.18,
  aidReserveCNY: 286_400,
  perAidUserMonthlyCostCNY: 28.4,
  studySessionsThisMonth: 41_280,
  volunteerCallsThisMonth: 1_905,
  updatedAt: new Date().toISOString(),
};

export const mockReports: MonthlyReport[] = [
  {
    month: "2026-03",
    publishedAt: "2026-04-05T00:00:00.000Z",
    auditor: "立信会计师事务所（深圳分所）",
    inflow: [
      { label: "寄宿学校席位收入", amountCNY: 186_000 },
      { label: "儿童福利院试点收入", amountCNY: 92_000 },
      { label: "留守儿童父母订阅", amountCNY: 86_400 },
      { label: "企业 CSR 捐赠", amountCNY: 120_000 },
      { label: "基金会项目资助", amountCNY: 300_000 },
    ],
    outflow: [
      { label: "LLM + OCR 调用成本", amountCNY: 58_700 },
      { label: "服务器 / 存储 / 通话", amountCNY: 32_100 },
      { label: "大学生志愿者津贴", amountCNY: 96_000 },
      { label: "客服 / 运营人力", amountCNY: 48_000 },
      { label: "合规 / 备案 / 审计", amountCNY: 18_000 },
    ],
    service: {
      cumulativeAidUsers: 1832,
      monthlyNewAidUsers: 214,
      studySessions: 41_280,
      volunteerCalls: 1_905,
    },
    health: {
      coverageRate: 1.18,
      reserveCNY: 286_400,
    },
    notes:
      "本月新增 1 家县级儿童福利院试点（广西）；公益账户首次实现自给自足，无需消耗基金会资助准备金。",
  },
  {
    month: "2026-02",
    publishedAt: "2026-03-05T00:00:00.000Z",
    auditor: "立信会计师事务所（深圳分所）",
    inflow: [
      { label: "寄宿学校席位收入", amountCNY: 150_000 },
      { label: "儿童福利院试点收入", amountCNY: 75_000 },
      { label: "留守儿童父母订阅", amountCNY: 71_200 },
      { label: "企业 CSR 捐赠", amountCNY: 80_000 },
      { label: "基金会项目资助", amountCNY: 220_000 },
    ],
    outflow: [
      { label: "LLM + OCR 调用成本", amountCNY: 49_800 },
      { label: "服务器 / 存储 / 通话", amountCNY: 28_500 },
      { label: "大学生志愿者津贴", amountCNY: 84_000 },
      { label: "客服 / 运营人力", amountCNY: 42_000 },
      { label: "合规 / 备案 / 审计", amountCNY: 12_000 },
    ],
    service: {
      cumulativeAidUsers: 1618,
      monthlyNewAidUsers: 196,
      studySessions: 35_400,
      volunteerCalls: 1_602,
    },
    health: {
      coverageRate: 1.13,
      reserveCNY: 245_300,
    },
  },
  {
    month: "2026-01",
    publishedAt: "2026-02-05T00:00:00.000Z",
    auditor: "立信会计师事务所（深圳分所）",
    inflow: [
      { label: "寄宿学校席位收入", amountCNY: 120_000 },
      { label: "儿童福利院试点收入", amountCNY: 60_000 },
      { label: "留守儿童父母订阅", amountCNY: 56_400 },
      { label: "企业 CSR 捐赠", amountCNY: 60_000 },
      { label: "基金会项目资助", amountCNY: 180_000 },
    ],
    outflow: [
      { label: "LLM + OCR 调用成本", amountCNY: 42_200 },
      { label: "服务器 / 存储 / 通话", amountCNY: 25_800 },
      { label: "大学生志愿者津贴", amountCNY: 72_000 },
      { label: "客服 / 运营人力", amountCNY: 36_000 },
      { label: "合规 / 备案 / 审计", amountCNY: 12_000 },
    ],
    service: {
      cumulativeAidUsers: 1422,
      monthlyNewAidUsers: 178,
      studySessions: 28_960,
      volunteerCalls: 1_374,
    },
    health: {
      coverageRate: 1.06,
      reserveCNY: 224_900,
    },
  },
];

/** 推荐码演示数据（已并入 store.ts seed，这里保留兼容） */
export const mockReferralCodes: Record<
  string,
  { organization: string; remainingQuota: number }
> = {
  "MZ-BJ-001": { organization: "北京市民政局儿童福利处", remainingQuota: 80 },
  "GX-ZC-034": { organization: "广西来宾县儿童福利院", remainingQuota: 25 },
  "GZ-EDU-012": { organization: "贵州毕节市寄宿学校联盟", remainingQuota: 40 },
  "DEMO-CODE": { organization: "演示推荐码（评委可用）", remainingQuota: 999 },
};
