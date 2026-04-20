import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AdminShell } from "@/components/admin/AdminShell";
import { SESSION_COOKIE, verifySession } from "@/lib/admin/session";

export const metadata: Metadata = {
  title: { default: "运营后台", template: "%s · 悦语后台" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await cookies();
  const session = await verifySession(store.get(SESSION_COOKIE)?.value);

  // 登录 / 登出页不套后台壳
  // /admin/login 由子页面自己渲染；这里仅当已登录时渲染 shell。
  if (!session) {
    return <>{children}</>;
  }

  return <AdminShell session={session}>{children}</AdminShell>;
}
