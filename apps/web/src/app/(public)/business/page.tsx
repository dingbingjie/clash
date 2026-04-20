import type { Metadata } from "next";
import { BusinessInquiryForm } from "./BusinessInquiryForm";

export const metadata: Metadata = {
  title: "机构合作",
  description:
    "儿童福利院 / 寄宿学校 / 特教学校 / 民政 / 基金会 / 企业 CSR / 高校青年志愿者——7 类合作方案。",
};

const partners = [
  {
    tag: "儿童福利院 / 孤儿院",
    badge: "首单首选",
    price: "¥3,000 – 30,000 / 院 · 年",
    cycle: "1 – 3 个月",
    decision: "院长 / 民政主管",
    pitch:
      "为在册孤儿配置 AI 拍照辅导 + 大学生 1v1 结对。可作为民政局绩效证明材料，先免费试点 2 个月再决定。",
    accent: "from-brand-500 to-brand-700",
  },
  {
    tag: "农村寄宿制学校",
    badge: "规模最大",
    price: "¥5,000 – 50,000 / 校 · 年",
    cycle: "2 – 4 个月",
    decision: "校长 / 教务主任",
    pitch:
      "全国 10 万所寄宿学校，留守儿童占比普遍 50% 以上。让你的学校在乡村振兴数字化评估中拿分。",
    accent: "from-warm-500 to-warm-600",
  },
  {
    tag: "特殊教育学校",
    badge: "政策红利",
    price: "¥8,000 – 80,000 / 校 · 年",
    cycle: "约 6 个月（政府采购）",
    decision: "校长 / 教务主任 / 信息化负责人",
    pitch:
      "国家「十四五」特殊教育规划的落地工具，可纳入学校信息化采购预算。",
    accent: "from-emerald-500 to-emerald-700",
  },
  {
    tag: "民政 / 妇联 / 团委",
    badge: "终极目标",
    price: "¥50 – 300 万 / 项目",
    cycle: "12 个月+",
    decision: "民政局长 / 妇联主席 / 团委书记",
    pitch:
      "纳入地方「政府购买公益服务」专项预算；同步提供儿童主任数字化工作台，减负 + 上报一体化。",
    accent: "from-rose-500 to-rose-700",
  },
  {
    tag: "基金会（儿基 / 春蕾 / 爱佑）",
    badge: "资助主力",
    price: "¥50 – 500 万 / 年",
    cycle: "3 – 6 个月",
    decision: "项目官 / 理事会",
    pitch:
      "定向资助 N 个困境儿童 1 年服务费，每个受益孩子都有完整数据可追溯。比传统助学金多一个「服务」维度。",
    accent: "from-violet-500 to-violet-700",
  },
  {
    tag: "企业 CSR",
    badge: "ESG 友好",
    price: "¥10 – 100 万 / 年",
    cycle: "6 – 12 个月",
    decision: "CSR 部门负责人",
    pitch:
      "您的捐赠 1 元产生 5 元社会效益；可作为 ESG 报告案例、员工志愿者参与入口。",
    accent: "from-amber-500 to-amber-600",
  },
  {
    tag: "高校青年志愿者协会",
    badge: "志愿者来源",
    price: "合作置换 · 无费用",
    cycle: "1 – 2 个月",
    decision: "校团委青志部",
    pitch:
      "为贵校提供规模化志愿者服务平台；志愿者服务时长可换取国家认证志愿者证书、三好学生加分等。",
    accent: "from-teal-500 to-teal-600",
  },
];

export default function BusinessPage() {
  return (
    <>
      <section className="container-page pt-12 pb-6 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-brand-700">机构合作 · 罗宾汉模型「造血核心」</p>
          <h1 className="heading-lg mt-2 text-ink-900">
            您的每一笔付费，都在月报中明码标价地流向公益儿童
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ink-500">
            7 类合作方案，覆盖从孤儿院到政府购买、从基金会到高校志愿者的完整链路。
            合作起点低 ——「先试用 2 个月再决定」。
          </p>
        </div>
      </section>

      <section className="container-page section-y">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {partners.map((p) => (
            <div key={p.tag} className="surface-card relative flex flex-col p-6">
              <span
                className={`inline-flex w-fit items-center rounded-full bg-gradient-to-r ${p.accent} px-2.5 py-0.5 text-[11px] font-semibold text-white`}
              >
                {p.badge}
              </span>
              <p className="mt-4 text-lg font-semibold text-ink-900">{p.tag}</p>
              <dl className="mt-3 space-y-1 text-sm">
                <Row k="客单价" v={p.price} />
                <Row k="决策周期" v={p.cycle} />
                <Row k="决策人" v={p.decision} />
              </dl>
              <p className="mt-5 rounded-lg border border-ink-100 bg-ink-50/50 p-3 text-sm leading-relaxed text-ink-700">
                <span className="text-xs font-semibold text-ink-500">销售话术</span>
                <br />「{p.pitch}」
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink-50/60">
        <div className="container-page section-y" id="cases">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="text-sm font-medium text-brand-700">合作流程</p>
              <h2 className="heading-md mt-2 text-ink-900">
                4 周走完：从首谈到试点上线
              </h2>
              <ol className="mt-6 space-y-4">
                <Phase n={1} title="首谈与需求对齐" desc="30 分钟视频会，确认场景、受益儿童规模、关注指标" />
                <Phase n={2} title="试点方案与报价" desc="3 个工作日内提供试点合同模板（院版 / 校版 / 基金会版 / 政府版）" />
                <Phase n={3} title="试点签约 · 2 个月" desc="开通机构管理后台、培训老师 / 儿童主任 / 院长、绑定推荐码配额" />
                <Phase n={4} title="效果评估与续签" desc="月度 / 季度数据报告，正式合同含绩效条款与退出条款" />
              </ol>
            </div>

            <BusinessInquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-ink-700">
      <dt className="text-xs text-ink-500">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}

function Phase({
  n,
  title,
  desc,
}: {
  n: number;
  title: string;
  desc: string;
}) {
  return (
    <li className="flex gap-4">
      <span className="inline-flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
        {n}
      </span>
      <div>
        <p className="text-base font-semibold text-ink-900">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-500">{desc}</p>
      </div>
    </li>
  );
}
