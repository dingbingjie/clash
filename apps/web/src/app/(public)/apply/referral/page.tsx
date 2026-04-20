import type { Metadata } from "next";
import { ReferralForm } from "./ReferralForm";

export const metadata: Metadata = {
  title: "通道① 机构推荐码",
  description:
    "输入民政局 / 儿童福利院 / 寄宿学校 / 村儿童主任出具的推荐码，1 分钟内即时通过。",
};

export default function ReferralPage() {
  return (
    <section className="container-page py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <header>
          <p className="text-sm font-medium text-brand-700">通道 ① · 用时 ≤ 1 分钟</p>
          <h1 className="heading-lg mt-2 text-ink-900">机构推荐码</h1>
          <p className="mt-4 text-base leading-relaxed text-ink-500">
            适合：民政局 / 儿童福利院 / 寄宿学校 / 村儿童主任等机构已经覆盖的孩子。
            输入有效推荐码后<strong className="text-ink-700">立即通过</strong>认定，
            可全功能使用「悦语」，永久免费。
          </p>

          <div className="mt-8 surface-card p-5 sm:p-6">
            <p className="text-sm font-semibold text-ink-900">如何获取推荐码？</p>
            <ul className="mt-3 space-y-2.5 text-sm text-ink-600">
              <li className="flex gap-2.5">
                <Dot />向当地民政局未保办、村/居委会儿童主任索取
              </li>
              <li className="flex gap-2.5">
                <Dot />儿童福利院 / 寄宿学校可直接联系院长 / 校长
              </li>
              <li className="flex gap-2.5">
                <Dot />无推荐码？请直接走通道② 证件自助 或通道③ 困境承诺
              </li>
            </ul>
            <div className="mt-5 rounded-lg border border-dashed border-ink-200 bg-ink-50/60 p-3 text-xs text-ink-500">
              评委 / 体验用户可使用演示推荐码：
              <code className="ml-1 rounded bg-white px-1.5 py-0.5 font-mono text-ink-800">
                DEMO-CODE
              </code>
            </div>
          </div>
        </header>

        <ReferralForm />
      </div>
    </section>
  );
}

function Dot() {
  return (
    <span className="mt-2 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-400" />
  );
}
