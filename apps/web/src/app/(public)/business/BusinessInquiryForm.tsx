"use client";

import { useState } from "react";
import {
  CheckboxRow,
  Field,
  FormSectionTitle,
  inputClass,
} from "@/components/forms/Field";

type PartnerType =
  | ""
  | "welfare_home"
  | "boarding_school"
  | "special_school"
  | "civil_affairs"
  | "foundation"
  | "csr_corporate"
  | "university_volunteer";

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; inquiryId: string }
  | { kind: "error"; message: string };

const partnerOptions: { v: Exclude<PartnerType, "">; label: string }[] = [
  { v: "welfare_home", label: "儿童福利院 / 孤儿院" },
  { v: "boarding_school", label: "农村寄宿制学校" },
  { v: "special_school", label: "特殊教育学校" },
  { v: "civil_affairs", label: "民政 / 妇联 / 团委 / 乡村振兴" },
  { v: "foundation", label: "基金会（儿基 / 春蕾 / 爱佑 等）" },
  { v: "csr_corporate", label: "企业 CSR 部门" },
  { v: "university_volunteer", label: "高校青年志愿者协会" },
];

export function BusinessInquiryForm() {
  const [partnerType, setPartnerType] = useState<PartnerType>("");
  const [organizationName, setOrganizationName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactRole, setContactRole] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [scaleHint, setScaleHint] = useState("");
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<SubmitState>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!confirm) {
      setErrors({ _: "请勾选确认" });
      return;
    }
    setErrors({});
    setState({ kind: "submitting" });
    const payload = {
      partnerType,
      organizationName,
      contactName,
      contactRole,
      contactPhone,
      contactEmail,
      province,
      city,
      scaleHint,
      message,
    };
    try {
      const r = await fetch("/api/business", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const j = await r.json();
      if (r.ok && j.ok) {
        setState({ kind: "success", inquiryId: j.data.inquiryId });
        return;
      }
      if (j.issues) setErrors(j.issues);
      setState({ kind: "error", message: j.error ?? "提交失败" });
    } catch {
      setState({ kind: "error", message: "网络异常，请稍后重试" });
    }
  }

  if (state.kind === "success") {
    return (
      <div className="surface-card p-6 sm:p-8">
        <span className="inline-flex items-center rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          ✓ 已收到您的合作意向
        </span>
        <h3 className="heading-md mt-4 text-ink-900">我们会在 24 小时内联系您</h3>
        <p className="mt-3 text-sm leading-relaxed text-ink-500">
          您的咨询编号：
          <code className="mx-1 rounded bg-ink-50 px-1.5 py-0.5 font-mono text-ink-800">
            {state.inquiryId}
          </code>
          。商务团队收到后将通过电话或邮件与您约时间首谈。
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="surface-card flex flex-col gap-5 p-6 sm:p-8"
      noValidate
    >
      <FormSectionTitle
        title="预约首谈"
        desc="提交后 24 小时内由商务团队回复"
      />

      <Field label="您所属机构类型" required error={errors.partnerType}>
        <select
          className={inputClass(!!errors.partnerType)}
          value={partnerType}
          onChange={(e) => setPartnerType(e.target.value as PartnerType)}
        >
          <option value="">请选择</option>
          {partnerOptions.map((p) => (
            <option key={p.v} value={p.v}>
              {p.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="机构名称" required error={errors.organizationName}>
          <input
            className={inputClass(!!errors.organizationName)}
            value={organizationName}
            onChange={(e) => setOrganizationName(e.target.value)}
            placeholder="如：广西来宾县儿童福利院"
          />
        </Field>
        <Field label="预计服务规模（可选）" error={errors.scaleHint}>
          <input
            className={inputClass(!!errors.scaleHint)}
            value={scaleHint}
            onChange={(e) => setScaleHint(e.target.value)}
            placeholder="如：在册儿童 28 名 / 在校学生 620 名留守占比 68%"
          />
        </Field>

        <Field label="联系人姓名" required error={errors.contactName}>
          <input
            className={inputClass(!!errors.contactName)}
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
          />
        </Field>
        <Field label="职务" required error={errors.contactRole}>
          <input
            className={inputClass(!!errors.contactRole)}
            value={contactRole}
            onChange={(e) => setContactRole(e.target.value)}
            placeholder="如：教务主任 / CSR 经理"
          />
        </Field>

        <Field label="联系电话" required error={errors.contactPhone}>
          <input
            className={inputClass(!!errors.contactPhone)}
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="11 位手机号"
          />
        </Field>
        <Field label="邮箱（可选）" error={errors.contactEmail}>
          <input
            className={inputClass(!!errors.contactEmail)}
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="便于发送方案附件"
          />
        </Field>

        <Field label="省 / 直辖市" required error={errors.province}>
          <input
            className={inputClass(!!errors.province)}
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            placeholder="如：广东省"
          />
        </Field>
        <Field label="城市" required error={errors.city}>
          <input
            className={inputClass(!!errors.city)}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="如：深圳市"
          />
        </Field>
      </div>

      <Field
        label="合作意向描述"
        required
        hint="20 – 800 字。可包含：希望解决什么问题、预计预算、关注哪些指标"
        error={errors.message}
      >
        <textarea
          className={inputClass(!!errors.message)}
          rows={5}
          maxLength={800}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="例如：我们学校有 620 名学生，留守儿童占比 68%，希望引入 AI 学习陪伴与大学生远程结对；年度信息化预算约 ¥8 万。"
        />
        <p className="text-right text-xs text-ink-400">{message.length} / 800</p>
      </Field>

      <CheckboxRow id="biz-confirm" checked={confirm} onChange={setConfirm}>
        我确认所填信息真实有效，授权「悦语」商务团队与我联系并发送合作方案。
      </CheckboxRow>
      {errors._ && <p className="text-xs text-rose-500">{errors._}</p>}

      {state.kind === "error" && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
          {state.message}
        </div>
      )}

      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={state.kind === "submitting"}
          className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state.kind === "submitting" ? "提交中…" : "提交并预约首谈"}
        </button>
      </div>
    </form>
  );
}
