"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { canAccess, roleLabel, type AdminSection } from "@/lib/admin/roles";
import type { AdminSession } from "@/lib/admin/session";
import { cn } from "@/lib/cn";

const menu: {
  section: AdminSection;
  href: string;
  label: string;
  icon: React.ReactNode;
}[] = [
  { section: "dashboard", href: "/admin", label: "仪表盘", icon: <IconGauge /> },
  {
    section: "applications",
    href: "/admin/applications",
    label: "公益申请",
    icon: <IconInbox />,
  },
  {
    section: "referral",
    href: "/admin/referral-codes",
    label: "推荐码",
    icon: <IconKey />,
  },
  {
    section: "business",
    href: "/admin/business",
    label: "B 端 CRM",
    icon: <IconFunnel />,
  },
  {
    section: "finance",
    href: "/admin/finance",
    label: "月报录入",
    icon: <IconDoc />,
  },
  {
    section: "audit",
    href: "/admin/audit",
    label: "审计日志",
    icon: <IconShield />,
  },
];

export function AdminShell({
  session,
  children,
}: {
  session: AdminSession;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const visible = menu.filter((m) => canAccess(session.role, m.section));

  return (
    <div className="min-h-screen bg-ink-50/60">
      {/* Topbar */}
      <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/85 backdrop-blur-md">
        <div className="flex h-14 items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden rounded-md p-1.5 text-ink-600 hover:bg-ink-50"
              onClick={() => setOpen((v) => !v)}
              aria-label="菜单"
            >
              <IconMenu />
            </button>
            <Link href="/admin" className="flex items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 12C4 8 7 5 11 5C15 5 18 8 18 12C18 15 15 18 12 18"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="text-sm font-semibold text-ink-900">悦语 · 运营后台</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden sm:inline text-xs text-ink-500 hover:text-brand-700"
            >
              ← 返回官网
            </Link>
            <div className="flex items-center gap-2 rounded-full border border-ink-100 bg-ink-50 px-3 py-1">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[10px] font-semibold text-white">
                {session.username.slice(0, 1).toUpperCase()}
              </span>
              <span className="text-xs text-ink-700">{session.username}</span>
              <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-medium text-brand-700">
                {roleLabel[session.role]}
              </span>
            </div>
            <a
              href="/admin/logout"
              className="rounded-md border border-ink-200 px-2.5 py-1 text-xs text-ink-600 hover:bg-ink-50"
            >
              退出
            </a>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-14 left-0 z-20 w-60 flex-shrink-0 border-r border-ink-100 bg-white transition-transform lg:static lg:inset-auto lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          )}
        >
          <nav className="flex flex-col gap-0.5 p-3">
            {visible.map((m) => {
              const active =
                m.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(m.href);
              return (
                <Link
                  key={m.href}
                  href={m.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-5 w-5 flex-shrink-0 items-center justify-center",
                      active ? "text-brand-600" : "text-ink-400"
                    )}
                  >
                    {m.icon}
                  </span>
                  {m.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto px-3 pb-4 pt-3 text-[11px] leading-relaxed text-ink-400">
            <p>所有写操作都会写入审计日志。</p>
            <p className="mt-1">当前角色：{roleLabel[session.role]}</p>
          </div>
        </aside>

        {/* Main */}
        <main className="min-h-[calc(100vh-3.5rem)] flex-1 px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

/* ────────── icons ────────── */
function IconMenu() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M4 7H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M4 12H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M4 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function IconGauge() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 3a9 9 0 1 0 9 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 12L16 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </svg>
  );
}
function IconInbox() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M4 13L6 5H18L20 13" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M4 13V19H20V13H15L13 16H11L9 13H4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function IconKey() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="8" cy="15" r="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 13L20 3M17 6L20 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function IconFunnel() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M4 4H20L14 12V20L10 18V12L4 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
function IconDoc() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M6 3H14L18 7V21H6V3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 3V7H18" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9 12H15M9 16H13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
function IconShield() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 3L4 6V12C4 17 8 20 12 21C16 20 20 17 20 12V6L12 3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
