import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "申请公益身份",
  description:
    "三通道认定（机构推荐 / 证件自助 / 困境承诺），困境儿童公益身份永久有效。",
};

const channels = [
  {
    no: "①",
    href: "/apply/referral",
    title: "机构推荐码",
    time: "≤ 1 分钟",
    fit: "民政局 / 儿童福利院 / 寄宿学校 / 村儿童主任 已经覆盖的孩子",
    list: [
      "向机构索取推荐码（每个机构每月有配额）",
      "在表单中输入推荐码 → 即时通过",
      "全功能解锁，永久免费",
    ],
    tone: "brand",
  },
  {
    no: "②",
    href: "/apply/document",
    title: "证件自助",
    time: "1 – 3 个工作日",
    fit: "未被机构覆盖、但持有官方证件的孩子与家庭",
    list: [
      "上传任一即可：事实无人抚养认定书 / 低保 / 特困供养 / 父母外出证明 / 福利院在册",
      "AI 初审 + 人工抽核",
      "结果以短信通知，可申诉与复核",
    ],
    tone: "warm",
  },
  {
    no: "③",
    href: "/apply/pledge",
    title: "困境承诺",
    time: "≤ 1 分钟",
    fit: "突发失业、单亲、临时医疗困境等隐性困境家庭",
    list: [
      "在线签署《家庭实际困难承诺书》",
      "立即获得公益身份",
      "进入 5%–10% 抽核池（仅电话/视频回访，不上门）",
    ],
    tone: "emerald",
  },
] as const;

export default function ApplyIndexPage() {
  return (
    <>
      <section className="container-page pt-12 pb-6 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-brand-700">公益身份申请 · 三通道任选其一</p>
          <h1 className="heading-lg mt-3 text-ink-900">
            我们尊重国家已经有的认定，不做"裁判员"
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ink-500">
            <strong className="text-ink-700">公益身份永久有效</strong>，认定信息严格保密，大学生志愿者与老师均不可见。
            通过认定后，孩子将与付费用户使用<strong className="text-ink-700">完全一致</strong>的功能 ——
            没有广告、没有降级、没有"二等用户"标签。
          </p>
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="grid gap-5 lg:grid-cols-3">
          {channels.map((c) => (
            <Link
              key={c.no}
              href={c.href}
              className="group surface-card relative flex h-full flex-col p-6 transition-transform hover:-translate-y-0.5"
            >
              <Badge tone={c.tone}>通道 {c.no} · 用时 {c.time}</Badge>
              <p className="mt-4 text-2xl font-semibold text-ink-900">{c.title}</p>
              <p className="mt-2 text-sm text-ink-500">适合：{c.fit}</p>
              <ul className="mt-5 space-y-2.5 text-sm text-ink-700">
                {c.list.map((it, i) => (
                  <li key={i} className="flex gap-3">
                    <Step n={i + 1} tone={c.tone} />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-auto pt-6 text-sm font-medium text-brand-700 group-hover:underline">
                进入申请 →
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-12 surface-card p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-ink-900">
            您可能还想了解
          </h2>
          <div className="mt-4 grid gap-6 md:grid-cols-3 text-sm text-ink-600">
            <div>
              <p className="font-medium text-ink-800">如何"防止误判"？</p>
              <p className="mt-2 leading-relaxed">
                我们设有 48 小时响应的「申诉与复核」通道，专人轻量电话沟通，不上门、不公开。
                <strong className="text-ink-700">公益项目宁可错放，不可错杀。</strong>
              </p>
            </div>
            <div>
              <p className="font-medium text-ink-800">公益身份会过期吗？</p>
              <p className="mt-2 leading-relaxed">
                不会。公益身份永久有效。我们不做"免费 N 个月"再悄悄收费这种事。
              </p>
            </div>
            <div>
              <p className="font-medium text-ink-800">孩子的信息会被谁看到？</p>
              <p className="mt-2 leading-relaxed">
                认定信息<strong className="text-ink-700">服务端加密</strong>，大学生志愿者 / 老师 / 学校均不可见，更不会被卖给第三方。
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Badge({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "brand" | "warm" | "emerald";
}) {
  const tones = {
    brand: "bg-brand-50 text-brand-700 border-brand-100",
    warm: "bg-warm-50 text-warm-600 border-warm-100",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
  } as const;
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

function Step({ n, tone }: { n: number; tone: "brand" | "warm" | "emerald" }) {
  const tones = {
    brand: "bg-brand-100 text-brand-700",
    warm: "bg-warm-100 text-warm-600",
    emerald: "bg-emerald-100 text-emerald-700",
  } as const;
  return (
    <span
      className={`inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${tones[tone]}`}
    >
      {n}
    </span>
  );
}
