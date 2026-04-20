"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { MonthlyReport } from "@/lib/schema";
import { Field, FormSectionTitle, inputClass } from "@/components/forms/Field";
import { formatCNY, formatPercent } from "@/lib/format";

interface Props {
  mode: "create" | "edit";
  initial: MonthlyReport;
}

export function MonthlyReportEditor({ mode, initial }: Props) {
  const router = useRouter();
  const [report, setReport] = useState<MonthlyReport>(initial);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const inflowSum = useMemo(
    () => report.inflow.reduce((s, r) => s + (Number(r.amountCNY) || 0), 0),
    [report.inflow]
  );
  const outflowSum = useMemo(
    () => report.outflow.reduce((s, r) => s + (Number(r.amountCNY) || 0), 0),
    [report.outflow]
  );
  const net = inflowSum - outflowSum;

  function updateRow(
    which: "inflow" | "outflow",
    idx: number,
    patch: Partial<{ label: string; amountCNY: number }>
  ) {
    setReport((r) => {
      const arr = [...r[which]];
      arr[idx] = { ...arr[idx], ...patch };
      return { ...r, [which]: arr };
    });
  }

  function addRow(which: "inflow" | "outflow") {
    setReport((r) => ({
      ...r,
      [which]: [...r[which], { label: "", amountCNY: 0 }],
    }));
  }
  function removeRow(which: "inflow" | "outflow", idx: number) {
    setReport((r) => ({
      ...r,
      [which]: r[which].filter((_, i) => i !== idx),
    }));
  }

  async function save() {
    setError(null);
    setOk(null);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(report.month)) {
      setError("月份格式应为 YYYY-MM");
      return;
    }
    if (!report.auditor.trim()) {
      setError("请填写审计方");
      return;
    }
    start(async () => {
      const r = await fetch("/api/admin/finance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j.error ?? "保存失败");
        return;
      }
      setOk(`已保存 ${report.month} 月报`);
      if (mode === "create") router.push(`/admin/finance/${report.month}`);
      router.refresh();
    });
  }

  async function remove() {
    if (mode !== "edit") return;
    if (!confirm(`确认删除 ${report.month} 月报？该操作会写入审计日志。`)) return;
    start(async () => {
      const r = await fetch(`/api/admin/finance/${report.month}`, { method: "DELETE" });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j.error ?? "删除失败");
        return;
      }
      router.push("/admin/finance");
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="surface-card flex flex-col gap-6 p-6"
      >
        <FormSectionTitle title="基础信息" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="月份（YYYY-MM）" required>
            <input
              className={inputClass()}
              value={report.month}
              disabled={mode === "edit"}
              onChange={(e) => setReport({ ...report, month: e.target.value })}
              placeholder="如：2026-03"
            />
          </Field>
          <Field label="审计方" required>
            <input
              className={inputClass()}
              value={report.auditor}
              onChange={(e) => setReport({ ...report, auditor: e.target.value })}
            />
          </Field>
        </div>

        <FormSectionTitle title="流入（🟢 机构付费 / 基金会 / 企业 CSR / 家庭订阅）" />
        {report.inflow.map((row, i) => (
          <LineItem
            key={i}
            label={row.label}
            amount={row.amountCNY}
            onLabel={(v) => updateRow("inflow", i, { label: v })}
            onAmount={(v) => updateRow("inflow", i, { amountCNY: v })}
            onRemove={() => removeRow("inflow", i)}
          />
        ))}
        <AddRow onClick={() => addRow("inflow")}>+ 新增流入项</AddRow>

        <FormSectionTitle title="流出（🔴 公益儿童成本分摊）" />
        {report.outflow.map((row, i) => (
          <LineItem
            key={i}
            label={row.label}
            amount={row.amountCNY}
            onLabel={(v) => updateRow("outflow", i, { label: v })}
            onAmount={(v) => updateRow("outflow", i, { amountCNY: v })}
            onRemove={() => removeRow("outflow", i)}
          />
        ))}
        <AddRow onClick={() => addRow("outflow")}>+ 新增流出项</AddRow>

        <FormSectionTitle title="公益服务量 💛" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="累计公益用户">
            <input
              type="number"
              className={inputClass()}
              value={report.service.cumulativeAidUsers}
              onChange={(e) =>
                setReport({
                  ...report,
                  service: {
                    ...report.service,
                    cumulativeAidUsers: Number(e.target.value),
                  },
                })
              }
            />
          </Field>
          <Field label="本月新增公益用户">
            <input
              type="number"
              className={inputClass()}
              value={report.service.monthlyNewAidUsers}
              onChange={(e) =>
                setReport({
                  ...report,
                  service: {
                    ...report.service,
                    monthlyNewAidUsers: Number(e.target.value),
                  },
                })
              }
            />
          </Field>
          <Field label="本月 AI 学习会话数">
            <input
              type="number"
              className={inputClass()}
              value={report.service.studySessions}
              onChange={(e) =>
                setReport({
                  ...report,
                  service: {
                    ...report.service,
                    studySessions: Number(e.target.value),
                  },
                })
              }
            />
          </Field>
          <Field label="本月大学生通话次数">
            <input
              type="number"
              className={inputClass()}
              value={report.service.volunteerCalls}
              onChange={(e) =>
                setReport({
                  ...report,
                  service: {
                    ...report.service,
                    volunteerCalls: Number(e.target.value),
                  },
                })
              }
            />
          </Field>
        </div>

        <FormSectionTitle title="资金健康度 📊" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="收入覆盖成本率（例：1.15 表示 115%）">
            <input
              type="number"
              step="0.01"
              className={inputClass()}
              value={report.health.coverageRate}
              onChange={(e) =>
                setReport({
                  ...report,
                  health: { ...report.health, coverageRate: Number(e.target.value) },
                })
              }
            />
          </Field>
          <Field label="公益准备金余额（CNY）">
            <input
              type="number"
              className={inputClass()}
              value={report.health.reserveCNY}
              onChange={(e) =>
                setReport({
                  ...report,
                  health: { ...report.health, reserveCNY: Number(e.target.value) },
                })
              }
            />
          </Field>
          <Field label="备注（可选，显示于月报详情页顶部）" className="sm:col-span-2">
            <textarea
              className={inputClass()}
              rows={3}
              maxLength={800}
              value={report.notes ?? ""}
              onChange={(e) => setReport({ ...report, notes: e.target.value })}
            />
          </Field>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
            {error}
          </div>
        )}
        {ok && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {ok}
          </div>
        )}

        <div className="flex items-center justify-between">
          {mode === "edit" ? (
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className="text-xs text-rose-600 hover:underline disabled:text-ink-300"
            >
              删除此月报
            </button>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? "保存中…" : mode === "create" ? "创建月报" : "保存修改"}
          </button>
        </div>
      </form>

      <aside className="surface-card p-6 lg:sticky lg:top-20 lg:self-start">
        <h3 className="text-base font-semibold text-ink-900">实时预览</h3>
        <p className="mt-1 text-xs text-ink-500">
          右侧数字随左侧输入实时更新；保存后同步到公开月报页。
        </p>
        <dl className="mt-5 space-y-3">
          <Stat k="总流入" v={formatCNY(inflowSum)} tone="emerald" />
          <Stat k="总流出" v={formatCNY(outflowSum)} tone="rose" />
          <Stat k="净结余" v={formatCNY(net)} tone={net >= 0 ? "emerald" : "rose"} />
          <Stat
            k="覆盖率"
            v={formatPercent(report.health.coverageRate)}
            tone={report.health.coverageRate >= 1 ? "emerald" : "amber"}
          />
          <Stat k="准备金" v={formatCNY(report.health.reserveCNY)} />
        </dl>
        <div className="mt-6 rounded-lg border border-dashed border-ink-200 bg-ink-50/50 p-3 text-[11px] leading-relaxed text-ink-500">
          保存月报会 **立即公开** 于 <code className="rounded bg-white px-1">/transparency/{report.month}</code>。请仔细核对数据后再保存。
        </div>
      </aside>
    </div>
  );
}

function LineItem({
  label,
  amount,
  onLabel,
  onAmount,
  onRemove,
}: {
  label: string;
  amount: number;
  onLabel: (v: string) => void;
  onAmount: (v: number) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        className="flex-1 rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm"
        value={label}
        onChange={(e) => onLabel(e.target.value)}
        placeholder="项目名称"
      />
      <input
        type="number"
        className="w-32 rounded-lg border border-ink-200 bg-white px-3 py-2 text-right text-sm font-mono"
        value={amount}
        onChange={(e) => onAmount(Number(e.target.value))}
      />
      <button
        type="button"
        onClick={onRemove}
        className="rounded-md p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-600"
        title="删除"
      >
        ✕
      </button>
    </div>
  );
}
function AddRow({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-dashed border-ink-200 bg-ink-50/40 px-3 py-2 text-xs text-ink-600 hover:border-brand-300 hover:text-brand-700"
    >
      {children}
    </button>
  );
}
function Stat({
  k,
  v,
  tone = "default",
}: {
  k: string;
  v: string;
  tone?: "default" | "emerald" | "rose" | "amber";
}) {
  const tones = {
    default: "text-ink-900",
    emerald: "text-emerald-700",
    rose: "text-rose-600",
    amber: "text-amber-600",
  };
  return (
    <div className="flex items-center justify-between">
      <dt className="text-sm text-ink-500">{k}</dt>
      <dd className={`text-sm font-semibold ${tones[tone]}`}>{v}</dd>
    </div>
  );
}
