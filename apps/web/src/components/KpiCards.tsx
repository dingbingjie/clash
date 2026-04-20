import { formatCNY, formatNumber, formatPercent } from "@/lib/format";
import type { KpiSnapshot } from "@/lib/schema";

interface KpiCardsProps {
  kpi: KpiSnapshot;
  variant?: "default" | "dense";
}

type Tone = "default" | "good" | "warn" | "warm";

export function KpiCards({ kpi, variant = "default" }: KpiCardsProps) {
  const totalPartners =
    kpi.totalBusinessPartners.welfareHomes +
    kpi.totalBusinessPartners.schools +
    kpi.totalBusinessPartners.foundations;

  const items = [
    {
      label: "累计公益儿童",
      value: formatNumber(kpi.totalAidUsers),
      hint: `本月新增 ${formatNumber(kpi.monthlyNewAidUsers)} 人`,
      tone: "warm" as const,
    },
    {
      label: "自费 / 半价家庭",
      value: formatNumber(kpi.totalPaidUsers),
      hint: "留守儿童父母订阅，收入注入公益账户",
      tone: "default" as const,
    },
    {
      label: "机构 / 基金会合作",
      value: formatNumber(totalPartners),
      hint: `福利院 ${kpi.totalBusinessPartners.welfareHomes} · 学校 ${kpi.totalBusinessPartners.schools} · 基金会/政府 ${kpi.totalBusinessPartners.foundations}`,
      tone: "default" as const,
    },
    {
      label: "本月收入覆盖成本率",
      value: formatPercent(kpi.costCoverageRate),
      hint: `公益准备金 ${formatCNY(kpi.aidReserveCNY)}`,
      tone: (kpi.costCoverageRate >= 1 ? "good" : "warn") as Tone,
    },
    {
      label: "公益儿童单人月成本",
      value: formatCNY(kpi.perAidUserMonthlyCostCNY),
      hint: "LLM + OCR + 服务器 + 志愿者津贴分摊",
      tone: "default" as const,
    },
    {
      label: "本月学习会话数",
      value: formatNumber(kpi.studySessionsThisMonth),
      hint: `大学生志愿者通话 ${formatNumber(kpi.volunteerCallsThisMonth)} 次`,
      tone: "default" as const,
    },
  ];

  return (
    <div
      className={
        variant === "dense"
          ? "grid grid-cols-2 gap-3 sm:grid-cols-3"
          : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      }
    >
      {items.map((it) => (
        <div
          key={it.label}
          className="surface-card p-5 transition-shadow hover:shadow-[0_4px_8px_rgba(15,19,32,0.04),0_18px_40px_-18px_rgba(29,112,245,0.18)]"
        >
          <p className="text-sm text-ink-500">{it.label}</p>
          <p className="mt-2 text-2xl font-semibold text-ink-900 lg:text-[28px]">
            {it.value}
          </p>
          <p className="mt-1.5 text-xs text-ink-400">{it.hint}</p>
          <ToneDot tone={it.tone} />
        </div>
      ))}
    </div>
  );
}

function ToneDot({ tone }: { tone: Tone }) {
  const map: Record<Tone, string> = {
    default: "bg-brand-400/70",
    good: "bg-emerald-500",
    warn: "bg-amber-500",
    warm: "bg-warm-500",
  };
  return (
    <span
      className={`mt-3 inline-block h-1.5 w-8 rounded-full ${map[tone]}`}
    />
  );
}
