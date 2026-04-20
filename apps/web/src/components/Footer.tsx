import Link from "next/link";
import { site } from "@/lib/site";

const footerCols = [
  {
    title: "用户",
    links: [
      { href: "/apply", label: "申请公益身份" },
      { href: "/apply/referral", label: "通道① 机构推荐码" },
      { href: "/apply/document", label: "通道② 证件自助" },
      { href: "/apply/pledge", label: "通道③ 困境承诺" },
    ],
  },
  {
    title: "机构 / 资助方",
    links: [
      { href: "/business", label: "合作方案" },
      { href: "/business#cases", label: "合作流程" },
      { href: "/transparency", label: "公益账户透明" },
    ],
  },
  {
    title: "信任与合规",
    links: [
      { href: "/ethics", label: "8 条伦理铁律" },
      { href: "/transparency", label: "月度公益月报" },
      { href: "/about", label: "团队与顾问" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-100 bg-ink-50/60">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="text-base font-semibold text-ink-900">
              {site.fullName}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-500">
              {site.tagline}。我们不是商业 App 顺带做点公益，而是一个以公益为目的、用商业手段保证可持续的社会企业。
            </p>
            <p className="mt-4 text-xs text-ink-400">
              手册版本 {site.manualVersion} · 更新于 {site.manualUpdatedAt}
            </p>
          </div>

          {footerCols.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                {col.title}
              </p>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-ink-600 hover:text-brand-700"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-ink-100 pt-6 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. 公益账户结构性独立，受第三方会计师事务所审计。
          </p>
          <p className="flex items-center gap-3">
            <a href={`mailto:${site.contactEmail}`} className="hover:text-ink-700">
              {site.contactEmail}
            </a>
            <span aria-hidden>·</span>
            <span>{site.beian}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
