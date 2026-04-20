import type { Metadata } from "next";
import { DocumentForm } from "./DocumentForm";

export const metadata: Metadata = {
  title: "通道② 证件自助申请",
  description:
    "上传事实无人抚养认定书 / 低保 / 特困供养 / 父母外出证明 / 福利院在册证明任一即可。",
};

const docOptions = [
  { v: "fact_orphan_cert", label: "事实无人抚养儿童认定书（民政局出具）" },
  { v: "institution_proof", label: "儿童福利机构在册证明" },
  { v: "dibao", label: "低保证（街道办 / 乡镇盖章）" },
  { v: "tekun", label: "特困人员救助供养证" },
  { v: "poverty_record", label: "原建档立卡 / 边缘户证明" },
  { v: "parents_away", label: "父母外出务工证明（单位 / 村居委会出具）" },
  { v: "disability", label: "残疾人证（家庭有残疾成员）" },
  { v: "major_illness", label: "大病诊断书 + 医保结算单" },
  { v: "other", label: "其他 · 请在补充说明中详述" },
];

export default function DocumentPage() {
  return (
    <section className="container-page py-12 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <header>
          <p className="text-sm font-medium text-warm-600">通道 ② · 用时 1–3 个工作日</p>
          <h1 className="heading-lg mt-2 text-ink-900">证件自助申请</h1>
          <p className="mt-4 text-base leading-relaxed text-ink-500">
            适合：未被机构覆盖、但持有官方证件的困境儿童家庭。
            上传以下任一证件，我们将进行 <strong className="text-ink-700">AI 初审 + 人工抽核</strong>，
            1–3 个工作日内通过短信告知结果。
          </p>

          <div className="mt-8 surface-card p-5 sm:p-6">
            <p className="text-sm font-semibold text-ink-900">支持的证件类型</p>
            <ul className="mt-3 grid gap-2 text-sm text-ink-700 sm:grid-cols-2">
              {docOptions.map((d) => (
                <li key={d.v} className="flex items-center gap-2">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-warm-500" />
                  {d.label}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-700">
            <strong className="font-semibold">隐私承诺：</strong>
            上传后的证件文件加密存储于私有桶，仅审核人员通过签名链接调取，
            <strong className="font-semibold">永不出现在大学生志愿者 / 老师 / 学校端</strong>，
            通过认定后 <strong className="font-semibold">90 天内自动从我方系统删除原件</strong>，仅保留结构化结论。
          </div>
        </header>

        <DocumentForm />
      </div>
    </section>
  );
}
