import type { Metadata } from "next";
import { PledgeForm } from "./PledgeForm";

export const metadata: Metadata = {
  title: "通道③ 困境承诺",
  description:
    "在线签署《家庭实际困难承诺书》，立即获得公益身份；进入 5%–10% 抽核池。",
};

export default function PledgePage() {
  return (
    <section className="container-page py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <header>
          <p className="text-sm font-medium text-emerald-700">通道 ③ · 用时 ≤ 1 分钟</p>
          <h1 className="heading-lg mt-2 text-ink-900">困境承诺</h1>
          <p className="mt-4 text-base leading-relaxed text-ink-500">
            适合：突发失业、单亲、父母外出后监护临时中断、大病等隐性困境家庭。
            在线签署《家庭实际困难承诺书》后<strong className="text-ink-700">立即获得公益身份</strong>，
            孩子可即时使用全部功能；为保证公平，您将进入 5%–10% 抽核池。
          </p>

          <div className="mt-8 surface-card p-5 sm:p-6">
            <p className="text-sm font-semibold text-ink-900">关于"抽核"</p>
            <ul className="mt-3 space-y-2.5 text-sm text-ink-600">
              <li className="flex gap-2.5">
                <Dot />抽核率 5%–10%；中签后由专人轻量电话或视频沟通
              </li>
              <li className="flex gap-2.5">
                <Dot /><strong className="text-ink-800">不上门、不公开、不通知亲属</strong>
              </li>
              <li className="flex gap-2.5">
                <Dot />抽核结果以短信通知，可申诉与复核（48 小时响应）
              </li>
            </ul>
          </div>

          <div className="mt-6 rounded-lg border border-rose-200 bg-rose-50/60 p-4 text-xs leading-relaxed text-rose-700">
            <strong className="font-semibold">法律责任提示：</strong>
            您所提交的承诺信息具有<strong className="font-semibold">法律效应</strong>。
            如经核查发现虚假陈述，我们将依法追究责任、撤销公益身份并扣减信用积分；情节严重者将永久禁止申请。
            <br />
            我们接受 1%–3% 的"漏洞成本"——
            相对于错杀真困境家庭而言极小的代价。<strong className="font-semibold">公益项目宁可错放，不可错杀。</strong>
          </div>
        </header>

        <PledgeForm />
      </div>
    </section>
  );
}

function Dot() {
  return (
    <span className="mt-2 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-500" />
  );
}
