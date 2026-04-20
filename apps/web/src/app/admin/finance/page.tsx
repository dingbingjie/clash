import Link from "next/link";
import { requireAdminSection } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { listMonthlyReports } from "@/lib/data/repository";
import { formatCNY, formatMonth } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function FinanceListPage() {
  await requireAdminSection("finance");
  const reports = await listMonthlyReports();

  return (
    <>
      <PageHeader
        title="月报录入"
        desc="每月 5 日发布；支持创建新月报、编辑已发布月报、删除（需写审计日志）。"
        actions={
          <Link
            href="/admin/finance/new"
            className="rounded-md bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700"
          >
            + 新建月报
          </Link>
        }
      />

      <div className="overflow-hidden surface-card">
        <table className="w-full text-sm">
          <thead className="bg-ink-50/60 text-xs uppercase text-ink-500">
            <tr>
              <Th>月份</Th>
              <Th>流入 / 流出</Th>
              <Th>净结余</Th>
              <Th>覆盖率</Th>
              <Th>公益用户</Th>
              <Th>审计方</Th>
              <Th align="right">操作</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {reports.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-ink-400">
                  尚无月报
                </td>
              </tr>
            ) : (
              reports.map((r) => {
                const inflow = r.inflow.reduce((s, i) => s + i.amountCNY, 0);
                const outflow = r.outflow.reduce((s, i) => s + i.amountCNY, 0);
                const net = inflow - outflow;
                return (
                  <tr key={r.month} className="hover:bg-ink-50/50">
                    <td className="px-4 py-3 font-medium text-ink-900">
                      {formatMonth(r.month)}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-600">
                      {formatCNY(inflow)} / {formatCNY(outflow)}
                    </td>
                    <td
                      className={`px-4 py-3 font-semibold ${
                        net >= 0 ? "text-emerald-700" : "text-rose-600"
                      }`}
                    >
                      {formatCNY(net)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          r.health.coverageRate >= 1
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {(r.health.coverageRate * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-ink-800">
                      {r.service.cumulativeAidUsers.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-500">{r.auditor}</td>
                    <td className="px-4 py-3 text-right text-xs">
                      <Link
                        href={`/admin/finance/${r.month}`}
                        className="text-brand-700 hover:underline"
                      >
                        编辑
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Th({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th className={`px-4 py-3 font-medium ${align === "right" ? "text-right" : "text-left"}`}>
      {children}
    </th>
  );
}
