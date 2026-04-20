import Link from "next/link";
import { KpiCards } from "@/components/KpiCards";
import { getKpiSnapshot } from "@/lib/data/repository";
import { site } from "@/lib/site";

export const revalidate = 60;

export default async function HomePage() {
  const kpi = await getKpiSnapshot();

  return (
    <>
      <Hero />
      <KpiSection kpiUpdatedAt={kpi.updatedAt}>
        <KpiCards kpi={kpi} />
      </KpiSection>
      <RobinHoodSection />
      <ProductPreviewSection />
      <ChannelSection />
      <TrustSection />
      <CtaBand />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/2 h-[480px] w-[860px] -translate-x-1/2 rounded-full bg-gradient-to-b from-brand-100/80 via-warm-50/40 to-transparent blur-3xl" />
      </div>
      <div className="container-page pt-16 pb-12 lg:pt-24 lg:pb-16">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse" />
            罗宾汉模型 · 公益账户结构性独立
          </span>
          <h1 className="heading-xl mt-6 text-ink-900">
            让付得起的人付费，
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-brand-600 to-warm-500 bg-clip-text text-transparent">
              让付不起的人免费
            </span>
            。
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-ink-500">
            {site.fullName}——为<strong className="text-ink-700">远离父母的孩子</strong>做的 AI 学习陪伴 + 大学生 1v1 远程结对。
            留守儿童、事实无人抚养儿童、孤儿院儿童享有与付费用户<strong className="text-ink-700">完全一致</strong>的功能 ——
            没有广告、没有降级、没有"二等用户"标签。
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/apply"
              className="group inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-transform hover:scale-[1.02] hover:bg-brand-700"
            >
              为孩子申请公益身份 · 1 分钟
              <span aria-hidden>→</span>
            </Link>
            <Link
              href="/business"
              className="rounded-full border border-ink-200 bg-white px-6 py-3 text-sm font-medium text-ink-700 hover:bg-ink-50"
            >
              机构 / 基金会合作
            </Link>
          </div>
          <p className="mt-5 text-xs text-ink-400">
            即使公司倒闭，公益账户余额会托管给基金会，确保已认定的公益用户继续免费使用 ≥ 12 个月。这条已写进《用户协议》。
          </p>
        </div>
      </div>
    </section>
  );
}

function KpiSection({
  children,
  kpiUpdatedAt,
}: {
  children: React.ReactNode;
  kpiUpdatedAt: string;
}) {
  return (
    <section className="container-page section-y">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="text-sm font-medium text-brand-700">实时数据看板</p>
          <h2 className="heading-md mt-2 text-ink-900">
            每一笔机构付费如何流向公益儿童，明码标价
          </h2>
        </div>
        <span className="hidden text-xs text-ink-400 sm:inline">
          更新于 {new Date(kpiUpdatedAt).toLocaleString("zh-CN", { hour12: false })}
        </span>
      </div>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function RobinHoodSection() {
  return (
    <section className="bg-ink-50/60">
      <div className="container-page section-y">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="text-sm font-medium text-brand-700">罗宾汉模型</p>
            <h2 className="heading-lg mt-2 text-ink-900">
              不靠捐款活，也不靠烧钱补贴
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-500">
              我们的钱来自留守儿童父母订阅、孤儿院 / 寄宿学校席位、基金会专项与政府购买服务，
              服务对象的绝大部分是困境儿童。这种模式叫 <strong className="text-ink-700">社会企业</strong>，
              是国际公认的高效公益模式 ——「让真正需要的孩子不被钱挡在门外」。
            </p>

            <ul className="mt-6 space-y-3 text-sm text-ink-700">
              <li className="flex gap-3">
                <Check />单个公益儿童月均成本约 ¥23–48（LLM + OCR + 志愿者津贴 + 服务器分摊）
              </li>
              <li className="flex gap-3">
                <Check />1 份基金会专项 ¥50 万 ≈ 覆盖 870–1810 个困境儿童/年
              </li>
              <li className="flex gap-3">
                <Check />Y1 收入覆盖成本率目标 ≥ 110%；Y3 ≥ 150%
              </li>
            </ul>
          </div>

          <RobinHoodFlow />
        </div>
      </div>
    </section>
  );
}

function RobinHoodFlow() {
  const left = [
    { tag: "💛", title: "留守儿童父母订阅", price: "¥39 – 99 / 月" },
    { tag: "🏫", title: "寄宿学校 / 孤儿院", price: "¥3,000 – 30,000 / 年" },
    { tag: "🏛", title: "民政 / 政府购买", price: "¥10 – 300 万 / 项目" },
    { tag: "🤝", title: "基金会 · 企业 CSR", price: "¥50 – 500 万 / 年" },
  ];
  const right = [
    { tag: "🎁", title: "留守儿童（主体）", price: "父母付费 / 配捐免费" },
    { tag: "🏠", title: "孤儿院儿童", price: "永久免费 · 完整功能" },
    { tag: "🕯", title: "事实无人抚养儿童", price: "永久免费 · 完整功能" },
  ];
  return (
    <div className="surface-card p-6 lg:p-8">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="space-y-3">
          {left.map((it) => (
            <div
              key={it.title}
              className="rounded-xl border border-ink-100 bg-white p-3.5"
            >
              <p className="text-sm font-medium text-ink-900">
                <span className="mr-1.5">{it.tag}</span>
                {it.title}
              </p>
              <p className="mt-1 text-xs text-ink-500">{it.price}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center gap-2 px-1 text-brand-600">
          <Arrow />
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700">
            资金流
          </span>
          <Arrow />
          <Arrow />
          <Arrow />
        </div>
        <div className="space-y-3">
          {right.map((it) => (
            <div
              key={it.title}
              className="rounded-xl border border-warm-100 bg-warm-50/60 p-3.5"
            >
              <p className="text-sm font-medium text-ink-900">
                <span className="mr-1.5">{it.tag}</span>
                {it.title}
              </p>
              <p className="mt-1 text-xs text-ink-600">{it.price}</p>
            </div>
          ))}
          <div className="rounded-xl border border-dashed border-ink-200 p-3.5 text-center text-xs text-ink-500">
            所有收入 20% 强制进独立公益账户
          </div>
        </div>
      </div>
    </div>
  );
}

function Arrow() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M5 12H19M19 12L13 6M19 12L13 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProductPreviewSection() {
  const modules = [
    {
      tag: "核心能力",
      title: "AI 拍照辅导",
      desc: "拍题 → OCR 识题 → 大模型启发式讲解（绝不直接给答案）。全科覆盖小学 1 – 初中 3 语数英。",
      accent: "from-brand-500 to-brand-700",
    },
    {
      tag: "差异化护城河",
      title: "大学生 1v1 远程结对",
      desc: "与高校青年志愿者协会合作，每周 1–2 次语音 / 视频通话，全程实名 + 背调 + 录像。",
      accent: "from-warm-500 to-warm-600",
    },
    {
      tag: "留守家庭付费核心",
      title: "父母远程连接",
      desc: "父母 App 端每日看到孩子学习日报；AI 辅助生成「今晚和孩子聊什么」话题，让远方爱不缺席。",
      accent: "from-emerald-500 to-emerald-700",
    },
  ];

  return (
    <section className="container-page section-y">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium text-brand-700">产品矩阵 · 真正能帮到孩子的工具</p>
        <h2 className="heading-lg mt-2 text-ink-900">
          全国 640 万留守儿童 + 34 万事实无人抚养儿童
        </h2>
        <p className="mt-4 text-base leading-relaxed text-ink-500">
          他们的父母不在身边、作业没人辅导、情绪无处倾诉。
          我们用<strong className="text-ink-700"> AI 学习陪伴 + 大学生 1v1 远程结对 + 父母远程连接</strong>
          三件事，把「远离父母」对孩子的伤害降到最低。
        </p>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {modules.map((m) => (
          <div
            key={m.title}
            className="group surface-card relative flex h-full flex-col overflow-hidden p-6"
          >
            <span
              className={`inline-flex w-fit items-center rounded-full bg-gradient-to-r ${m.accent} px-2.5 py-0.5 text-[11px] font-semibold text-white`}
            >
              {m.tag}
            </span>
            <p className="mt-4 text-xl font-semibold text-ink-900">{m.title}</p>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-500">{m.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ChannelSection() {
  const channels = [
    {
      no: "①",
      title: "机构推荐码",
      time: "≤ 1 分钟",
      desc: "民政局 / 儿童福利院 / 寄宿学校 / 村儿童主任 出具的推荐码，输入即时通过。",
      href: "/apply/referral",
      cta: "我有推荐码",
      accent: "from-brand-500 to-brand-700",
    },
    {
      no: "②",
      title: "证件自助",
      time: "1 – 3 个工作日",
      desc: "上传任一：事实无人抚养认定书 / 低保 / 特困供养 / 父母外出务工证明 / 福利院在册证明。",
      href: "/apply/document",
      cta: "我有证件",
      accent: "from-warm-500 to-warm-600",
    },
    {
      no: "③",
      title: "困境承诺",
      time: "≤ 1 分钟",
      desc: "在线签署《家庭实际困难承诺书》，立即获得公益身份；进入 5%–10% 抽核池。",
      href: "/apply/pledge",
      cta: "家庭暂时困难",
      accent: "from-emerald-500 to-emerald-700",
    },
  ];

  return (
    <section className="container-page section-y">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-medium text-brand-700">三通道认定</p>
        <h2 className="heading-lg mt-2 text-ink-900">
          我们尊重国家已经有的认定，不做"裁判员"
        </h2>
        <p className="mt-4 text-base leading-relaxed text-ink-500">
          公益身份永久有效，认定信息严格保密，大学生志愿者与老师均不可见。公益用户界面不出现任何付费按钮、广告、续费弹窗。
        </p>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {channels.map((c) => (
          <Link
            key={c.no}
            href={c.href}
            className="group surface-card relative overflow-hidden p-6 transition-transform hover:-translate-y-0.5"
          >
            <span
              className={`absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${c.accent} text-base font-semibold text-white`}
            >
              {c.no}
            </span>
            <p className="text-sm text-ink-500">通道 · 用时 {c.time}</p>
            <p className="mt-1 text-xl font-semibold text-ink-900">{c.title}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink-500">{c.desc}</p>
            <p className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 group-hover:gap-2.5">
              {c.cta} <span aria-hidden>→</span>
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function TrustSection() {
  const items = [
    {
      title: "永远不展示广告",
      desc: "公益用户与自费用户界面完全一致，绝无任何形式广告、续费弹窗、升级提示。",
    },
    {
      title: "永远不卖儿童数据",
      desc: "任何金额、任何第三方都不出售；儿童音频 / 视频 / 照片 AES-256 加密，KMS 密钥分离。",
    },
    {
      title: "永远不让 AI 直接给答案",
      desc: "只做启发式讲解（教育部明确要求）；未成年人专用提示词模板 + 内容安全双过滤。",
    },
    {
      title: "公益账户结构性独立",
      desc: "即使公司倒闭，公益账户余额由基金会托管，已认定儿童继续免费使用 ≥ 12 个月。",
    },
  ];

  return (
    <section className="bg-ink-50/60">
      <div className="container-page section-y">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-brand-700">伦理底线</p>
          <h2 className="heading-lg mt-2 text-ink-900">
            8 条铁律 · 写进《产品伦理白皮书》
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-500">
            面对未成年人 + 困境儿童双重敏感群体，我们比任何时候都更克制。
            <strong className="text-ink-700">公益项目宁可错放，不可错杀</strong>；宁可少赚，不可越线。
          </p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {items.map((it) => (
            <div key={it.title} className="surface-card p-6">
              <div className="flex items-center gap-2">
                <Check />
                <p className="text-base font-semibold text-ink-900">{it.title}</p>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-500">{it.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/ethics"
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            阅读完整《产品伦理白皮书》 →
          </Link>
        </div>
      </div>
    </section>
  );
}

function CtaBand() {
  return (
    <section className="container-page section-y">
      <div className="surface-card relative overflow-hidden bg-gradient-to-br from-brand-600 to-brand-800 p-8 text-white sm:p-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 className="heading-md text-white">
              我们正在寻找愿意「用商业养公益」的合作方
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              儿童福利院、寄宿学校、民政 / 妇联 / 团委、企业 CSR、基金会、高校青年志愿者协会 ——
              每一份付费都会在月报中明码标价地流向公益儿童。
              我们让您的每 1 元产生 5 元社会效益，每个受益孩子都有完整数据可追溯。
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-stretch">
            <Link
              href="/business"
              className="rounded-full bg-white px-6 py-3 text-center text-sm font-semibold text-brand-700 hover:bg-white/95"
            >
              查看机构合作方案
            </Link>
            <Link
              href="/transparency"
              className="rounded-full border border-white/30 px-6 py-3 text-center text-sm font-medium text-white hover:bg-white/10"
            >
              查看公益月报
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Check() {
  return (
    <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
        <path
          d="M5 12L10 17L19 7"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
