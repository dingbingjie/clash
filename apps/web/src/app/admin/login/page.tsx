import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "后台登录",
  robots: { index: false, follow: false },
};

/**
 * 演示账号提示是否在登录页显示。
 * 默认 false（生产、预发、QA 都关闭）；本地开发可设
 *   NEXT_PUBLIC_SHOW_DEMO_HINT=true
 * 显式打开。该面板从不展示密码，密码仅写在终端 .env.local。
 */
const SHOW_DEMO_HINT = process.env.NEXT_PUBLIC_SHOW_DEMO_HINT === "true";

export default async function AdminLoginPage(props: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await props.searchParams;
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-ink-50 via-white to-brand-50/40">
      <div className="container-page flex min-h-[calc(100vh-4rem)] items-center justify-center py-16">
        <div className="w-full max-w-md">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
              悦语 · 运营后台
            </span>
            <h1 className="heading-md mt-4 text-ink-900">请登录运营后台</h1>
            <p className="mt-2 text-sm text-ink-500">
              仅授权人员访问。所有操作均会写入审计日志。
            </p>
          </div>

          <LoginForm next={sp.next} />

          {SHOW_DEMO_HINT && (
            <div className="mt-8 rounded-xl border border-dashed border-ink-200 bg-white/80 p-4 text-xs leading-relaxed text-ink-500">
              <p className="font-semibold text-ink-700">本地演示账号</p>
              <table className="mt-2 w-full text-left font-mono">
                <tbody>
                  <Row u="admin" r="超级管理员（可读写全部）" />
                  <Row u="reviewer" r="审批员（申请/推荐码）" />
                  <Row u="business" r="商务（B 端 CRM）" />
                  <Row u="finance" r="财务（月报）" />
                  <Row u="auditor" r="审计（只读全部）" />
                </tbody>
              </table>
              <p className="mt-3 text-ink-400">
                密码请查看本地终端环境变量 <code>YUEYU_DEV_ADMIN_PASSWORD</code>，
                未设置时默认 <code>yueyu-dev-2026</code>（仅 dev 模式生效）。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ u, r }: { u: string; r: string }) {
  return (
    <tr>
      <td className="py-0.5 pr-3">
        <code className="rounded bg-ink-100 px-1.5 py-0.5">{u}</code>
      </td>
      <td className="py-0.5 text-ink-500">{r}</td>
    </tr>
  );
}
