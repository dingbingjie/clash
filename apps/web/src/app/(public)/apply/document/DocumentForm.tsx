"use client";

import { useEffect, useRef, useState } from "react";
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

type DocType =
  | ""
  | "fact_orphan_cert"
  | "institution_proof"
  | "dibao"
  | "tekun"
  | "poverty_record"
  | "disability"
  | "major_illness"
  | "parents_away"
  | "other";

interface UploadedFile {
  url: string;
  filename: string;
  storagePath?: string;
  uploadedAt: number;
}

type SubmitState =
  | { kind: "idle" }
  | { kind: "submitting" }
  | {
      kind: "success";
      data: { applicationId: string; status: "pending_review"; message: string };
    }
  | { kind: "error"; message: string };

const docOptions: { v: Exclude<DocType, "">; label: string }[] = [
  { v: "fact_orphan_cert", label: "事实无人抚养儿童认定书" },
  { v: "institution_proof", label: "儿童福利机构在册证明" },
  { v: "dibao", label: "低保证" },
  { v: "tekun", label: "特困人员救助供养证" },
  { v: "poverty_record", label: "建档立卡 / 边缘户证明" },
  { v: "parents_away", label: "父母外出务工证明" },
  { v: "disability", label: "残疾人证（家庭）" },
  { v: "major_illness", label: "大病诊断书 + 医保结算单" },
  { v: "other", label: "其他（附说明）" },
];

export function DocumentForm() {
  const [base, setBase] = useState<ChildAndGuardianValues>(initialChildGuardian);
  const [docType, setDocType] = useState<DocType>("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [remark, setRemark] = useState("");
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<SubmitState>({ kind: "idle" });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  /** GET /api/upload/session 领取，与 IP 绑定 */
  const [uploadSessionId, setUploadSessionId] = useState<string | null>(null);
  const [sessionStatus, setSessionStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/upload/session");
        const j = (await r.json()) as { ok?: boolean; uploadSessionId?: string; error?: string };
        if (cancelled) return;
        if (r.ok && j.ok && j.uploadSessionId) {
          setUploadSessionId(j.uploadSessionId);
          setSessionStatus("ready");
        } else {
          setSessionStatus("error");
          setUploadError(j.error ?? "无法准备上传通道");
        }
      } catch {
        if (!cancelled) {
          setSessionStatus("error");
          setUploadError("无法准备上传通道，请刷新页面");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function setField<K extends keyof ChildAndGuardianValues>(
    k: K,
    v: ChildAndGuardianValues[K]
  ) {
    setBase((p) => ({ ...p, [k]: v }));
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const list = Array.from(e.target.files ?? []);
    if (list.length === 0) return;
    if (sessionStatus !== "ready" || !uploadSessionId) {
      setUploadError("上传通道未就绪，请稍候或刷新页面");
      return;
    }
    if (files.length + list.length > 6) {
      setUploadError("最多上传 6 张证件照片");
      return;
    }
    setUploadError(null);
    setUploading(true);
    try {
      for (const f of list) {
        const fd = new FormData();
        fd.append("uploadSessionId", uploadSessionId);
        fd.append("file", f);
        const r = await fetch("/api/upload", { method: "POST", body: fd });
        const j = await r.json();
        if (!r.ok || !j.ok) {
          setUploadError(j.error ?? "上传失败");
          if (r.status === 401) {
            setSessionStatus("error");
            setUploadSessionId(null);
          }
          break;
        }
        setFiles((prev) => [
          ...prev,
          {
            url: j.url,
            filename: f.name,
            storagePath: j.storagePath,
            uploadedAt: Date.now(),
          },
        ]);
      }
    } catch {
      setUploadError("上传异常，请重试");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function removeFile(idx: number) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setState({ kind: "submitting" });
    const payload = {
      channel: "document" as const,
      ...base,
      childAgeMonths: Number(base.childAgeMonths),
      documentType: docType || undefined,
      documentUrls: files.map((f) => f.url),
      remark: remark || undefined,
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
        <FormSectionTitle title="证件信息" />
        <Field label="证件类型" required error={errors.documentType}>
          <select
            className={inputClass(!!errors.documentType)}
            value={docType}
            onChange={(e) => setDocType(e.target.value as DocType)}
          >
            <option value="">请选择</option>
            {docOptions.map((d) => (
              <option key={d.v} value={d.v}>
                {d.label}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label="上传证件照片或扫描件"
          required
          hint="支持 JPG / PNG / WebP / PDF，单文件 ≤ 8MB，最多 6 张"
          error={errors.documentUrls ?? uploadError ?? undefined}
        >
          <div className="rounded-lg border border-dashed border-ink-200 bg-ink-50/40 p-4">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              multiple
              onChange={handleUpload}
              className="hidden"
              id="upload"
              disabled={sessionStatus !== "ready" || uploading}
            />
            <label
              htmlFor="upload"
              className={`inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-medium text-ink-800 shadow-sm ring-1 ring-ink-200 ${
                sessionStatus === "ready" && !uploading
                  ? "cursor-pointer hover:ring-brand-300"
                  : "cursor-not-allowed opacity-60"
              }`}
            >
              {sessionStatus === "loading"
                ? "准备上传通道…"
                : sessionStatus === "error"
                  ? "上传不可用"
                  : uploading
                    ? "上传中…"
                    : "选择文件"}
            </label>
            <p className="mt-2 text-xs text-ink-500">
              已上传 {files.length} / 6 个文件
            </p>
            {files.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {files.map((f, i) => (
                  <li
                    key={f.uploadedAt}
                    className="flex items-center justify-between rounded-md border border-ink-100 bg-white px-3 py-1.5 text-xs text-ink-700"
                  >
                    <span className="truncate" title={f.filename}>
                      ✓ {f.filename}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      className="ml-3 text-ink-400 hover:text-rose-500"
                    >
                      移除
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Field>

        <Field label="补充说明（可选）" htmlFor="remark" error={errors.remark}>
          <textarea
            id="remark"
            className={inputClass(!!errors.remark)}
            rows={3}
            maxLength={500}
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="如证件核发单位、紧急联系方式等"
          />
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
        <FormSectionTitle title="协议确认" />
        <CheckboxRow
          id="dac-privacy"
          checked={acceptPrivacy}
          onChange={setAcceptPrivacy}
        >
          我已阅读并同意《用户隐私协议》：上传证件加密存储于私有桶，通过认定后 90 天内自动删除原件，仅保留结构化结论。
        </CheckboxRow>
        <CheckboxRow id="dac-terms" checked={acceptTerms} onChange={setAcceptTerms}>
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
        <p className="text-xs text-ink-400">提交后 1–3 个工作日内出结果</p>
        <button
          type="submit"
          disabled={state.kind === "submitting"}
          className="rounded-full bg-warm-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-warm-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state.kind === "submitting" ? "提交中…" : "提交申请"}
        </button>
      </div>
    </form>
  );
}
