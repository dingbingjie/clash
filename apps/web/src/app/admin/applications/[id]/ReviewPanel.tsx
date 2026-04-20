"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { AidApplicationRecord } from "@/lib/data/store";
import { Field, inputClass } from "@/components/forms/Field";

interface Props {
  applicationId: string;
  currentStatus: AidApplicationRecord["status"];
  readOnly: boolean;
  previousNote?: string;
}

type Action =
  | "approve"
  | "reject"
  | "revoke"
  | "mark_audit_called"
  | "reset_pending";

const actionLabels: Record<Action, { label: string; desc: string; tone: string; tClass: string }> = {
  approve: {
    label: "批准申请",
    desc: "公益身份通过，用户进入激活短信发送队列",
    tone: "emerald",
    tClass: "bg-emerald-600 hover:bg-emerald-700 text-white",
  },
  reject: {
    label: "驳回申请",
    desc: "需填写驳回原因，系统将短信告知用户并提供申诉入口",
    tone: "rose",
    tClass: "bg-rose-600 hover:bg-rose-700 text-white",
  },
  revoke: {
    label: "撤销公益身份",
    desc: "用于作弊确认；用户身份失效后不影响已用记录",
    tone: "ink",
    tClass: "bg-ink-800 hover:bg-ink-900 text-white",
  },
  mark_audit_called: {
    label: "记录抽核回访",
    desc: "仅适用于通道③；记录已完成电话/视频回访",
    tone: "brand",
    tClass: "bg-brand-600 hover:bg-brand-700 text-white",
  },
  reset_pending: {
    label: "退回待审",
    desc: "将状态恢复为待 AI 初审，用于纠正误判",
    tone: "slate",
    tClass: "border border-ink-200 bg-white text-ink-700 hover:bg-ink-50",
  },
};

export function ReviewPanel({
  applicationId,
  currentStatus,
  readOnly,
  previousNote,
}: Props) {
  const router = useRouter();
  const [note, setNote] = useState(previousNote ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [localStatus, setLocalStatus] = useState(currentStatus);

  const availableActions: Action[] = [];
  if (localStatus === "pending_review") availableActions.push("approve", "reject");
  if (localStatus === "pending_audit") availableActions.push("mark_audit_called", "approve", "revoke");
  if (localStatus === "auto_approved" || localStatus === "approved") availableActions.push("revoke");
  if (localStatus === "rejected" || localStatus === "revoked") availableActions.push("reset_pending");

  async function act(a: Action) {
    if (readOnly) return;
    if ((a === "reject" || a === "revoke") && note.trim().length < 3) {
      setError("请至少填写 3 字的处理说明");
      return;
    }
    setError(null);
    start(async () => {
      try {
        const r = await fetch(`/api/admin/applications/${applicationId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: a, note }),
        });
        const j = await r.json();
        if (!r.ok || !j.ok) {
          setError(j.error ?? "操作失败");
          return;
        }
        setLocalStatus(j.data.status);
        router.refresh();
      } catch {
        setError("网络异常，请重试");
      }
    });
  }

  return (
    <aside className="surface-card flex flex-col gap-4 p-6">
      <div>
        <h3 className="text-base font-semibold text-ink-900">审批操作</h3>
        <p className="mt-1 text-xs text-ink-500">
          当前状态：<strong className="text-ink-800">{localStatus}</strong>
        </p>
      </div>

      {readOnly ? (
        <div className="rounded-lg border border-ink-100 bg-ink-50/60 p-3 text-xs text-ink-500">
          当前角色为只读，无法修改审批状态。
        </div>
      ) : (
        <>
          <Field label="处理说明（驳回/撤销必填）">
            <textarea
              className={inputClass()}
              rows={4}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="如：资料不完整，请补充低保证复印件 · 或 · 抽核电话已确认家庭情况属实"
            />
          </Field>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-2">
            {availableActions.length === 0 && (
              <p className="text-xs text-ink-400">
                当前状态下无可用操作；可在右上方「退回待审」后继续处理。
              </p>
            )}
            {availableActions.map((a) => {
              const m = actionLabels[a];
              return (
                <button
                  key={a}
                  onClick={() => act(a)}
                  disabled={pending}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${m.tClass}`}
                >
                  {m.label}
                  <span className="ml-2 text-[11px] opacity-80">· {m.desc}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-2 text-[11px] text-ink-400">
            所有操作都会写入审计日志，不可删除。
          </p>
        </>
      )}
    </aside>
  );
}
