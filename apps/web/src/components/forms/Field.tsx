"use client";

import { cn } from "@/lib/cn";
import { ReactNode } from "react";

interface FieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}

export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
  className,
}: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="text-sm font-medium text-ink-800"
      >
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink-400">{hint}</p>}
      {error && <p className="text-xs text-rose-500">{error}</p>}
    </div>
  );
}

const baseInput =
  "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-ink-900 outline-none transition-colors placeholder:text-ink-400 focus:ring-2 focus:ring-brand-200";

export function inputClass(invalid?: boolean) {
  return cn(
    baseInput,
    invalid
      ? "border-rose-300 focus:border-rose-400"
      : "border-ink-200 focus:border-brand-400"
  );
}

export function FormSectionTitle({
  title,
  desc,
}: {
  title: string;
  desc?: string;
}) {
  return (
    <div className="border-b border-ink-100 pb-3">
      <p className="text-base font-semibold text-ink-900">{title}</p>
      {desc && <p className="mt-1 text-xs text-ink-500">{desc}</p>}
    </div>
  );
}

export function CheckboxRow({
  id,
  checked,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-ink-100 bg-ink-50/40 p-3 text-sm text-ink-700 hover:border-brand-200"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 flex-shrink-0 accent-brand-600"
      />
      <span className="leading-relaxed">{children}</span>
    </label>
  );
}
