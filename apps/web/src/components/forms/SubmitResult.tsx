import Link from "next/link";

interface Props {
  applicationId: string;
  status: "auto_approved" | "pending_review" | "pending_audit";
  message: string;
}

const statusMeta: Record<
  Props["status"],
  { label: string; tone: string; ring: string }
> = {
  auto_approved: {
    label: "已即时通过",
    tone: "text-emerald-700 bg-emerald-50 border-emerald-100",
    ring: "ring-emerald-100",
  },
  pending_review: {
    label: "已收到资料 · 1–3 个工作日审核",
    tone: "text-warm-600 bg-warm-50 border-warm-100",
    ring: "ring-warm-100",
  },
  pending_audit: {
    label: "已生成公益身份 · 进入抽核池",
    tone: "text-brand-700 bg-brand-50 border-brand-100",
    ring: "ring-brand-100",
  },
};

export function SubmitResult({ applicationId, status, message }: Props) {
  const meta = statusMeta[status];
  return (
    <div className={`surface-card ring-4 ${meta.ring} p-7 sm:p-9`}>
      <span
        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${meta.tone}`}
      >
        {meta.label}
      </span>
      <h2 className="heading-md mt-4 text-ink-900">申请已提交</h2>
      <p className="mt-3 text-sm leading-relaxed text-ink-600">{message}</p>
      <div className="mt-6 rounded-lg border border-dashed border-ink-200 bg-ink-50/60 p-4 text-sm">
        <p className="text-ink-500">您的申请编号</p>
        <p className="mt-1 font-mono text-base text-ink-900">{applicationId}</p>
        <p className="mt-3 text-xs text-ink-500">
          请截图或复制保留，可用于查询审核进度与申诉。
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/"
          className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
        >
          返回首页
        </Link>
        <Link
          href="/transparency"
          className="rounded-full border border-ink-200 px-5 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50"
        >
          查看公益月报
        </Link>
      </div>
    </div>
  );
}
