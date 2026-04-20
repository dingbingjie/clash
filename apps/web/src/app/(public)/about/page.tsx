import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "关于我们",
  description: site.description,
};

const milestones = [
  { tag: "Y1 (2026)", goal: "公益儿童 2,500 · 留守儿童家庭 1,000 · 机构 / 基金会 30 家" },
  { tag: "Y2 (2027)", goal: "公益儿童 12,000 · 留守儿童家庭 6,000 · 机构 / 基金会 150 家" },
  { tag: "Y3 (2028)", goal: "公益儿童 40,000 · 留守儿童家庭 20,000 · 进入 3 省地方政府采购名录" },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-page pt-12 pb-6 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-medium text-brand-700">关于「悦语」</p>
          <h1 className="heading-lg mt-2 text-ink-900">
            一家以公益为目的、用商业手段保证可持续的社会企业
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ink-500">
            全国约有 640 万留守儿童、34 万事实无人抚养儿童、5.8 万机构孤儿——
            他们的父母不在身边、作业没人辅导、情绪无处倾诉。
            我们用 AI 学习陪伴 + 大学生 1v1 远程结对 + 父母远程连接 三件事，
            把「远离父母」对孩子的伤害降到最低。
          </p>
        </div>
      </section>

      <section className="container-page section-y">
        <div className="grid gap-6 md:grid-cols-3">
          <Card title="我们的使命">
            让付得起的人付费，让付不起的人免费，让真正需要的孩子不被钱挡在门外。
          </Card>
          <Card title="我们的方法">
            罗宾汉模型：留守家庭 / 机构 / 基金会付费 → 公益账户 → 困境儿童永久免费。
            每月透明月报；每年第三方审计；公益账户结构性独立。
          </Card>
          <Card title="我们的边界">
            只做学习陪伴，不做心理诊断；AI 启发式讲解，不直接给答案；大学生志愿者必须实名 + 背调 + 录像；
            数据真实性高于一切。
          </Card>
        </div>
      </section>

      <section className="bg-ink-50/60">
        <div className="container-page section-y">
          <h2 className="heading-md text-ink-900">三年里程碑</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-500">
            我们承诺：每月在《公益月报》中公开 KPI 进度，作为对所有机构付费方、基金会、监督机构与家长的真实承诺。
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {milestones.map((m) => (
              <div key={m.tag} className="surface-card p-6">
                <p className="text-sm font-semibold text-brand-700">{m.tag}</p>
                <p className="mt-2 text-base text-ink-800">{m.goal}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page section-y">
        <div className="surface-card flex flex-col gap-4 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="heading-md text-ink-900">想加入或建议我们？</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">
              我们正在寻找：公益领域顾问、儿童教育 / 心理专家、大学生志愿者、儿童主任合作伙伴、设计师、客服。
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={`mailto:${site.contactEmail}`}
              className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              {site.contactEmail}
            </a>
            <Link
              href="/business"
              className="rounded-full border border-ink-200 px-5 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50"
            >
              查看机构合作
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="surface-card p-6">
      <p className="text-sm font-semibold text-brand-700">{title}</p>
      <p className="mt-3 text-sm leading-relaxed text-ink-700">{children}</p>
    </div>
  );
}
