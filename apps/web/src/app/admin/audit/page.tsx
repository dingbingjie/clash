import { requireAdminSection } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { Badge } from "@/components/admin/StatusBadge";
import { listAuditLogs } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

const entityLabel: Record<string, string> = {
  aid_application: "公益申请",
  referral_code: "推荐码",
  business_inquiry: "B 端线索",
  monthly_report: "月报",
  kpi_snapshot: "KPI 快照",
  store: "系统",
};

const actionTone = (a: string) => {
  if (a.includes("reject") || a.includes("delete") || a.includes("revoke")) return "rose" as const;
  if (a.includes("approve") || a.includes("create") || a.includes("submit")) return "emerald" as const;
  if (a.includes("update") || a.includes("patch")) return "brand" as const;
  return "slate" as const;
};

export default async function AuditPage(props: {
  searchParams: Promise<{ entity?: string; actor?: string }>;
}) {
  await requireAdminSection("audit");
  const sp = await props.searchParams;
  const logs = await listAuditLogs({
    entity: sp.entity,
    actor: sp.actor,
    limit: 300,
  });

  return (
    <>
      <PageHeader
        title="审计日志"
        desc="所有关键写操作都会在此记录，最近 300 条，不可删除。支持导出 CSV。"
        actions={
          <a
            href="/api/admin/audit/export"
            className="rounded-md border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-700 hover:bg-ink-50"
          >
            导出 CSV
          </a>
        }
      />

      <div className="surface-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink-50/60 text-xs uppercase text-ink-500">
            <tr>
              <Th>#</Th>
              <Th>时间</Th>
              <Th>操作人</Th>
              <Th>动作</Th>
              <Th>实体</Th>
              <Th>实体 ID</Th>
              <Th>变更</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-ink-400">
                  暂无审计记录
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id} className="hover:bg-ink-50/50">
                  <td className="px-4 py-2.5 font-mono text-xs text-ink-400">{l.id}</td>
                  <td className="px-4 py-2.5 text-xs text-ink-600">
                    {new Date(l.createdAt).toLocaleString("zh-CN", { hour12: false })}
                  </td>
                  <td className="px-4 py-2.5 text-sm text-ink-800">{l.actor}</td>
                  <td className="px-4 py-2.5">
                    <Badge label={l.action} tone={actionTone(l.action)} />
                  </td>
                  <td className="px-4 py-2.5 text-sm text-ink-700">
                    {entityLabel[l.entity] ?? l.entity}
                  </td>
                  <td className="px-4 py-2.5">
                    {l.entityId ? (
                      <code className="font-mono text-xs text-ink-500">{l.entityId}</code>
                    ) : (
                      <span className="text-xs text-ink-300">—</span>
                    )}
                  </td>
                  <td className="max-w-xs px-4 py-2.5">
                    {l.diff ? (
                      <code className="block truncate font-mono text-[11px] text-ink-500">
                        {JSON.stringify(l.diff)}
                      </code>
                    ) : (
                      <span className="text-xs text-ink-300">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-3 text-left font-medium">{children}</th>;
}
