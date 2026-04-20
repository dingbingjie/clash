"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Field, inputClass } from "@/components/forms/Field";

interface Props {
  next?: string;
}

export function LoginForm({ next }: Props) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        setError(j.error ?? "登录失败");
        setSubmitting(false);
        return;
      }
      const target = next && next.startsWith("/admin") ? next : "/admin";
      router.push(target);
      router.refresh();
    } catch {
      setError("网络异常，请稍后重试");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="surface-card mt-8 flex flex-col gap-5 p-6 sm:p-8" noValidate>
      <Field label="用户名" htmlFor="username" required>
        <input
          id="username"
          className={inputClass()}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          autoFocus
        />
      </Field>
      <Field label="密码" htmlFor="password" required>
        <input
          id="password"
          type="password"
          className={inputClass()}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
      </Field>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "登录中…" : "登录"}
      </button>
    </form>
  );
}
