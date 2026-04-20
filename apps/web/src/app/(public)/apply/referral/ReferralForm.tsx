"use client";

import { useState } from "react";
import {
  ChildAndGuardianFields,
  initialChildGuardian,
  type ChildAndGuardianValues,
} from "@/components/forms/SharedFields";
import {
  CheckboxRow,
  FormSectionTitle,
  inputClass,
} from "@/components/forms/Field";
import { SubmitResult } from "@/components/forms/SubmitResult";

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | {
      kind: "success";
      data: { applicationId: string; status: "auto_approved"; message: string };
    }
  | { kind: "error"; message: string };

export function ReferralForm() {
  const [base, setBase] = useState<ChildAndGuardianValues>(initialChildGuardian);
  const [referralCode, setReferralCode] = useState("");
  const [referralStatus, setReferralStatus] = useState<
    | { kind: "idle" }
    | { kind: "checking" }
    | { kind: "ok"; org: string; remaining: number }
    | { kind: "error"; message: string }
  >({ kind: "idle" });

  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<SubmitState>({ kind: "idle" });

  function setField<K extends keyof ChildAndGuardianValues>(
    k: K,
    v: ChildAndGuardianValues[K]
  ) {
    setBase((p) => ({ ...p, [k]: v }));
  }

  async function checkCode() {
    const code = referralCode.trim().toUpperCase();
    if (code.length < 6) {
      setReferralStatus({ kind: "error", message: "推荐码至少 6 位" });
      return;
    }
    setReferralStatus({ kind: "checking" });
    try {
      const r = await fetch("/api/apply/referral-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const j = await r.json();
      if (r.ok && j.ok) {
        setReferralStatus({
          kind: "ok",
          org: j.organization,
          remaining: j.remainingQuota,
        });
      } else {
        setReferralStatus({
          kind: "error",
          message: j.reason ?? j.error ?? "推荐码无效",
        });
      }
    } catch {
      setReferralStatus({ kind: "error", message: "网络异常，请稍后重试" });
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setState({ kind: "submitting" });
    const payload = {
      channel: "referral" as const,
      ...base,
      childAgeMonths: Number(base.childAgeMonths),
      referralCode: referralCode.trim().toUpperCase(),
      acceptPrivacy,
      acceptTerms,
    };
    try {
      const r = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (r.ok && j.ok) {
        setState({ kind: "success", data: j.data });
        return;
      }
      if (j.issues) setErrors(j.issues);
      setState({ kind: "error", message: j.error ?? "提交失败" });
    } catch {
      setState({ kind: "error", message: "网络异常，请稍后重试" });
    }
  }

  if (state.kind === "success") return <SubmitResult {...state.data} />;

  return (
    <form
      onSubmit={onSubmit}
      className="surface-card flex flex-col gap-7 p-6 sm:p-8"
      noValidate
    >
      <div className="flex flex-col gap-4">
        <FormSectionTitle title="推荐码" desc="输入后点「校验」可即时验证机构与剩余配额" />
        <div className="flex gap-2">
          <input
            className={inputClass(!!errors.referralCode)}
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value)}
            placeholder="如：DEMO-CODE"
            maxLength={24}
          />
          <button
            type="button"
            onClick={checkCode}
            className="flex-shrink-0 rounded-lg border border-ink-200 px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50"
            disabled={referralStatus.kind === "checking"}
          >
            {referralStatus.kind === "checking" ? "校验中…" : "校验"}
          </button>
        </div>
        {referralStatus.kind === "ok" && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            ✓ 校验通过：{referralStatus.org}（本月剩余配额 {referralStatus.remaining}）
          </div>
        )}
        {referralStatus.kind === "error" && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
            {referralStatus.message}
          </div>
        )}
        {errors.referralCode && (
          <p className="text-xs text-rose-500">{errors.referralCode}</p>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <FormSectionTitle title="孩子与监护人信息" desc="所有信息均加密存储，仅用于公益身份认定" />
        <ChildAndGuardianFields
          values={base}
          onChange={setField}
          errors={errors as Partial<Record<keyof ChildAndGuardianValues, string>>}
        />
      </div>

      <div className="flex flex-col gap-3">
        <FormSectionTitle title="协议确认" />
        <CheckboxRow
          id="accept-privacy"
          checked={acceptPrivacy}
          onChange={setAcceptPrivacy}
        >
          我已阅读并同意《用户隐私协议》：身份证号与孩子信息服务端 AES-256 加密，大学生志愿者 / 老师均不可见，永不出售给第三方。
        </CheckboxRow>
        <CheckboxRow id="accept-terms" checked={acceptTerms} onChange={setAcceptTerms}>
          我已阅读并同意《公益用户协议》：公益身份永久有效；公益账户每月透明披露；AI 辅导仅做启发式讲解、不替代老师；大学生志愿者全程实名 + 录像可溯；如公司终止运营，余额由基金会托管。
        </CheckboxRow>
        {(errors.acceptPrivacy || errors.acceptTerms) && (
          <p className="text-xs text-rose-500">
            {errors.acceptPrivacy ?? errors.acceptTerms}
          </p>
        )}
      </div>

      {state.kind === "error" && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
          {state.message}
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-ink-400">
          提交即视为已仔细阅读上述协议
        </p>
        <button
          type="submit"
          disabled={state.kind === "submitting"}
          className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state.kind === "submitting" ? "提交中…" : "提交并即时认定"}
        </button>
      </div>
    </form>
  );
}
