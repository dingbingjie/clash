import Link from "next/link";
import { requireAdminSection } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import {
  applicationStatusMeta,
  Badge,
  channelMeta,
} from "@/components/admin/StatusBadge";
import { listApplications } from "@/lib/data/repository";
import type { AidApplicationRecord } from "@/lib/data/store";
import { ApplicationsFilterBar } from "./FilterBar";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage(props: {
  searchParams: Promise<{
    status?: string;
    channel?: string;
    q?: string;
    page?: string;
  }>;
}) {
  await requireAdminSection("applications");
  const sp = await props.searchParams;
  const page = Math.max(Number(sp.page ?? 1), 1);
  const limit = 20;

  const status = (
    ["auto_approved", "pending_review", "pending_audit", "approved", "rejected", "revoked"].includes(
      sp.status ?? ""
    )
      ? sp.status
      : undefined
  ) as AidApplicationRecord["status"] | undefined;
  const channel = (
    ["referral", "document", "pledge"].includes(sp.channel ?? "")
      ? sp.channel
      : undefined
  ) as AidApplicationRecord["channel"] | undefined;

  const { rows, total } = await listApplications({
    status,
    channel,
    search: sp.q,
    limit,
    offset: (page - 1) * limit,
  });
  const pages = Math.max(1, Math.ceil(total / limit));

  return (
    <>
      <PageHeader
        title="公益申请审批"
        desc={`共 ${total} 条申请。支持按通道、状态、关键词筛选；所有状态变更均写入审计日志。`}
      />

      <ApplicationsFilterBar
        status={status}
        channel={channel}
        q={sp.q ?? ""}
      />

      <div className="mt-4 overflow-hidden surface-card">
        <table className="w-full text-sm">
          <thead className="bg-ink-50/60 text-xs uppercase text-ink-500">
            <tr>
              <Th>申请编号</Th>
              <Th>通道</Th>
              <Th>状态</Th>
              <Th>孩子</Th>
              <Th>监护人</Th>
              <Th>地域</Th>
              <Th>提交时间</Th>
              <Th align="right">操作</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-14 text-center text-sm text-ink-400">
                  没有匹配的申请
                </td>
              </tr>
            ) : (
              rows.map((r) => {
                const ch = channelMeta[r.channel];
                const st = applicationStatusMeta[r.status];
                return (
                  <tr key={r.id} className="hover:bg-ink-50/50">
                    <Td>
                      <code className="font-mono text-xs text-ink-500">{r.id}</code>
                    </Td>
                    <Td>
                      <Badge label={ch.label} tone={ch.tone} />
                    </Td>
                    <Td>
                      <Badge label={st.label} tone={st.tone} />
                    </Td>
                    <Td>
                      <div className="font-medium text-ink-900">{r.payload.childName}</div>
                      <div className="text-xs text-ink-500">
                        {Math.round(r.payload.childAgeMonths / 12)} 岁 ·{" "}
                        {custodyShort(r.payload.custodyStatus)}
                      </div>
                    </Td>
                    <Td>
                      <div className="text-ink-800">{r.payload.guardianName}</div>
                      <div className="text-xs text-ink-500">{r.payload.guardianPhone}</div>
                    </Td>
                    <Td>
                      {r.payload.province}
                      <br />
                      <span className="text-xs text-ink-500">{r.payload.city}</span>
                    </Td>
                    <Td>
                      <span className="text-xs text-ink-500">
                        {formatRelative(r.submittedAt)}
                      </span>
                    </Td>
                    <Td align="right">
                      <Link
                        href={`/admin/applications/${r.id}`}
                        className="text-xs font-medium text-brand-700 hover:underline"
                      >
                        详情与审批 →
                      </Link>
                    </Td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-ink-500">
            第 {page} / {pages} 页 · 共 {total} 条
          </p>
          <div className="flex gap-2">
            <PageLink current={page} delta={-1} disabled={page <= 1} sp={sp} />
            <PageLink current={page} delta={1} disabled={page >= pages} sp={sp} />
          </div>
        </div>
      )}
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
    <th
      className={`px-4 py-3 font-medium ${align === "right" ? "text-right" : "text-left"}`}
    >
      {children}
    </th>
  );
}
function Td({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <td
      className={`px-4 py-3 align-top ${align === "right" ? "text-right" : "text-left"}`}
    >
      {children}
    </td>
  );
}

function PageLink({
  current,
  delta,
  disabled,
  sp,
}: {
  current: number;
  delta: number;
  disabled: boolean;
  sp: Record<string, string | undefined>;
}) {
  if (disabled) {
    return (
      <span className="rounded-md border border-ink-100 bg-ink-50 px-3 py-1.5 text-xs text-ink-400">
        {delta < 0 ? "← 上一页" : "下一页 →"}
      </span>
    );
  }
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (v) params.set(k, v);
  }
  params.set("page", String(current + delta));
  return (
    <Link
      href={`/admin/applications?${params.toString()}`}
      className="rounded-md border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-700 hover:bg-ink-50"
    >
      {delta < 0 ? "← 上一页" : "下一页 →"}
    </Link>
  );
}

function custodyShort(l: string) {
  return (
    {
      left_behind_both: "留守（双方外出）",
      left_behind_one: "留守（单方）",
      fact_orphan: "事实无人抚养",
      institution: "机构孤儿",
      low_income: "低保困境",
      disability_family: "残疾家庭",
      major_illness: "大病家庭",
      other: "其他困境",
    } as Record<string, string>
  )[l] ?? l;
}

function formatRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const day = Math.floor(diffMs / 86400_000);
  if (day === 0) return "今天";
  if (day === 1) return "昨天";
  if (day < 7) return `${day} 天前`;
  return new Date(iso).toLocaleDateString("zh-CN");
}
