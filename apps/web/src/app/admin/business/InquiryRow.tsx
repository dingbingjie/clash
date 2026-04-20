"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge, inquiryStatusMeta } from "@/components/admin/StatusBadge";
import type { BusinessInquiryRecord } from "@/lib/data/store";

interface Props {
  row: BusinessInquiryRecord;
  writable: boolean;
  partnerLabel: string;
  partnerTone: "brand" | "warm" | "emerald" | "rose" | "slate" | "violet" | "amber";
}

const STAGES: BusinessInquiryRecord["status"][] = [
  "new",
  "contacted",
  "mou_signed",
  "closed_won",
  "closed_lost",
];

export function InquiryRow({ row, writable, partnerLabel, partnerTone }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();

  async function updateStatus(next: BusinessInquiryRecord["status"]) {
    if (!writable) return;
    start(async () => {
      const r = await fetch(`/api/admin/business/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (r.ok) router.refresh();
    });
  }

  async function patchField(field: "assignee" | "followUpAt", value: string) {
    if (!writable) return;
    start(async () => {
      const r = await fetch(`/api/admin/business/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      if (r.ok) router.refresh();
    });
  }

  const meta = inquiryStatusMeta[row.status];

  return (
    <>
      <tr className="hover:bg-ink-50/50">
        <td className="px-4 py-3">
          <div className="font-medium text-ink-900">{row.payload.organizationName}</div>
          <code className="mt-0.5 inline-block font-mono text-[11px] text-ink-400">{row.id}</code>
        </td>
        <td className="px-4 py-3">
          <Badge label={partnerLabel} tone={partnerTone} />
        </td>
        <td className="px-4 py-3">
          <div className="text-sm text-ink-900">{row.payload.contactName}</div>
          <div className="text-xs text-ink-500">
            {row.payload.contactRole} · {row.payload.contactPhone}
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="text-sm text-ink-800">
            {row.payload.province} {row.payload.city}
          </div>
          {row.payload.scaleHint && (
            <div className="text-xs text-ink-500">{row.payload.scaleHint}</div>
          )}
        </td>
        <td className="px-4 py-3">
          <select
            disabled={!writable || busy}
            value={row.status}
            onChange={(e) =>
              updateStatus(e.target.value as BusinessInquiryRecord["status"])
            }
            className="rounded-lg border border-ink-200 bg-white px-2 py-1 text-xs disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              background: meta.tone === "emerald" ? "#ecfdf5" : undefined,
            }}
          >
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {inquiryStatusMeta[s].label}
              </option>
            ))}
          </select>
        </td>
        <td className="px-4 py-3">
          <input
            disabled={!writable || busy}
            defaultValue={row.assignee ?? ""}
            placeholder="未分配"
            className="w-24 rounded border border-ink-200 bg-white px-2 py-1 text-xs disabled:opacity-50"
            onBlur={(e) => patchField("assignee", e.target.value)}
          />
        </td>
        <td className="px-4 py-3">
          <input
            type="date"
            disabled={!writable || busy}
            defaultValue={row.followUpAt?.slice(0, 10) ?? ""}
            className="rounded border border-ink-200 bg-white px-2 py-1 text-xs disabled:opacity-50"
            onChange={(e) =>
              patchField(
                "followUpAt",
                e.target.value ? new Date(e.target.value).toISOString() : ""
              )
            }
          />
        </td>
        <td className="px-4 py-3 text-right">
          <button
            onClick={() => setOpen((v) => !v)}
            className="text-xs text-brand-700 hover:underline"
          >
            {open ? "收起" : "展开"}
          </button>
        </td>
      </tr>
      {open && (
        <tr className="bg-ink-50/40">
          <td colSpan={8} className="px-4 py-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-ink-500">合作意向</p>
                <p className="mt-2 whitespace-pre-line rounded-lg border border-ink-100 bg-white p-3 text-sm leading-relaxed text-ink-800">
                  {row.payload.message}
                </p>
              </div>
              <div className="space-y-3 text-sm text-ink-700">
                {row.payload.contactEmail && (
                  <p>
                    <span className="text-xs text-ink-500">邮箱：</span>
                    {row.payload.contactEmail}
                  </p>
                )}
                {row.payload.source && (
                  <p>
                    <span className="text-xs text-ink-500">来源：</span>
                    {row.payload.source}
                  </p>
                )}
                <p>
                  <span className="text-xs text-ink-500">提交时间：</span>
                  {new Date(row.submittedAt).toLocaleString("zh-CN", { hour12: false })}
                </p>
                <p>
                  <span className="text-xs text-ink-500">最后更新：</span>
                  {new Date(row.updatedAt).toLocaleString("zh-CN", { hour12: false })}
                </p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
