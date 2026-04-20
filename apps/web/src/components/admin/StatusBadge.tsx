import { cn } from "@/lib/cn";

export const applicationStatusMeta = {
  auto_approved: { label: "即时通过", tone: "emerald" as const },
  pending_review: { label: "待 AI 初审", tone: "warm" as const },
  pending_audit: { label: "待抽核", tone: "brand" as const },
  approved: { label: "已通过", tone: "emerald" as const },
  rejected: { label: "已驳回", tone: "rose" as const },
  revoked: { label: "已撤销", tone: "slate" as const },
};

export const inquiryStatusMeta = {
  new: { label: "待跟进", tone: "warm" as const },
  contacted: { label: "已沟通", tone: "brand" as const },
  mou_signed: { label: "已签 MOU", tone: "violet" as const },
  closed_won: { label: "已签约", tone: "emerald" as const },
  closed_lost: { label: "流失", tone: "slate" as const },
};

export const channelMeta = {
  referral: { label: "推荐码", tone: "brand" as const },
  document: { label: "证件自助", tone: "warm" as const },
  pledge: { label: "困境承诺", tone: "emerald" as const },
};

export const partnerTypeMeta = {
  welfare_home: { label: "儿童福利院", tone: "brand" as const },
  boarding_school: { label: "寄宿学校", tone: "warm" as const },
  special_school: { label: "特教学校", tone: "emerald" as const },
  civil_affairs: { label: "民政 / 政府", tone: "slate" as const },
  foundation: { label: "基金会", tone: "rose" as const },
  csr_corporate: { label: "企业 CSR", tone: "violet" as const },
  university_volunteer: { label: "高校志愿者", tone: "amber" as const },
};

type Tone =
  | "brand"
  | "warm"
  | "emerald"
  | "rose"
  | "slate"
  | "violet"
  | "amber";

const toneClass: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700 border-brand-100",
  warm: "bg-warm-50 text-warm-600 border-warm-100",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
  rose: "bg-rose-50 text-rose-700 border-rose-100",
  slate: "bg-ink-100 text-ink-600 border-ink-200",
  violet: "bg-violet-50 text-violet-700 border-violet-100",
  amber: "bg-amber-50 text-amber-700 border-amber-100",
};

export function Badge({
  label,
  tone = "slate",
  className,
}: {
  label: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium",
        toneClass[tone],
        className
      )}
    >
      {label}
    </span>
  );
}
