"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Field, inputClass } from "@/components/forms/Field";

interface Props {
  writable: boolean;
}

const orgTypeOptions = [
  { v: "civil_affairs", label: "民政 / 妇联 / 团委" },
  { v: "welfare_home", label: "儿童福利院 / 孤儿院" },
  { v: "school", label: "寄宿 / 特教 / 普通学校" },
  { v: "village_committee", label: "村/居委会 儿童主任" },
  { v: "foundation", label: "基金会" },
  { v: "other", label: "其他" },
];

export function CodesToolbar({ writable }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  async function resetQuota() {
    if (!writable) return;
    if (!confirm("确定要重置所有活跃推荐码的月度配额吗？该操作会写入审计日志。")) return;
    start(async () => {
      const r = await fetch("/api/admin/referral-codes/reset-quota", { method: "POST" });
      const j = await r.json();
      setMessage(j.ok ? `已重置 ${j.data.affected} 个推荐码的月度配额` : j.error ?? "失败");
      router.refresh();
    });
  }

  return (
    <>
      {message && (
        <span className="inline-flex items-center rounded-md bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">
          {message}
        </span>
      )}
      <button
        onClick={resetQuota}
        disabled={!writable || busy}
        className="rounded-md border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-700 hover:bg-ink-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? "重置中…" : "月度配额重置"}
      </button>
      <button
        disabled={!writable}
        onClick={() => setOpen(true)}
        className="rounded-md bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        + 新增推荐码
      </button>

      {open && <CreateDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function CreateDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [organization, setOrganization] = useState("");
  const [orgType, setOrgType] = useState("civil_affairs");
  const [monthlyQuota, setMonthlyQuota] = useState(50);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      const r = await fetch("/api/admin/referral-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          organization,
          orgType,
          monthlyQuota,
          remainingQuota: monthlyQuota,
          status: "active",
          contactName,
          contactPhone,
          notes,
        }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j.error ?? "创建失败");
        return;
      }
      router.refresh();
      onClose();
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/30 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
      >
        <h3 className="text-lg font-semibold text-ink-900">新增推荐码</h3>
        <p className="mt-1 text-xs text-ink-500">
          绑定合作机构与月度配额；推荐码将自动转为大写。
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="推荐码" required>
            <input
              className={inputClass()}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="如：GX-ZC-034"
              maxLength={24}
              required
            />
          </Field>
          <Field label="机构类型" required>
            <select
              className={inputClass()}
              value={orgType}
              onChange={(e) => setOrgType(e.target.value)}
            >
              {orgTypeOptions.map((o) => (
                <option key={o.v} value={o.v}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="机构名称" required className="sm:col-span-2">
            <input
              className={inputClass()}
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              required
            />
          </Field>
          <Field label="月度配额" required>
            <input
              type="number"
              min={1}
              max={9999}
              className={inputClass()}
              value={monthlyQuota}
              onChange={(e) => setMonthlyQuota(Number(e.target.value))}
              required
            />
          </Field>
          <Field label="联系人手机号">
            <input
              className={inputClass()}
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
            />
          </Field>
          <Field label="联系人姓名">
            <input
              className={inputClass()}
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
          </Field>
          <Field label="备注" className="sm:col-span-2">
            <textarea
              className={inputClass()}
              rows={2}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-ink-200 bg-white px-4 py-2 text-sm text-ink-700 hover:bg-ink-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? "创建中…" : "创建"}
          </button>
        </div>
      </form>
    </div>
  );
}
