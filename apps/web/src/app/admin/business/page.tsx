import { requireAdminSection } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import {
  Badge,
  inquiryStatusMeta,
  partnerTypeMeta,
} from "@/components/admin/StatusBadge";
import { listBusinessInquiries } from "@/lib/data/repository";
import { canWrite } from "@/lib/admin/roles";
import type { BusinessInquiryRecord } from "@/lib/data/store";
import { InquiryRow } from "./InquiryRow";

export const dynamic = "force-dynamic";

const STAGES: BusinessInquiryRecord["status"][] = [
  "new",
  "contacted",
  "mou_signed",
  "closed_won",
  "closed_lost",
];

export default async function BusinessCrmPage(props: {
  searchParams: Promise<{ status?: string; type?: string; q?: string }>;
}) {
  const session = await requireAdminSection("business");
  const sp = await props.searchParams;
  const PARTNER_TYPES = [
    "welfare_home",
    "boarding_school",
    "special_school",
    "civil_affairs",
    "foundation",
    "csr_corporate",
    "university_volunteer",
  ] as const;
  const list = await listBusinessInquiries({
    status: STAGES.includes(sp.status as BusinessInquiryRecord["status"])
      ? (sp.status as BusinessInquiryRecord["status"])
      : undefined,
    partnerType: (PARTNER_TYPES as readonly string[]).includes(sp.type ?? "")
      ? (sp.type as (typeof PARTNER_TYPES)[number])
      : undefined,
    search: sp.q,
  });
  const writable = canWrite(session.role, "business");

  const stageCounts = STAGES.map((s) => ({
    stage: s,
    count: list.filter((l) => l.status === s).length,
  }));

  return (
    <>
      <PageHeader
        title="B 端 CRM"
        desc="从「待跟进」到「已签约」的完整漏斗；所有状态变更写入审计日志。"
      />

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {stageCounts.map((s) => {
          const meta = inquiryStatusMeta[s.stage];
          return (
            <a
              key={s.stage}
              href={`/admin/business?status=${s.stage}`}
              className="surface-card block p-4 transition-colors hover:border-brand-200"
            >
              <Badge label={meta.label} tone={meta.tone} />
              <p className="mt-2 text-2xl font-semibold text-ink-900">{s.count}</p>
            </a>
          );
        })}
      </section>

      <div className="mt-5 overflow-hidden surface-card">
        <table className="w-full text-sm">
          <thead className="bg-ink-50/60 text-xs uppercase text-ink-500">
            <tr>
              <Th>机构</Th>
              <Th>类型</Th>
              <Th>联系人</Th>
              <Th>地域 / 规模</Th>
              <Th>阶段</Th>
              <Th>负责人</Th>
              <Th>下次跟进</Th>
              <Th align="right">操作</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {list.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-ink-400">
                  没有匹配的线索
                </td>
              </tr>
            ) : (
              list.map((r) => (
                <InquiryRow
                  key={r.id}
                  row={r}
                  writable={writable}
                  partnerLabel={partnerTypeMeta[r.partnerType]?.label ?? r.partnerType}
                  partnerTone={partnerTypeMeta[r.partnerType]?.tone ?? "slate"}
                />
              ))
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
