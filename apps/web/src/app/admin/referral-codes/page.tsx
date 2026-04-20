import { requireAdminSection } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { Badge } from "@/components/admin/StatusBadge";
import { listReferralCodes } from "@/lib/data/repository";
import { canWrite } from "@/lib/admin/roles";
import { CodesToolbar } from "./Toolbar";
import { CodeRow } from "./CodeRow";

export const dynamic = "force-dynamic";

export default async function ReferralCodesPage() {
  const session = await requireAdminSection("referral");
  const codes = await listReferralCodes();
  const writable = canWrite(session.role, "referral");

  const active = codes.filter((c) => c.status === "active").length;
  const monthlyTotal = codes.reduce((s, c) => s + c.monthlyQuota, 0);
  const remainingTotal = codes.reduce((s, c) => s + c.remainingQuota, 0);

  return (
    <>
      <PageHeader
        title="机构推荐码"
        desc="残联 / 特校 / 儿福院 / 三甲医院推荐码管理；每月可一键重置全部配额。"
        actions={<CodesToolbar writable={writable} />}
      />

      <section className="grid gap-3 sm:grid-cols-3">
        <Tile label="推荐码数量" value={codes.length} />
        <Tile label="有效推荐码" value={active} tone="emerald" />
        <Tile
          label="配额使用情况"
          value={`${monthlyTotal - remainingTotal} / ${monthlyTotal}`}
          hint="本月已使用 / 月度总额"
        />
      </section>

      <div className="mt-5 overflow-hidden surface-card">
        <table className="w-full text-sm">
          <thead className="bg-ink-50/60 text-xs uppercase text-ink-500">
            <tr>
              <Th>推荐码</Th>
              <Th>机构</Th>
              <Th>类型</Th>
              <Th>配额（剩余/月）</Th>
              <Th>状态</Th>
              <Th>更新时间</Th>
              <Th align="right">操作</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {codes.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-ink-400">
                  尚无推荐码，请点击右上「新增推荐码」
                </td>
              </tr>
            ) : (
              codes.map((c) => <CodeRow key={c.code} code={c} writable={writable} />)
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs text-ink-500">
        <Badge label="说明" tone="slate" />{" "}
        每个推荐码绑定一个机构；提交申请时自动扣减剩余配额；月度重置由「超管」/「审批员」手动触发或由后台 cron 调度。
      </p>
    </>
  );
}

function Tile({
  label,
  value,
  tone = "default",
  hint,
}: {
  label: string;
  value: string | number;
  tone?: "default" | "emerald";
  hint?: string;
}) {
  const tones = {
    default: "text-ink-900",
    emerald: "text-emerald-700",
  };
  return (
    <div className="surface-card p-5">
      <p className="text-xs text-ink-500">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${tones[tone]}`}>{value}</p>
      {hint && <p className="mt-1 text-[11px] text-ink-400">{hint}</p>}
    </div>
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
