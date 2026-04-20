import { requireAdminSection } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { MonthlyReportEditor } from "../MonthlyReportEditor";

export const dynamic = "force-dynamic";

export default async function NewReportPage() {
  await requireAdminSection("finance");
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  return (
    <>
      <PageHeader
        title="新建月报"
        crumbs={[
          { href: "/admin/finance", label: "月报录入" },
          { label: "新建" },
        ]}
      />
      <MonthlyReportEditor
        mode="create"
        initial={{
          month,
          publishedAt: now.toISOString(),
          auditor: "立信会计师事务所（深圳分所）",
          inflow: [
            { label: "寄宿学校席位收入", amountCNY: 0 },
            { label: "儿童福利院试点收入", amountCNY: 0 },
            { label: "留守儿童父母订阅", amountCNY: 0 },
            { label: "企业 CSR 捐赠", amountCNY: 0 },
            { label: "基金会项目资助", amountCNY: 0 },
          ],
          outflow: [
            { label: "LLM + OCR 调用成本", amountCNY: 0 },
            { label: "服务器 / 存储 / 通话", amountCNY: 0 },
            { label: "大学生志愿者津贴", amountCNY: 0 },
            { label: "客服 / 运营人力", amountCNY: 0 },
            { label: "合规 / 备案 / 审计", amountCNY: 0 },
          ],
          service: {
            cumulativeAidUsers: 0,
            monthlyNewAidUsers: 0,
            studySessions: 0,
            volunteerCalls: 0,
          },
          health: { coverageRate: 1, reserveCNY: 0 },
          notes: "",
        }}
      />
    </>
  );
}
