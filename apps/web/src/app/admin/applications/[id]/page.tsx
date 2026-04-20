import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminSection } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import {
  applicationStatusMeta,
  Badge,
  channelMeta,
} from "@/components/admin/StatusBadge";
import { getApplication } from "@/lib/data/repository";
import { canWrite } from "@/lib/admin/roles";
import { ReviewPanel } from "./ReviewPanel";

export const dynamic = "force-dynamic";

export default async function ApplicationDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdminSection("applications");
  const { id } = await props.params;
  const app = await getApplication(id);
  if (!app) notFound();

  const ch = channelMeta[app.channel];
  const st = applicationStatusMeta[app.status];
  const readOnly = !canWrite(session.role, "applications");

  return (
    <>
      <PageHeader
        title={app.payload.childName}
        crumbs={[
          { href: "/admin/applications", label: "公益申请" },
          { label: app.id },
        ]}
        desc={`申请编号 ${app.id}`}
        actions={
          <Link
            href="/admin/applications"
            className="rounded-md border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-700 hover:bg-ink-50"
          >
            ← 返回列表
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge label={ch.label} tone={ch.tone} />
        <Badge label={st.label} tone={st.tone} />
        <span className="text-xs text-ink-400">
          提交于 {new Date(app.submittedAt).toLocaleString("zh-CN", { hour12: false })}
        </span>
        {app.reviewedAt && (
          <span className="text-xs text-ink-400">
            · 审核于 {new Date(app.reviewedAt).toLocaleString("zh-CN", { hour12: false })}
            {app.reviewerId && <> · 审核人 {app.reviewerId}</>}
          </span>
        )}
      </div>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="surface-card p-6 sm:p-8">
          <h2 className="text-base font-semibold text-ink-900">申请详情</h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-2">
            <Pair k="孩子姓名" v={app.payload.childName} />
            <Pair k="月龄 / 等效年龄" v={`${app.payload.childAgeMonths} 月 · ≈ ${Math.round(app.payload.childAgeMonths / 12)} 岁`} />
            <Pair k="在读学段" v={gradeLabel(app.payload.gradeLevel)} />
            <Pair k="监护状况" v={custodyLabel(app.payload.custodyStatus)} />
            <Pair k="主要照料人" v={caregiverLabel(app.payload.caregiver)} />
            <Pair k="监护人 / 登记人" v={app.payload.guardianName} />
            <Pair k="监护人手机号" v={app.payload.guardianPhone} />
            <Pair
              k="身份证号（脱敏）"
              v={maskIdCard(app.payload.guardianIdCard)}
              hint="完整身份证号服务端加密存储，仅审批员可按需解密"
            />
            <Pair k="地域" v={`${app.payload.province} ${app.payload.city}`} />
          </dl>

          {app.channel === "referral" && "referralCode" in app.payload && (
            <div className="mt-6 rounded-lg border border-brand-100 bg-brand-50/60 p-4 text-sm">
              <p className="text-xs font-semibold text-brand-700">推荐码</p>
              <p className="mt-1 font-mono text-ink-900">{app.payload.referralCode}</p>
            </div>
          )}

          {app.channel === "document" && "documentType" in app.payload && (
            <div className="mt-6">
              <p className="text-xs font-semibold text-warm-600">证件资料（通道②）</p>
              <p className="mt-1 text-sm text-ink-800">
                证件类型：{docLabel(app.payload.documentType)}
              </p>
              {app.payload.remark && (
                <p className="mt-2 rounded-lg border border-ink-100 bg-ink-50/60 p-3 text-sm leading-relaxed text-ink-700">
                  <span className="text-xs font-medium text-ink-500">补充说明</span>
                  <br />
                  {app.payload.remark}
                </p>
              )}
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {app.payload.documentUrls.map((url, i) => (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs text-ink-700 hover:border-brand-300"
                  >
                    <span className="truncate">证件 #{i + 1}</span>
                    <span className="text-brand-700">查看 →</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {app.channel === "pledge" && "hardshipNarrative" in app.payload && (
            <div className="mt-6">
              <p className="text-xs font-semibold text-emerald-700">困境承诺（通道③）</p>
              <p className="mt-1 text-sm text-ink-800">
                月收入区间：{incomeLabel(app.payload.monthlyIncomeRange)}
              </p>
              <p className="mt-3 whitespace-pre-line rounded-lg border border-emerald-100 bg-emerald-50/40 p-4 text-sm leading-relaxed text-ink-800">
                {app.payload.hardshipNarrative}
              </p>
              <p className="mt-3 text-xs text-ink-400">
                电子签署：已承诺 · 已同意抽核 · 已同意协议
              </p>
            </div>
          )}
        </div>

        <ReviewPanel applicationId={app.id} currentStatus={app.status} readOnly={readOnly} previousNote={app.reviewNote} />
      </section>
    </>
  );
}

function Pair({
  k,
  v,
  hint,
}: {
  k: string;
  v: string;
  hint?: string;
}) {
  return (
    <div>
      <dt className="text-xs text-ink-500">{k}</dt>
      <dd className="mt-0.5 text-sm text-ink-900">{v}</dd>
      {hint && <p className="mt-0.5 text-[11px] text-ink-400">{hint}</p>}
    </div>
  );
}

function maskIdCard(id: string) {
  if (!id || id.length < 10) return id;
  return `${id.slice(0, 3)}***********${id.slice(-4)}`;
}

function gradeLabel(l: string) {
  return (
    {
      preschool: "学前 / 幼儿园",
      grade1: "小学 1 年级",
      grade2: "小学 2 年级",
      grade3: "小学 3 年级",
      grade4: "小学 4 年级",
      grade5: "小学 5 年级",
      grade6: "小学 6 年级",
      junior1: "初中 1 年级",
      junior2: "初中 2 年级",
      junior3: "初中 3 年级",
      other: "其他 / 休学中",
    } as Record<string, string>
  )[l] ?? l;
}

function custodyLabel(l: string) {
  return (
    {
      left_behind_both: "留守儿童 · 父母双方外出",
      left_behind_one: "留守儿童 · 单方外出",
      fact_orphan: "事实无人抚养",
      institution: "机构孤儿（福利院在册）",
      low_income: "低保 / 建档立卡",
      disability_family: "残疾家庭",
      major_illness: "大病家庭",
      other: "其他隐性困境",
    } as Record<string, string>
  )[l] ?? l;
}

function caregiverLabel(l: string) {
  return (
    {
      grandparents: "祖辈",
      relative: "其他亲属",
      parent_single: "单亲",
      institution: "福利院 / 寄宿学校",
      self: "自我照管",
      other: "其他",
    } as Record<string, string>
  )[l] ?? l;
}

function docLabel(t: string) {
  return (
    {
      fact_orphan_cert: "事实无人抚养儿童认定书",
      institution_proof: "儿童福利机构在册证明",
      dibao: "低保证",
      tekun: "特困人员救助供养证",
      poverty_record: "建档立卡 / 边缘户证明",
      parents_away: "父母外出务工证明",
      disability: "残疾人证（家庭）",
      major_illness: "大病诊断书 + 医保结算单",
      other: "其他（附说明）",
    } as Record<string, string>
  )[t] ?? t;
}

function incomeLabel(t: string) {
  return (
    {
      below_2k: "≤ ¥2,000 / 月",
      "2k_5k": "¥2,000 – 5,000 / 月",
      "5k_8k": "¥5,000 – 8,000 / 月",
      "8k_above": "≥ ¥8,000 / 月",
    } as Record<string, string>
  )[t] ?? t;
}
