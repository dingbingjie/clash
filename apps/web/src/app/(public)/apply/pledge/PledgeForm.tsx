"use client";

import { useState } from "react";
import {
  ChildAndGuardianFields,
  initialChildGuardian,
  type ChildAndGuardianValues,
} from "@/components/forms/SharedFields";
import {
  CheckboxRow,
  Field,
  FormSectionTitle,
  inputClass,
} from "@/components/forms/Field";
import { SubmitResult } from "@/components/forms/SubmitResult";

type IncomeRange = "" | "below_2k" | "2k_5k" | "5k_8k" | "8k_above";

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | {
      kind: "success";
      data: { applicationId: string; status: "pending_audit"; message: string };
    }
  | { kind: "error"; message: string };

const incomeOptions: { v: Exclude<IncomeRange, "">; label: string }[] = [
  { v: "below_2k", label: "≤ ¥2,000 / 月" },
  { v: "2k_5k", label: "¥2,000 – 5,000 / 月" },
  { v: "5k_8k", label: "¥5,000 – 8,000 / 月" },
  { v: "8k_above", label: "≥ ¥8,000 / 月（请说明特殊困境）" },
];

export function PledgeForm() {
  const [base, setBase] = useState<ChildAndGuardianValues>(initialChildGuardian);
  const [hardship, setHardship] = useState("");
  const [income, setIncome] = useState<IncomeRange>("");
  const [acceptPledge, setAcceptPledge] = useState(false);
  const [acceptAudit, setAcceptAudit] = useState(false);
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

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setState({ kind: "submitting" });
    const payload = {
      channel: "pledge" as const,
      ...base,
      childAgeMonths: Number(base.childAgeMonths),
      hardshipNarrative: hardship,
      monthlyIncomeRange: income || undefined,
      acceptPledge,
      acceptAudit,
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
        <FormSectionTitle title="家庭实际困难情况" />

        <Field label="家庭月收入区间" required error={errors.monthlyIncomeRange}>
          <select
            className={inputClass(!!errors.monthlyIncomeRange)}
            value={income}
            onChange={(e) => setIncome(e.target.value as IncomeRange)}
          >
            <option value="">请选择</option>
            {incomeOptions.map((it) => (
              <option key={it.v} value={it.v}>
                {it.label}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label="困境描述"
          htmlFor="hardship"
          required
          hint="40 – 1000 字，越具体越能帮助审核员理解情况"
          error={errors.hardshipNarrative}
        >
          <textarea
            id="hardship"
            className={inputClass(!!errors.hardshipNarrative)}
            rows={6}
            maxLength={1000}
            value={hardship}
            onChange={(e) => setHardship(e.target.value)}
            placeholder="例如：父母均在外地打工、孩子跟着奶奶；奶奶识字不多，孩子作业没人辅导；每周和父母视频一次；近半年成绩下滑明显，孩子沉默寡言……"
          />
          <p className="text-right text-xs text-ink-400">
            {hardship.length} / 1000
          </p>
        </Field>
      </div>

      <div className="flex flex-col gap-4">
        <FormSectionTitle title="孩子与监护人信息" />
        <ChildAndGuardianFields
          values={base}
          onChange={setField}
          errors={errors as Partial<Record<keyof ChildAndGuardianValues, string>>}
        />
      </div>

      <div className="flex flex-col gap-3">
        <FormSectionTitle
          title="《家庭实际困难承诺书》"
          desc="以下条款具有法律效应，请逐项确认"
        />
        <CheckboxRow id="pledge-honest" checked={acceptPledge} onChange={setAcceptPledge}>
          我郑重承诺：以上家庭情况真实有效；如有虚假，自愿被撤销公益身份、扣减信用积分，并承担相应法律责任。
        </CheckboxRow>
        <CheckboxRow id="pledge-audit" checked={acceptAudit} onChange={setAcceptAudit}>
          我同意接受 5%–10% 的随机抽核（仅电话 / 视频回访），承诺配合工作人员核实情况；抽核过程不上门、不公开、不通知亲属。
        </CheckboxRow>
        <CheckboxRow
          id="pledge-privacy"
          checked={acceptPrivacy}
          onChange={setAcceptPrivacy}
        >
          我已阅读并同意《用户隐私协议》：身份证号与孩子信息服务端 AES-256 加密，大学生志愿者 / 老师均不可见，永不出售给第三方；未成年人音频 / 视频 / 照片访问强制审计留痕。
        </CheckboxRow>
        <CheckboxRow id="pledge-terms" checked={acceptTerms} onChange={setAcceptTerms}>
          我已阅读并同意《公益用户协议》：公益身份永久有效；公益账户每月透明披露；AI 辅导仅做启发式讲解、不替代老师；大学生志愿者全程实名 + 录像可溯；如公司终止运营，余额由基金会托管。
        </CheckboxRow>
        {(errors.acceptPledge ||
          errors.acceptAudit ||
          errors.acceptPrivacy ||
          errors.acceptTerms) && (
          <p className="text-xs text-rose-500">
            {errors.acceptPledge ??
              errors.acceptAudit ??
              errors.acceptPrivacy ??
              errors.acceptTerms}
          </p>
        )}
      </div>

      {state.kind === "error" && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
          {state.message}
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-ink-400">提交即视为对承诺书的电子签署</p>
        <button
          type="submit"
          disabled={state.kind === "submitting"}
          className="rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state.kind === "submitting" ? "签署中…" : "签署并即时认定"}
        </button>
      </div>
    </form>
  );
}
