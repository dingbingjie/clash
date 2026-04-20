import { useMock } from "@/lib/env";
import {
  createPublicAnonClient,
  createServerSupabaseClient,
  createServiceRoleClient,
} from "@/lib/supabase/server";
import { mockKpi, mockReports } from "@/lib/data/mock";
import {
  store,
  pushAudit,
  nowIso,
  genId,
  type AidApplicationRecord,
  type ReferralCodeRecord,
  type BusinessInquiryRecord,
  type AuditLogRecord,
} from "@/lib/data/store";
import type {
  AidApplicationInput,
  BusinessInquiryInput,
  KpiSnapshot,
  MonthlyReport,
} from "@/lib/schema";

/* ──────────────────────────────────────────────────────────
 * KPI 实时快照
 * ────────────────────────────────────────────────────────── */
export async function getKpiSnapshot(): Promise<KpiSnapshot> {
  if (useMock) return store.kpiSnapshots[0] ?? mockKpi;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return mockKpi;
  const { data, error } = await supabase
    .from("kpi_snapshots")
    .select("*")
    .order("captured_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return mockKpi;
  return {
    totalAidUsers: data.total_aid_users,
    monthlyNewAidUsers: data.monthly_new_aid_users,
    totalPaidUsers: data.total_paid_users,
    totalBusinessPartners: {
      welfareHomes: data.partner_welfare_homes ?? 0,
      schools: data.partner_schools ?? 0,
      foundations: data.partner_foundations ?? 0,
    },
    costCoverageRate: data.cost_coverage_rate,
    aidReserveCNY: data.aid_reserve_cny,
    perAidUserMonthlyCostCNY: data.per_aid_user_monthly_cost_cny,
    studySessionsThisMonth: data.study_sessions_month ?? 0,
    volunteerCallsThisMonth: data.volunteer_calls_month ?? 0,
    updatedAt: data.captured_at,
  };
}

export async function upsertKpiSnapshot(
  kpi: KpiSnapshot,
  actor: string
): Promise<void> {
  if (useMock) {
    store.kpiSnapshots.unshift({ ...kpi, updatedAt: nowIso() });
    if (store.kpiSnapshots.length > 30) store.kpiSnapshots.length = 30;
    pushAudit({ actor, action: "upsert", entity: "kpi_snapshot", diff: kpi });
    return;
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return;
  await supabase.from("kpi_snapshots").insert({
    total_aid_users: kpi.totalAidUsers,
    monthly_new_aid_users: kpi.monthlyNewAidUsers,
    total_paid_users: kpi.totalPaidUsers,
    partner_welfare_homes: kpi.totalBusinessPartners.welfareHomes,
    partner_schools: kpi.totalBusinessPartners.schools,
    partner_foundations: kpi.totalBusinessPartners.foundations,
    cost_coverage_rate: kpi.costCoverageRate,
    aid_reserve_cny: kpi.aidReserveCNY,
    per_aid_user_monthly_cost_cny: kpi.perAidUserMonthlyCostCNY,
    study_sessions_month: kpi.studySessionsThisMonth,
    volunteer_calls_month: kpi.volunteerCallsThisMonth,
    captured_at: nowIso(),
  });
}

/* ──────────────────────────────────────────────────────────
 * 月报
 * ────────────────────────────────────────────────────────── */
export async function listMonthlyReports(): Promise<MonthlyReport[]> {
  if (useMock) return [...store.monthlyReports].sort((a, b) => (a.month > b.month ? -1 : 1));
  const supabase = createPublicAnonClient();
  if (!supabase) return mockReports;
  const { data, error } = await supabase
    .from("monthly_reports")
    .select("payload")
    .order("month", { ascending: false });
  if (error || !data) return mockReports;
  return data.map((r) => r.payload as MonthlyReport);
}

export async function getMonthlyReport(month: string): Promise<MonthlyReport | null> {
  const reports = await listMonthlyReports();
  return reports.find((r) => r.month === month) ?? null;
}

export async function upsertMonthlyReport(
  report: MonthlyReport,
  actor: string
): Promise<MonthlyReport> {
  if (useMock) {
    const idx = store.monthlyReports.findIndex((r) => r.month === report.month);
    const record = { ...report, publishedAt: nowIso() };
    if (idx >= 0) store.monthlyReports[idx] = record;
    else store.monthlyReports.push(record);
    pushAudit({ actor, action: idx >= 0 ? "update" : "create", entity: "monthly_report", entityId: report.month });
    return record;
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return report;
  await supabase.from("monthly_reports").upsert({
    month: report.month,
    payload: report,
    audited_by: report.auditor,
    published_at: nowIso(),
  });
  return report;
}

export async function deleteMonthlyReport(month: string, actor: string): Promise<void> {
  if (useMock) {
    const idx = store.monthlyReports.findIndex((r) => r.month === month);
    if (idx >= 0) {
      store.monthlyReports.splice(idx, 1);
      pushAudit({ actor, action: "delete", entity: "monthly_report", entityId: month });
    }
    return;
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return;
  await supabase.from("monthly_reports").delete().eq("month", month);
}

/* ──────────────────────────────────────────────────────────
 * 推荐码
 * ────────────────────────────────────────────────────────── */
export interface ReferralCheckResult {
  ok: boolean;
  organization?: string;
  remainingQuota?: number;
  reason?: string;
}

export async function validateReferralCode(code: string): Promise<ReferralCheckResult> {
  const normalized = code.trim().toUpperCase();
  if (useMock) {
    const hit = store.referralCodes.get(normalized);
    if (!hit) return { ok: false, reason: "推荐码不存在或已停用" };
    if (hit.status !== "active") return { ok: false, reason: "推荐码已停用" };
    if (hit.remainingQuota <= 0) return { ok: false, reason: "本机构本月配额已用完，请下月再试" };
    return { ok: true, organization: hit.organization, remainingQuota: hit.remainingQuota };
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return { ok: false, reason: "服务端未配置 Supabase 凭据" };
  const { data, error } = await supabase
    .from("referral_codes")
    .select("organization, remaining_quota, status")
    .eq("code", normalized)
    .maybeSingle();
  if (error || !data) return { ok: false, reason: "推荐码不存在或已停用" };
  if (data.status !== "active") return { ok: false, reason: "推荐码已停用" };
  if ((data.remaining_quota ?? 0) <= 0)
    return { ok: false, reason: "本机构本月配额已用完，请下月再试" };
  return { ok: true, organization: data.organization, remainingQuota: data.remaining_quota };
}

export async function listReferralCodes(): Promise<ReferralCodeRecord[]> {
  if (useMock) {
    return Array.from(store.referralCodes.values()).sort((a, b) =>
      a.createdAt > b.createdAt ? -1 : 1
    );
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("referral_codes")
    .select("*")
    .order("created_at", { ascending: false });
  return (data ?? []).map(mapReferralRow);
}

export async function createReferralCode(
  input: Omit<ReferralCodeRecord, "createdAt" | "updatedAt">,
  actor: string
): Promise<ReferralCodeRecord> {
  const normalized = input.code.trim().toUpperCase();
  if (useMock) {
    if (store.referralCodes.has(normalized)) throw new Error("推荐码已存在");
    const rec: ReferralCodeRecord = {
      ...input,
      code: normalized,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    store.referralCodes.set(normalized, rec);
    pushAudit({ actor, action: "create", entity: "referral_code", entityId: normalized, diff: rec });
    return rec;
  }
  const supabase = createServiceRoleClient();
  if (!supabase) throw new Error("未配置 Supabase 凭据");
  const { data, error } = await supabase
    .from("referral_codes")
    .insert({
      code: normalized,
      organization: input.organization,
      org_type: input.orgType,
      monthly_quota: input.monthlyQuota,
      remaining_quota: input.remainingQuota,
      status: input.status,
      contact_name: input.contactName,
      contact_phone: input.contactPhone,
      notes: input.notes,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "创建失败");
  return mapReferralRow(data);
}

export async function updateReferralCode(
  code: string,
  patch: Partial<Omit<ReferralCodeRecord, "code" | "createdAt">>,
  actor: string
): Promise<ReferralCodeRecord> {
  const normalized = code.trim().toUpperCase();
  if (useMock) {
    const rec = store.referralCodes.get(normalized);
    if (!rec) throw new Error("推荐码不存在");
    const updated: ReferralCodeRecord = {
      ...rec,
      ...patch,
      code: rec.code,
      createdAt: rec.createdAt,
      updatedAt: nowIso(),
    };
    store.referralCodes.set(normalized, updated);
    pushAudit({
      actor,
      action: "update",
      entity: "referral_code",
      entityId: normalized,
      diff: patch,
    });
    return updated;
  }
  const supabase = createServiceRoleClient();
  if (!supabase) throw new Error("未配置 Supabase 凭据");
  const { data, error } = await supabase
    .from("referral_codes")
    .update({
      organization: patch.organization,
      org_type: patch.orgType,
      monthly_quota: patch.monthlyQuota,
      remaining_quota: patch.remainingQuota,
      status: patch.status,
      contact_name: patch.contactName,
      contact_phone: patch.contactPhone,
      notes: patch.notes,
    })
    .eq("code", normalized)
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message ?? "更新失败");
  return mapReferralRow(data);
}

export async function deleteReferralCode(code: string, actor: string): Promise<void> {
  const normalized = code.trim().toUpperCase();
  if (useMock) {
    store.referralCodes.delete(normalized);
    pushAudit({ actor, action: "delete", entity: "referral_code", entityId: normalized });
    return;
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return;
  await supabase.from("referral_codes").delete().eq("code", normalized);
}

export async function resetReferralQuotas(actor: string): Promise<number> {
  if (useMock) {
    let count = 0;
    for (const r of store.referralCodes.values()) {
      if (r.status === "active") {
        r.remainingQuota = r.monthlyQuota;
        r.updatedAt = nowIso();
        count += 1;
      }
    }
    pushAudit({ actor, action: "reset_quota", entity: "referral_code", diff: { affected: count } });
    return count;
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return 0;
  await supabase.rpc("reset_referral_quota_monthly");
  return -1;
}

/* ──────────────────────────────────────────────────────────
 * 公益申请
 * ────────────────────────────────────────────────────────── */
export interface ApplicationSubmitResult {
  applicationId: string;
  channel: AidApplicationInput["channel"];
  status: "auto_approved" | "pending_review" | "pending_audit";
  message: string;
}

export async function submitAidApplication(
  input: AidApplicationInput
): Promise<ApplicationSubmitResult> {
  const channelStatus: Record<
    AidApplicationInput["channel"],
    ApplicationSubmitResult["status"]
  > = {
    referral: "auto_approved",
    document: "pending_review",
    pledge: "pending_audit",
  };
  const status = channelStatus[input.channel];
  const message =
    status === "auto_approved"
      ? "已即时通过认定，您将在 1 分钟内收到短信，可立即使用全部功能。"
      : status === "pending_review"
      ? "已收到证件资料，AI 初审 + 人工抽核将在 1–3 个工作日完成，结果会以短信通知。"
      : "已生成公益身份，您可立即使用全部功能；为公平起见，您将进入 5%–10% 抽核池。";

  if (useMock) {
    const id = genId("AID");
    const rec: AidApplicationRecord = {
      id,
      channel: input.channel,
      payload: input,
      status,
      submittedAt: nowIso(),
    };
    store.applications.unshift(rec);
    pushAudit({ actor: "public", action: "submit", entity: "aid_application", entityId: id });
    if (input.channel === "referral") {
      const r = store.referralCodes.get(input.referralCode);
      if (r && r.remainingQuota > 0) {
        r.remainingQuota -= 1;
        r.updatedAt = nowIso();
      }
    }
    return { applicationId: id, channel: input.channel, status, message };
  }

  const supabase = createServiceRoleClient();
  if (!supabase) {
    return { applicationId: genId("AID"), channel: input.channel, status, message };
  }
  const { data, error } = await supabase
    .from("aid_applications")
    .insert({ channel: input.channel, payload: input, status, submitted_at: nowIso() })
    .select("id")
    .single();
  if (error || !data) throw new Error(`提交失败：${error?.message ?? "未知错误"}`);
  if (input.channel === "referral") {
    await supabase.rpc("decrement_referral_quota", { p_code: input.referralCode });
  }
  return { applicationId: data.id as string, channel: input.channel, status, message };
}

export interface ListApplicationsOptions {
  channel?: AidApplicationInput["channel"];
  status?: AidApplicationRecord["status"];
  search?: string;
  limit?: number;
  offset?: number;
}

export async function listApplications(
  opts: ListApplicationsOptions = {}
): Promise<{ rows: AidApplicationRecord[]; total: number }> {
  if (useMock) {
    let rows = [...store.applications];
    if (opts.channel) rows = rows.filter((r) => r.channel === opts.channel);
    if (opts.status) rows = rows.filter((r) => r.status === opts.status);
    if (opts.search) {
      const q = opts.search.toLowerCase();
      rows = rows.filter((r) => {
        const p = r.payload;
        return (
          r.id.toLowerCase().includes(q) ||
          p.childName.toLowerCase().includes(q) ||
          p.guardianName.toLowerCase().includes(q) ||
          p.guardianPhone.includes(q) ||
          p.province.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q)
        );
      });
    }
    const total = rows.length;
    const offset = opts.offset ?? 0;
    const limit = opts.limit ?? 20;
    return { rows: rows.slice(offset, offset + limit), total };
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return { rows: [], total: 0 };
  let query = supabase.from("aid_applications").select("*", { count: "exact" });
  if (opts.channel) query = query.eq("channel", opts.channel);
  if (opts.status) query = query.eq("status", opts.status);
  const { data, count } = await query
    .order("submitted_at", { ascending: false })
    .range(opts.offset ?? 0, (opts.offset ?? 0) + (opts.limit ?? 20) - 1);
  return {
    rows: (data ?? []).map(mapApplicationRow),
    total: count ?? 0,
  };
}

export async function getApplication(id: string): Promise<AidApplicationRecord | null> {
  if (useMock) return store.applications.find((a) => a.id === id) ?? null;
  const supabase = createServiceRoleClient();
  if (!supabase) return null;
  const { data } = await supabase.from("aid_applications").select("*").eq("id", id).maybeSingle();
  return data ? mapApplicationRow(data) : null;
}

export async function updateApplicationStatus(
  id: string,
  next: {
    status: AidApplicationRecord["status"];
    reviewNote?: string;
    reviewerId: string;
    markAuditCalled?: boolean;
  },
  actor: string
): Promise<AidApplicationRecord | null> {
  if (useMock) {
    const rec = store.applications.find((a) => a.id === id);
    if (!rec) return null;
    const prev = rec.status;
    rec.status = next.status;
    rec.reviewerId = next.reviewerId;
    rec.reviewNote = next.reviewNote ?? rec.reviewNote;
    rec.reviewedAt = nowIso();
    if (next.markAuditCalled) rec.auditCalledAt = nowIso();
    pushAudit({
      actor,
      action: "update_status",
      entity: "aid_application",
      entityId: id,
      diff: { from: prev, to: next.status, note: next.reviewNote },
    });
    return rec;
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("aid_applications")
    .update({
      status: next.status,
      reviewer_id: next.reviewerId,
      review_note: next.reviewNote,
      reviewed_at: nowIso(),
      audit_called_at: next.markAuditCalled ? nowIso() : undefined,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) return null;
  return mapApplicationRow(data);
}

/* ──────────────────────────────────────────────────────────
 * B 端咨询 / CRM
 * ────────────────────────────────────────────────────────── */
export async function submitBusinessInquiry(
  input: BusinessInquiryInput
): Promise<{ inquiryId: string }> {
  if (useMock) {
    const id = genId("BIZ");
    const rec: BusinessInquiryRecord = {
      id,
      partnerType: input.partnerType,
      payload: input,
      status: "new",
      submittedAt: nowIso(),
      updatedAt: nowIso(),
    };
    store.businessInquiries.unshift(rec);
    pushAudit({ actor: "public", action: "submit", entity: "business_inquiry", entityId: id });
    return { inquiryId: id };
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return { inquiryId: genId("BIZ") };
  const { data, error } = await supabase
    .from("business_inquiries")
    .insert({
      partner_type: input.partnerType,
      payload: input,
      status: "new",
      submitted_at: nowIso(),
    })
    .select("id")
    .single();
  if (error || !data) throw new Error(`提交失败：${error?.message ?? "未知错误"}`);
  return { inquiryId: data.id as string };
}

export async function listBusinessInquiries(filters: {
  status?: BusinessInquiryRecord["status"];
  partnerType?: BusinessInquiryInput["partnerType"];
  search?: string;
} = {}): Promise<BusinessInquiryRecord[]> {
  if (useMock) {
    let rows = [...store.businessInquiries];
    if (filters.status) rows = rows.filter((r) => r.status === filters.status);
    if (filters.partnerType) rows = rows.filter((r) => r.partnerType === filters.partnerType);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      rows = rows.filter((r) => {
        const p = r.payload;
        return (
          r.id.toLowerCase().includes(q) ||
          p.organizationName.toLowerCase().includes(q) ||
          p.contactName.toLowerCase().includes(q) ||
          p.contactPhone.includes(q) ||
          p.city.toLowerCase().includes(q)
        );
      });
    }
    return rows.sort((a, b) => (a.submittedAt > b.submittedAt ? -1 : 1));
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return [];
  let query = supabase.from("business_inquiries").select("*");
  if (filters.status) query = query.eq("status", filters.status);
  if (filters.partnerType) query = query.eq("partner_type", filters.partnerType);
  const { data } = await query.order("submitted_at", { ascending: false });
  return (data ?? []).map(mapBusinessRow);
}

export async function updateBusinessInquiry(
  id: string,
  patch: {
    status?: BusinessInquiryRecord["status"];
    assignee?: string;
    followUpAt?: string;
  },
  actor: string
): Promise<BusinessInquiryRecord | null> {
  if (useMock) {
    const rec = store.businessInquiries.find((r) => r.id === id);
    if (!rec) return null;
    const prev = rec.status;
    if (patch.status) rec.status = patch.status;
    if (patch.assignee !== undefined) rec.assignee = patch.assignee;
    if (patch.followUpAt !== undefined) rec.followUpAt = patch.followUpAt;
    rec.updatedAt = nowIso();
    pushAudit({
      actor,
      action: "update",
      entity: "business_inquiry",
      entityId: id,
      diff: { from: prev, to: rec.status, patch },
    });
    return rec;
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("business_inquiries")
    .update({
      status: patch.status,
      assignee: patch.assignee,
      follow_up_at: patch.followUpAt,
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error || !data) return null;
  return mapBusinessRow(data);
}

/* ──────────────────────────────────────────────────────────
 * 审计日志
 * ────────────────────────────────────────────────────────── */
/** 追加一条审计记录（mock 走内存，真实模式写 Supabase） */
export async function appendAuditLog(
  entry: Omit<AuditLogRecord, "id" | "createdAt">
): Promise<void> {
  if (useMock) {
    pushAudit(entry);
    return;
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return;
  await supabase.from("audit_logs").insert({
    actor: entry.actor,
    action: entry.action,
    entity: entry.entity,
    entity_id: entry.entityId,
    diff: entry.diff ?? null,
  });
}

export async function listAuditLogs(filters: {
  entity?: string;
  actor?: string;
  limit?: number;
} = {}): Promise<AuditLogRecord[]> {
  if (useMock) {
    let rows = [...store.auditLogs];
    if (filters.entity) rows = rows.filter((r) => r.entity === filters.entity);
    if (filters.actor) rows = rows.filter((r) => r.actor === filters.actor);
    return rows.slice(0, filters.limit ?? 200);
  }
  const supabase = createServiceRoleClient();
  if (!supabase) return [];
  let query = supabase.from("audit_logs").select("*");
  if (filters.entity) query = query.eq("entity", filters.entity);
  if (filters.actor) query = query.eq("actor", filters.actor);
  const { data } = await query.order("created_at", { ascending: false }).limit(filters.limit ?? 200);
  return (data ?? []).map(mapAuditRow);
}

/* ──────────────────────────────────────────────────────────
 * Supabase 行映射
 * ────────────────────────────────────────────────────────── */
function mapReferralRow(r: Record<string, unknown>): ReferralCodeRecord {
  return {
    code: r.code as string,
    organization: r.organization as string,
    orgType: r.org_type as ReferralCodeRecord["orgType"],
    monthlyQuota: Number(r.monthly_quota ?? 0),
    remainingQuota: Number(r.remaining_quota ?? 0),
    status: r.status as ReferralCodeRecord["status"],
    contactName: r.contact_name as string | undefined,
    contactPhone: r.contact_phone as string | undefined,
    notes: r.notes as string | undefined,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  };
}

function mapApplicationRow(r: Record<string, unknown>): AidApplicationRecord {
  return {
    id: r.id as string,
    channel: r.channel as AidApplicationInput["channel"],
    payload: r.payload as AidApplicationInput,
    status: r.status as AidApplicationRecord["status"],
    reviewerId: r.reviewer_id as string | undefined,
    reviewNote: r.review_note as string | undefined,
    submittedAt: r.submitted_at as string,
    reviewedAt: r.reviewed_at as string | undefined,
    auditCalledAt: r.audit_called_at as string | undefined,
  };
}

function mapBusinessRow(r: Record<string, unknown>): BusinessInquiryRecord {
  return {
    id: r.id as string,
    partnerType: r.partner_type as BusinessInquiryInput["partnerType"],
    payload: r.payload as BusinessInquiryInput,
    status: r.status as BusinessInquiryRecord["status"],
    assignee: r.assignee as string | undefined,
    followUpAt: r.follow_up_at as string | undefined,
    submittedAt: r.submitted_at as string,
    updatedAt: (r.created_at as string) ?? (r.submitted_at as string),
  };
}

function mapAuditRow(r: Record<string, unknown>): AuditLogRecord {
  return {
    id: Number(r.id),
    actor: r.actor as string,
    action: r.action as string,
    entity: r.entity as string,
    entityId: r.entity_id as string | undefined,
    diff: r.diff,
    createdAt: r.created_at as string,
  };
}
