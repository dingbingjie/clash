const cnyFormatter = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("zh-CN");

const percentFormatter = new Intl.NumberFormat("zh-CN", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function formatCNY(value: number): string {
  return cnyFormatter.format(value);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatPercent(value: number): string {
  return percentFormatter.format(value);
}

export function formatMonth(month: string): string {
  // month: "2026-04" -> "2026 年 4 月"
  const [y, m] = month.split("-");
  if (!y || !m) return month;
  return `${y} 年 ${Number(m)} 月`;
}
