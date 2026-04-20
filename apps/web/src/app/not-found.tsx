import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page py-24 text-center">
      <p className="text-sm font-medium text-brand-700">404</p>
      <h1 className="heading-lg mt-2 text-ink-900">您要找的页面不存在</h1>
      <p className="mt-4 text-base text-ink-500">
        可能是链接错误、页面已迁移，或月报暂未发布。
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          回到首页
        </Link>
        <Link
          href="/transparency"
          className="rounded-full border border-ink-200 px-5 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50"
        >
          查看公益月报
        </Link>
      </div>
    </section>
  );
}
