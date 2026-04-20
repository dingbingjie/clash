/**
 * 进程内可变状态仓库（Mock 模式专用）。
 * 用途：为运营后台提供可读写的数据源，避免无 Supabase 时后台全是 read-only。
 * 特性：
 *  - 模块级单例（Next dev server 内跨请求持续）
 *  - 重启即清空，仅用于演示与本地开发
 *  - 提供统一 ID 生成与时间戳
 */

import type {
  AidApplicationInput,
  BusinessInquiryInput,
  KpiSnapshot,
  MonthlyReport,
} from "@/lib/schema";
import { mockKpi, mockReports } from "./mock";

export interface AidApplicationRecord {
  id: string;
  channel: AidApplicationInput["channel"];
  payload: AidApplicationInput;
  status:
    | "auto_approved"
    | "pending_review"
    | "pending_audit"
    | "approved"
    | "rejected"
    | "revoked";
  reviewerId?: string;
  reviewNote?: string;
  submittedAt: string;
  reviewedAt?: string;
  auditCalledAt?: string;
}

export interface ReferralCodeRecord {
  code: string;
  organization: string;
  orgType:
    | "civil_affairs" // 民政局 / 妇联 / 团委
    | "welfare_home" // 儿童福利院 / 孤儿院
    | "school" // 寄宿 / 特教 / 普通学校
    | "village_committee" // 村/居委会 · 儿童主任
    | "foundation" // 基金会
    | "other";
  monthlyQuota: number;
  remainingQuota: number;
  status: "active" | "paused" | "expired";
  contactName?: string;
  contactPhone?: string;
  notes?: string;
  updatedAt: string;
  createdAt: string;
}

export interface BusinessInquiryRecord {
  id: string;
  partnerType: BusinessInquiryInput["partnerType"];
  payload: BusinessInquiryInput;
  status:
    | "new"
    | "contacted"
    | "mou_signed"
    | "closed_won"
    | "closed_lost";
  assignee?: string;
  followUpAt?: string;
  submittedAt: string;
  updatedAt: string;
}

export interface AuditLogRecord {
  id: number;
  actor: string;
  action: string;
  entity: string;
  entityId?: string;
  diff?: unknown;
  createdAt: string;
}

interface Store {
  applications: AidApplicationRecord[];
  referralCodes: Map<string, ReferralCodeRecord>;
  businessInquiries: BusinessInquiryRecord[];
  monthlyReports: MonthlyReport[];
  kpiSnapshots: KpiSnapshot[];
  auditLogs: AuditLogRecord[];
  auditSeq: number;
}

function seed(): Store {
  const now = new Date().toISOString();
  const refs = new Map<string, ReferralCodeRecord>();
  const mk = (
    code: string,
    org: string,
    orgType: ReferralCodeRecord["orgType"],
    q: number,
    remain: number
  ): ReferralCodeRecord => ({
    code,
    organization: org,
    orgType,
    monthlyQuota: q,
    remainingQuota: remain,
    status: "active",
    updatedAt: now,
    createdAt: now,
  });
  refs.set("MZ-BJ-001", mk("MZ-BJ-001", "北京市民政局儿童福利处", "civil_affairs", 100, 80));
  refs.set("GX-ZC-034", mk("GX-ZC-034", "广西来宾县儿童福利院", "welfare_home", 30, 25));
  refs.set("GZ-EDU-012", mk("GZ-EDU-012", "贵州毕节市寄宿学校联盟", "school", 40, 32));
  refs.set("YN-VIL-088", mk("YN-VIL-088", "云南昭通市大关县儿童主任站", "village_committee", 60, 58));
  refs.set("DEMO-CODE", mk("DEMO-CODE", "演示推荐码（评委可用）", "other", 999, 999));

  // 为演示效果预置若干申请与 B 端线索
  const apps: AidApplicationRecord[] = [
    seedApp("pending_review", "document", {
      channel: "document",
      childName: "小禾",
      childAgeMonths: 108,
      gradeLevel: "grade3",
      custodyStatus: "left_behind_both",
      caregiver: "grandparents",
      guardianName: "王奶奶",
      guardianPhone: "13800138001",
      guardianIdCard: "110101195503078514",
      province: "贵州省",
      city: "毕节市",
      documentType: "parents_away",
      documentUrls: ["https://example.com/demo.jpg"],
      remark: "父母均在东莞打工；爷爷奶奶代为照看，爷爷识字不多，无法辅导作业",
      acceptPrivacy: true,
      acceptTerms: true,
    }, 1),
    seedApp("pending_audit", "pledge", {
      channel: "pledge",
      childName: "小语",
      childAgeMonths: 144,
      gradeLevel: "grade6",
      custodyStatus: "fact_orphan",
      caregiver: "relative",
      guardianName: "李舅舅",
      guardianPhone: "13800138002",
      guardianIdCard: "440301198801013216",
      province: "广西壮族自治区",
      city: "来宾市",
      hardshipNarrative: "父亲因意外去世，母亲改嫁失联；孩子目前由舅舅照看，舅舅家自身有 2 个孩子、月收入 3000 元，难以兼顾。孩子成绩下滑严重，希望有 AI 辅导 + 大学生哥哥/姐姐陪伴。",
      monthlyIncomeRange: "2k_5k",
      acceptPledge: true,
      acceptAudit: true,
      acceptPrivacy: true,
      acceptTerms: true,
    }, 0.2),
    seedApp("auto_approved", "referral", {
      channel: "referral",
      childName: "小悦",
      childAgeMonths: 132,
      gradeLevel: "grade5",
      custodyStatus: "institution",
      caregiver: "institution",
      guardianName: "陈院长",
      guardianPhone: "13800138003",
      guardianIdCard: "451301197012098765",
      province: "广西壮族自治区",
      city: "来宾市",
      referralCode: "GX-ZC-034",
      acceptPrivacy: true,
      acceptTerms: true,
    }, 2),
  ];

  const inquiries: BusinessInquiryRecord[] = [
    seedInq("new", "boarding_school", {
      partnerType: "boarding_school",
      organizationName: "贵州毕节市七星关区第三寄宿制小学",
      contactName: "刘校长",
      contactRole: "校长",
      contactPhone: "13800138010",
      contactEmail: "liu@example.edu.cn",
      province: "贵州省",
      city: "毕节市",
      scaleHint: "在校 620 名学生，留守儿童占比 68%",
      message: "希望引入 AI 学习陪伴与大学生结对，缓解留守儿童的作业辅导与情感缺失问题；年度信息化采购预算约 ¥8 万。",
    }, 0.5),
    seedInq("contacted", "welfare_home", {
      partnerType: "welfare_home",
      organizationName: "广西来宾县儿童福利院",
      contactName: "张院长",
      contactRole: "院长",
      contactPhone: "13800138011",
      contactEmail: "",
      province: "广西壮族自治区",
      city: "来宾市",
      scaleHint: "在册儿童 28 名（事实孤儿 / 机构孤儿）",
      message: "民政局推荐试点。希望为院内孩子配置 AI 拍照辅导 + 大学生哥哥姐姐的远程陪伴，先免费试用 2 个月再决定。",
    }, 3),
    seedInq("mou_signed", "foundation", {
      partnerType: "foundation",
      organizationName: "中国儿童少年基金会",
      contactName: "赵项目官",
      contactRole: "项目官",
      contactPhone: "13800138012",
      contactEmail: "zhao@cctf.org.cn",
      province: "北京市",
      city: "海淀区",
      scaleHint: "春蕾计划覆盖 300 个困境女童家庭",
      message: "已签 MOU，计划 Q2 签订 ¥180 万专项资助协议，定向赞助 500 个困境儿童 1 年使用费。",
    }, 14),
  ];

  const auditSeed: AuditLogRecord[] = [
    {
      id: 1,
      actor: "system",
      action: "seed",
      entity: "store",
      diff: { message: "进程启动时注入演示数据" },
      createdAt: now,
    },
  ];

  return {
    applications: apps,
    referralCodes: refs,
    businessInquiries: inquiries,
    monthlyReports: [...mockReports],
    kpiSnapshots: [mockKpi],
    auditLogs: auditSeed,
    auditSeq: auditSeed.length,
  };
}

function seedApp(
  status: AidApplicationRecord["status"],
  channel: AidApplicationInput["channel"],
  payload: AidApplicationInput,
  daysAgo: number
): AidApplicationRecord {
  const at = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
  return {
    id: `AID-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    channel,
    payload,
    status,
    submittedAt: at,
  };
}

function seedInq(
  status: BusinessInquiryRecord["status"],
  partnerType: BusinessInquiryInput["partnerType"],
  payload: BusinessInquiryInput,
  daysAgo: number
): BusinessInquiryRecord {
  const at = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
  return {
    id: `BIZ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    partnerType,
    payload,
    status,
    submittedAt: at,
    updatedAt: at,
  };
}

// 利用全局 Symbol 防止 Next dev HMR 多次初始化
const STORE_KEY = Symbol.for("yueyu.mockStore.v1");
type GlobalWithStore = typeof globalThis & { [STORE_KEY]?: Store };
const g = globalThis as GlobalWithStore;
if (!g[STORE_KEY]) g[STORE_KEY] = seed();
export const store: Store = g[STORE_KEY]!;

export function nowIso(): string {
  return new Date().toISOString();
}

export function genId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function pushAudit(entry: Omit<AuditLogRecord, "id" | "createdAt">) {
  store.auditSeq += 1;
  store.auditLogs.unshift({
    ...entry,
    id: store.auditSeq,
    createdAt: nowIso(),
  });
  // 最多保留 500 条
  if (store.auditLogs.length > 500) store.auditLogs.length = 500;
}
