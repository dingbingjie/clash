"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@/components/admin/StatusBadge";
import type { ReferralCodeRecord } from "@/lib/data/store";

const orgTypeLabel: Record<ReferralCodeRecord["orgType"], string> = {
  civil_affairs: "民政 / 政府",
  welfare_home: "儿童福利院",
  school: "学校",
  village_committee: "儿童主任",
  foundation: "基金会",
  other: "其他",
};

const statusMeta: Record<
  ReferralCodeRecord["status"],
  { label: string; tone: "emerald" | "warm" | "slate" }
> = {
  active: { label: "活跃", tone: "emerald" },
  paused: { label: "暂停", tone: "warm" },
  expired: { label: "已过期", tone: "slate" },
};

export function CodeRow({
  code,
  writable,
}: {
  code: ReferralCodeRecord;
  writable: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const [monthly, setMonthly] = useState(code.monthlyQuota);
  const [remaining, setRemaining] = useState(code.remainingQuota);
  const [status, setStatus] = useState(code.status);

  function save() {
    if (!writable) return;
    start(async () => {
      const r = await fetch(`/api/admin/referral-codes/${encodeURIComponent(code.code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthlyQuota: monthly, remainingQuota: remaining, status }),
      });
      if (r.ok) {
        setEditing(false);
        router.refresh();
      }
    });
  }
  function remove() {
    if (!writable) return;
    if (!confirm(`确认删除推荐码 ${code.code}？已下发的码将立即失效。`)) return;
    start(async () => {
      const r = await fetch(`/api/admin/referral-codes/${encodeURIComponent(code.code)}`, {
        method: "DELETE",
      });
      if (r.ok) router.refresh();
    });
  }

  const meta = statusMeta[status];

  return (
    <tr className="hover:bg-ink-50/50">
      <td className="px-4 py-3">
        <code className="font-mono text-xs text-ink-800">{code.code}</code>
      </td>
      <td className="px-4 py-3">
        <div className="text-sm text-ink-900">{code.organization}</div>
        {code.contactName && (
          <div className="text-xs text-ink-500">
            {code.contactName} · {code.contactPhone}
          </div>
        )}
      </td>
      <td className="px-4 py-3">
        <Badge label={orgTypeLabel[code.orgType]} tone="slate" />
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <div className="flex items-center gap-1.5 text-xs">
            <input
              type="number"
              value={remaining}
              onChange={(e) => setRemaining(Number(e.target.value))}
              className="w-16 rounded border border-ink-200 px-2 py-1"
            />
            /
            <input
              type="number"
              value={monthly}
              onChange={(e) => setMonthly(Number(e.target.value))}
              className="w-16 rounded border border-ink-200 px-2 py-1"
            />
          </div>
        ) : (
          <span className="font-mono text-sm text-ink-900">
            {code.remainingQuota} / {code.monthlyQuota}
          </span>
        )}
      </td>
      <td className="px-4 py-3">
        {editing ? (
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ReferralCodeRecord["status"])}
            className="rounded border border-ink-200 px-2 py-1 text-xs"
          >
            <option value="active">活跃</option>
            <option value="paused">暂停</option>
            <option value="expired">已过期</option>
          </select>
        ) : (
          <Badge label={meta.label} tone={meta.tone} />
        )}
      </td>
      <td className="px-4 py-3 text-xs text-ink-500">
        {new Date(code.updatedAt).toLocaleDateString("zh-CN")}
      </td>
      <td className="px-4 py-3 text-right">
        {editing ? (
          <div className="flex justify-end gap-1.5">
            <button
              onClick={save}
              disabled={pending}
              className="rounded bg-brand-600 px-2 py-1 text-xs text-white hover:bg-brand-700 disabled:opacity-50"
            >
              保存
            </button>
            <button
              onClick={() => setEditing(false)}
              className="rounded border border-ink-200 px-2 py-1 text-xs text-ink-600 hover:bg-ink-50"
            >
              取消
            </button>
          </div>
        ) : (
          <div className="flex justify-end gap-3 text-xs">
            <button
              onClick={() => setEditing(true)}
              disabled={!writable}
              className="text-brand-700 hover:underline disabled:text-ink-300"
            >
              编辑
            </button>
            <button
              onClick={remove}
              disabled={!writable || pending}
              className="text-rose-600 hover:underline disabled:text-ink-300"
            >
              删除
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}
