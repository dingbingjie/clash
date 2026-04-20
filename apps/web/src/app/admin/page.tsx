import Link from "next/link";
import { requireAdminSession } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import {
  applicationStatusMeta,
  Badge,
  channelMeta,
  inquiryStatusMeta,
} from "@/components/admin/StatusBadge";
import {
  getKpiSnapshot,
  listApplications,
  listBusinessInquiries,
  listReferralCodes,
} from "@/lib/data/repository";
import { formatCNY, formatNumber, formatPercent } from "@/lib/format";
import { roleLabel } from "@/lib/admin/roles";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireAdminSession();

  const [kpi, pending, recentApps, inquiries, codes] = await Promise.all([
    getKpiSnapshot(),
    listApplications({ status: "pending_review", limit: 100 }),
    listApplications({ limit: 5 }),
    listBusinessInquiries(),
    listReferralCodes(),
  ]);

  const pendingAudit = (await listApplications({ status: "pending_audit", limit: 100 })).total;
  const pendingReview = pending.total;
  const newInquiries = inquiries.filter((i) => i.status === "new").length;
  const activeCodes = codes.filter((c) => c.status === "active").length;

  return (
    <>
      <PageHeader
        title={`欢迎回来，${session.username}`}
        desc={`当前角色：${roleLabel[session.role]}。今日运营核心指标一览。`}
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiTile
          label="待 AI 初审"
          value={formatNumber(pendingReview)}
          hint="通道② 证件自助"
          href="/admin/applications?status=pending_review"
          tone="warm"
        />
        <KpiTile
          label="待抽核"
          value={formatNumber(pendingAudit)}
          hint="通道③ 困境承诺"
          href="/admin/applications?status=pending_audit"
          tone="brand"
        />
        <KpiTile
          label="新 B 端线索"
          value={formatNumber(newInquiries)}
          hint="点击进入 CRM"
          href="/admin/business?status=new"
          tone="emerald"
        />
        <KpiTile
          label="活跃推荐码"
          value={formatNumber(activeCodes)}
          hint="可即时认定"
          href="/admin/referral-codes"
          tone="violet"
        />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="surface-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-900">最近 5 条公益申请</h2>
            <Link href="/admin/applications" className="text-xs text-brand-700 hover:underline">
              查看全部 →
            </Link>
          </div>
          {recentApps.rows.length === 0 ? (
            <p className="mt-6 text-sm text-ink-400">暂无申请</p>
          ) : (
            <ul className="mt-4 divide-y divide-ink-100">
              {recentApps.rows.map((r) => {
                const ch = channelMeta[r.channel];
                const st = applicationStatusMeta[r.status];
                return (
                  <li key={r.id} className="flex items-center justify-between py-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <code className="truncate font-mono text-xs text-ink-500">{r.id}</code>
                        <Badge label={ch.label} tone={ch.tone} />
                        <Badge label={st.label} tone={st.tone} />
                      </div>
                      <p className="mt-1 truncate text-sm text-ink-700">
                        {r.payload.childName}（{r.payload.province}
                        {r.payload.city}） · 监护人 {r.payload.guardianName}
                      </p>
                    </div>
                    <Link
                      href={`/admin/applications/${r.id}`}
                      className="ml-3 text-xs text-brand-700 hover:underline"
                    >
                      处理 →
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="surface-card p-6">
          <h2 className="text-base font-semibold text-ink-900">KPI 实时快照</h2>
          <p className="mt-1 text-xs text-ink-400">
            更新于 {new Date(kpi.updatedAt).toLocaleString("zh-CN", { hour12: false })}
          </p>
          <dl className="mt-5 space-y-3">
            <Row k="累计公益儿童" v={formatNumber(kpi.totalAidUsers)} />
            <Row k="本月新增公益儿童" v={formatNumber(kpi.monthlyNewAidUsers)} />
            <Row k="付费家庭 / 机构" v={formatNumber(kpi.totalPaidUsers)} />
            <Row
              k="机构 / 基金会合作"
              v={formatNumber(
                kpi.totalBusinessPartners.welfareHomes +
                  kpi.totalBusinessPartners.schools +
                  kpi.totalBusinessPartners.foundations
              )}
            />
            <Row k="公益儿童单人月成本" v={formatCNY(kpi.perAidUserMonthlyCostCNY)} />
            <Row
              k="收入覆盖成本率"
              v={formatPercent(kpi.costCoverageRate)}
              tone={kpi.costCoverageRate >= 1 ? "emerald" : "amber"}
            />
            <Row k="公益准备金" v={formatCNY(kpi.aidReserveCNY)} />
          </dl>
          <Link
            href="/admin/finance"
            className="mt-6 inline-flex rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            更新 KPI 快照 / 月报
          </Link>
        </div>
      </section>

      <section className="mt-8 surface-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink-900">B 端 CRM 漏斗</h2>
          <Link href="/admin/business" className="text-xs text-brand-700 hover:underline">
            进入 CRM →
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(["new", "contacted", "mou_signed", "closed_won", "closed_lost"] as const).map((s) => {
            const n = inquiries.filter((i) => i.status === s).length;
            const meta = inquiryStatusMeta[s];
            return (
              <div key={s} className="rounded-xl border border-ink-100 bg-ink-50/50 p-4">
                <Badge label={meta.label} tone={meta.tone} />
                <p className="mt-2 text-2xl font-semibold text-ink-900">{n}</p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

function KpiTile({
  label,
  value,
  hint,
  href,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  href: string;
  tone: "brand" | "warm" | "emerald" | "violet";
}) {
  const toneBar: Record<typeof tone, string> = {
    brand: "bg-brand-500",
    warm: "bg-warm-500",
    emerald: "bg-emerald-500",
    violet: "bg-violet-500",
  };
  return (
    <Link
      href={href}
      className="group surface-card flex flex-col p-5 transition-transform hover:-translate-y-0.5"
    >
      <span className={`h-1 w-8 rounded-full ${toneBar[tone]}`} />
      <p className="mt-3 text-sm text-ink-500">{label}</p>
      <p className="mt-1 text-3xl font-semibold text-ink-900">{value}</p>
      <p className="mt-1 text-xs text-ink-400 group-hover:text-brand-700">{hint} →</p>
    </Link>
  );
}

function Row({
  k,
  v,
  tone = "default",
}: {
  k: string;
  v: string;
  tone?: "default" | "emerald" | "amber";
}) {
  const tones: Record<typeof tone, string> = {
    default: "text-ink-900",
    emerald: "text-emerald-700",
    amber: "text-amber-600",
  };
  return (
    <div className="flex items-center justify-between">
      <dt className="text-sm text-ink-500">{k}</dt>
      <dd className={`text-sm font-semibold ${tones[tone]}`}>{v}</dd>
    </div>
  );
}
