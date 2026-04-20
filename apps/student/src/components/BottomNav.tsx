"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "首页", icon: "🏠" },
  { href: "/capture", label: "拍题", icon: "📷" },
  { href: "/streak", label: "打卡", icon: "✨" },
  { href: "/profile", label: "我的", icon: "👶" },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md border-t border-ink-100 bg-white/95 backdrop-blur sm:max-w-lg">
      <ul className="grid grid-cols-4">
        {items.map((it) => {
          const active = it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                className={
                  "flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] " +
                  (active ? "text-brand-700" : "text-ink-500")
                }
              >
                <span className="text-xl leading-none">{it.icon}</span>
                <span>{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
