"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";

const statusOptions = [
  { v: "", label: "全部状态" },
  { v: "pending_review", label: "待 AI 初审" },
  { v: "pending_audit", label: "待抽核" },
  { v: "auto_approved", label: "即时通过" },
  { v: "approved", label: "已通过" },
  { v: "rejected", label: "已驳回" },
  { v: "revoked", label: "已撤销" },
];

const channelOptions = [
  { v: "", label: "全部通道" },
  { v: "referral", label: "通道① 推荐码" },
  { v: "document", label: "通道② 证件" },
  { v: "pledge", label: "通道③ 承诺" },
];

interface Props {
  status: string | undefined;
  channel: string | undefined;
  q: string;
}

export function ApplicationsFilterBar({ status, channel, q: initialQ }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(initialQ);
  const [pending, start] = useTransition();

  const push = useCallback(
    (next: Record<string, string>) => {
      const p = new URLSearchParams(params);
      for (const [k, v] of Object.entries(next)) {
        if (v) p.set(k, v);
        else p.delete(k);
      }
      p.delete("page");
      start(() => router.push(`/admin/applications?${p.toString()}`));
    },
    [params, router]
  );

  return (
    <div className="surface-card flex flex-wrap items-center gap-3 p-3">
      <select
        value={status ?? ""}
        onChange={(e) => push({ status: e.target.value })}
        className="rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-sm"
      >
        {statusOptions.map((o) => (
          <option key={o.v} value={o.v}>
            {o.label}
          </option>
        ))}
      </select>
      <select
        value={channel ?? ""}
        onChange={(e) => push({ channel: e.target.value })}
        className="rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-sm"
      >
        {channelOptions.map((o) => (
          <option key={o.v} value={o.v}>
            {o.label}
          </option>
        ))}
      </select>
      <form
        className="flex flex-1 min-w-[200px] gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          push({ q });
        }}
      >
        <input
          className="flex-1 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-sm placeholder:text-ink-400"
          placeholder="搜索：编号 / 姓名 / 手机号 / 城市…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button
          type="submit"
          className="rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-sm text-ink-700 hover:bg-ink-50"
        >
          搜索
        </button>
      </form>
      {pending && <span className="text-xs text-ink-400">加载中…</span>}
    </div>
  );
}
