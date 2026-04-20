import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getMonthlyReport,
  listMonthlyReports,
} from "@/lib/data/repository";
import {
  formatCNY,
  formatMonth,
  formatNumber,
  formatPercent,
} from "@/lib/format";

interface Params {
  month: string;
}

export async function generateStaticParams() {
  const reports = await listMonthlyReports();
  return reports.map((r) => ({ month: r.month }));
}

export async function generateMetadata(props: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { month } = await props.params;
  return {
    title: `${formatMonth(month)} · 公益月报`,
    description: `「悦语」${formatMonth(month)} 公益账户收支表与公益服务量披露`,
  };
}

export const revalidate = 3600;

export default async function MonthlyReportPage(props: {
  params: Promise<Params>;
}) {
  const { month } = await props.params;
  const report = await getMonthlyReport(month);
  if (!report) notFound();

  const inflowSum = report.inflow.reduce((s, i) => s + i.amountCNY, 0);
  const outflowSum = report.outflow.reduce((s, i) => s + i.amountCNY, 0);
  const net = inflowSum - outflowSum;

  return (
    <article className="container-page py-12 sm:py-16">
      <Link
        href="/transparency"
        className="text-sm text-ink-500 hover:text-brand-700"
      >
        ← 返回月报列表
      </Link>

      <header className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-700">悦语公益月报</p>
          <h1 className="heading-lg mt-1 text-ink-900">
            {formatMonth(report.month)}
          </h1>
        </div>
        <p className="text-xs text-ink-500">
          发布于 {new Date(report.publishedAt).toLocaleDateString("zh-CN")} · 审计：
          {report.auditor}
        </p>
      </header>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card title="🟢 流入" total={inflowSum} totalTone="text-emerald-700">
          <Table rows={report.inflow} />
        </Card>
        <Card title="🔴 流出（公益用户成本分摊）" total={outflowSum} totalTone="text-rose-600">
          <Table rows={report.outflow} />
        </Card>
      </section>

      <section className="mt-6 surface-card p-6 sm:p-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat
            label="净结余"
            value={formatCNY(net)}
            tone={net >= 0 ? "emerald" : "rose"}
          />
          <Stat
            label="收入覆盖成本率"
            value={formatPercent(report.health.coverageRate)}
            tone={report.health.coverageRate >= 1 ? "emerald" : "amber"}
          />
          <Stat
            label="公益准备金余额"
            value={formatCNY(report.health.reserveCNY)}
            tone="brand"
          />
          <Stat
            label="本月新增公益用户"
            value={formatNumber(report.service.monthlyNewAidUsers)}
            tone="warm"
          />
        </div>
      </section>

      <section className="mt-6 surface-card p-6 sm:p-8">
        <h2 className="text-base font-semibold text-ink-900">💛 公益服务量</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat
            label="累计公益儿童"
            value={formatNumber(report.service.cumulativeAidUsers)}
          />
          <Stat
            label="本月新增"
            value={formatNumber(report.service.monthlyNewAidUsers)}
          />
          <Stat
            label="本月 AI 学习会话"
            value={formatNumber(report.service.studySessions)}
          />
          <Stat
            label="大学生通话次数"
            value={formatNumber(report.service.volunteerCalls)}
          />
        </div>
      </section>

      {report.notes && (
        <section className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/50 p-6 text-sm leading-relaxed text-ink-700">
          <p className="text-xs font-semibold text-brand-700">本月备注</p>
          <p className="mt-2">{report.notes}</p>
        </section>
      )}
    </article>
  );
}

function Card({
  title,
  total,
  totalTone,
  children,
}: {
  title: string;
  total: number;
  totalTone: string;
  children: React.ReactNode;
}) {
  return (
    <div className="surface-card p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-ink-100 pb-3">
        <h3 className="text-base font-semibold text-ink-900">{title}</h3>
        <span className={`text-base font-bold ${totalTone}`}>
          {formatCNY(total)}
        </span>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Table({
  rows,
}: {
  rows: { label: string; amountCNY: number }[];
}) {
  return (
    <ul className="divide-y divide-ink-100">
      {rows.map((r) => (
        <li
          key={r.label}
          className="flex items-center justify-between py-2.5 text-sm"
        >
          <span className="text-ink-700">{r.label}</span>
          <span className="font-mono text-ink-900">{formatCNY(r.amountCNY)}</span>
        </li>
      ))}
    </ul>
  );
}

function Stat({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "brand" | "emerald" | "rose" | "amber" | "warm";
}) {
  const tones = {
    default: "text-ink-900",
    brand: "text-brand-700",
    emerald: "text-emerald-700",
    rose: "text-rose-600",
    amber: "text-amber-600",
    warm: "text-warm-600",
  };
  return (
    <div>
      <p className="text-xs text-ink-500">{label}</p>
      <p className={`mt-1.5 text-lg font-semibold sm:text-xl ${tones[tone]}`}>
        {value}
      </p>
    </div>
  );
}
