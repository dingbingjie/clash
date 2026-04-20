import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "产品伦理白皮书",
  description:
    "8 条新铁律 · 面向未成年人 + 困境儿童的双重敏感群体，我们宁可少赚，不可越线。",
};

const rules = [
  {
    title: "永远不做心理诊断 / 危机干预",
    desc: "只做学习陪伴。检测到孩子表达自伤 / 被虐 / 受侵害 → 1 小时内人工介入 + 联动当地未成年人保护中心 + 推送官方求助渠道。",
  },
  {
    title: "永远不让 AI 直接给作业答案",
    desc: "教育部明确要求。所有学科辅导强制走「启发式讲解」提示词模板，引导孩子思考而不是替孩子作答。",
  },
  {
    title: "永远不让陌生人直接联系到孩子",
    desc: "大学生志愿者必须实名 + 学籍认证 + 背调 + 全程录音 / 录像。任何一对一通话自动存档并可由家长 / 监护人 / 合规团队调取。",
  },
  {
    title: "永远不向公益用户展示广告 / 升级提示",
    desc: "公益儿童界面永远不出现任何广告、续费弹窗、升级诱导。付费转化只能由家长在「设置」中主动发起。",
  },
  {
    title: "永远不收集儿童生物特征 / 实时位置",
    desc: "不采集人脸特征、指纹、声纹、GPS 轨迹。个保法严管领域，坚决不碰。",
  },
  {
    title: "永远不让孩子直接对话开放式 LLM",
    desc: "所有对话必经「未成年人专用提示词模板 + 阿里 / 腾讯双过滤」；禁止政治、暴力、色情、宗教诱导、迷信、消费主义话题。",
  },
  {
    title: "永远不用儿童照片 / 视频做营销",
    desc: "案例、宣传、月报、媒体投稿均做匿名化处理 + 面部模糊；每段素材需监护人书面授权（含撤回权）+ 保留期限 + 删除流程。",
  },
  {
    title: "永远不参与「PR / 营销操控」公益数据",
    desc: "数据真实性高于一切。KPI / 月报数字 100% 来自数据库快照，不做事后修饰；每年独立会计师事务所审计，报告全文公开。",
  },
];

export default function EthicsPage() {
  return (
    <article className="container-page py-12 sm:py-16">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-medium text-brand-700">产品伦理白皮书 · v2.0</p>
        <h1 className="heading-lg mt-2 text-ink-900">8 条新铁律</h1>
        <p className="mt-5 text-base leading-relaxed text-ink-500">
          面对未成年人 + 困境儿童的双重敏感群体，我们比任何时候都更克制。
          我们接受 1%–3% 的「漏洞成本」——
          相对于错杀真困境家庭而言极小的代价。
          <strong className="text-ink-700">公益项目宁可错放，不可错杀；宁可少赚，不可越线。</strong>
          以下 8 条写进我们的代码、合同与每月公开月报，欢迎社会监督。
        </p>
      </header>

      <ol className="mx-auto mt-12 grid max-w-4xl gap-4 md:grid-cols-2">
        {rules.map((r, i) => (
          <li key={i} className="surface-card flex flex-col p-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-rose-700 text-sm font-semibold text-white">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="text-base font-semibold text-ink-900">{r.title}</p>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">{r.desc}</p>
          </li>
        ))}
      </ol>

      <section className="mx-auto mt-12 max-w-4xl surface-card p-6 sm:p-8">
        <h2 className="text-base font-semibold text-ink-900">
          应对外界质疑（常见问答）
        </h2>
        <div className="mt-5 grid gap-6 md:grid-cols-2 text-sm text-ink-700">
          <Qa
            q="你说自己是公益，但收留守儿童父母的订阅费，是不是挂羊头卖狗肉？"
            a="我们的钱来自能付得起的父母、机构与基金会，但服务对象的绝大部分是困境儿童。我们的「公益」不是免费，而是「让最需要的孩子不被钱挡在门外」。这种模式叫社会企业，是国际公认的高效公益模式。"
          />
          <Qa
            q="AI 给孩子讲题，质量真的够吗？"
            a="2026 年的 LLM（DeepSeek / 通义 / 文心）在 K12 学科辅导上已经达到专业家教水平。我们叠加启发式提示词 + 未成年人模式 + 老师人工抽检，真实可靠。"
          />
          <Qa
            q="大学生志愿者靠谱吗？不会出问题吗？"
            a="与高校青年志愿者协会官方合作，实名 + 学籍认证 + 背调 + 全程录音录像 + 月度考核。一旦出现不当言行，立即冻结 + 报学校保卫处 + 向合规团队报告。"
          />
          <Qa
            q="万一融资失败，公益儿童怎么办？"
            a="公益账户结构性独立——即使公司倒闭，公益账户的余额会托管给基金会，确保已认定公益儿童继续免费使用 ≥ 12 个月。这一条已写进《用户协议》与公司章程。"
          />
          <Qa
            q="孩子的音频 / 视频 / 作业照片安全吗？"
            a="全站 HTTPS + HSTS；儿童音频 / 视频 / 照片 AES-256 加密 + KMS 密钥分离；访问任何儿童敏感信息必经短信 OTP 二次校验，所有访问强制审计留痕（不可删除）。"
          />
          <Qa
            q="孩子情绪出问题，平台怎么办？"
            a="我们不做心理咨询，但我们做「应急联动」。检测到自伤 / 被虐 / 受侵害信号 → 1 小时内人工介入 + 联动当地未成年人保护中心 / 12355 青少年服务台，必要时报警。"
          />
        </div>
      </section>
    </article>
  );
}

function Qa({ q, a }: { q: string; a: string }) {
  return (
    <div>
      <p className="font-medium text-ink-900">Q：{q}</p>
      <p className="mt-2 leading-relaxed text-ink-600">A：{a}</p>
    </div>
  );
}
