import type { Metadata } from "next";
import Link from "next/link";
import { KpiCards } from "@/components/KpiCards";
import {
  getKpiSnapshot,
  listMonthlyReports,
} from "@/lib/data/repository";
import { formatCNY, formatMonth, formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "公益账户透明",
  description:
    "每一笔 B 端付费如何流向公益用户，明码标价。每月发布《悦语公益月报》。",
};

export const revalidate = 60;

export default async function TransparencyPage() {
  const [kpi, reports] = await Promise.all([
    getKpiSnapshot(),
    listMonthlyReports(),
  ]);

  return (
    <>
      <section className="container-page pt-12 pb-6 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-brand-700">公益账户透明化机制</p>
          <h1 className="heading-lg mt-2 text-ink-900">
            每一笔 B 端付费如何流向公益用户，明码标价
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ink-500">
            我们的钱来自学校、机构、医院、企业 CSR 与基金会，但服务对象 70% 是公益用户。
            每月发布《悦语公益月报》，每年由独立第三方会计师事务所审计 1 次。
          </p>
        </div>
      </section>

      <section className="container-page py-8">
        <KpiCards kpi={kpi} />
        <p className="mt-3 text-right text-xs text-ink-400">
          数据快照更新时间：
          {new Date(kpi.updatedAt).toLocaleString("zh-CN", { hour12: false })}
        </p>
      </section>

      <section className="container-page section-y">
        <div className="flex items-end justify-between gap-4">
          <h2 className="heading-md text-ink-900">月度公益月报</h2>
          <span className="text-xs text-ink-400">
            共 {reports.length} 期 · 每月 5 日发布
          </span>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((r) => {
            const inflow = r.inflow.reduce((s, i) => s + i.amountCNY, 0);
            const outflow = r.outflow.reduce((s, i) => s + i.amountCNY, 0);
            const net = inflow - outflow;
            return (
              <Link
                key={r.month}
                href={`/transparency/${r.month}`}
                className="group surface-card flex flex-col p-6 transition-shadow hover:shadow-[0_18px_40px_-20px_rgba(29,112,245,0.25)]"
              >
                <p className="text-sm font-medium text-brand-700">
                  {formatMonth(r.month)}
                </p>
                <p className="mt-1 text-xs text-ink-400">
                  发布于{" "}
                  {new Date(r.publishedAt).toLocaleDateString("zh-CN")} · 审计：
                  {r.auditor}
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-ink-500">流入</dt>
                    <dd className="mt-0.5 font-semibold text-emerald-700">
                      {formatCNY(inflow)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">流出</dt>
                    <dd className="mt-0.5 font-semibold text-rose-600">
                      {formatCNY(outflow)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">净结余</dt>
                    <dd
                      className={`mt-0.5 font-semibold ${net >= 0 ? "text-emerald-700" : "text-rose-600"}`}
                    >
                      {formatCNY(net)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-500">公益用户累计</dt>
                    <dd className="mt-0.5 font-semibold text-ink-900">
                      {formatNumber(r.service.cumulativeAidUsers)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-6 text-sm font-medium text-brand-700 group-hover:underline">
                  查看完整月报 →
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="bg-ink-50/60">
        <div className="container-page section-y">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="surface-card p-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                第三方审计
              </span>
              <p className="mt-3 text-base font-semibold text-ink-900">
                每年聘请独立会计师事务所 1 次
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">
                公益账户每年接受独立第三方审计，审计报告全文公开；预计审计成本
                ¥1–3 万 / 年，列入运营成本。
              </p>
            </div>
            <div className="surface-card p-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-warm-600">
                <span className="h-1.5 w-1.5 rounded-full bg-warm-500" />
                公益顾问委员会
              </span>
              <p className="mt-3 text-base font-semibold text-ink-900">
                3–5 位行业专家季度 review
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">
                由 NGO 资深从业者、社工系教授、特殊教育专家、康复医学专家共同组成，
                每季度对公益账户、抽核机制、伦理底线进行 review。
              </p>
            </div>
            <div className="surface-card p-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                基金会托管（成熟期）
              </span>
              <p className="mt-3 text-base font-semibold text-ink-900">
                公益账户结构性独立
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">
                成熟期与中国残疾人福利基金会或第三方公益基金会合作托管。
                即使公司倒闭，余额确保已认定公益用户继续免费使用 ≥ 12 个月。
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
