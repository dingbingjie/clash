import { notFound } from "next/navigation";
import { requireAdminSection } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { getMonthlyReport } from "@/lib/data/repository";
import { MonthlyReportEditor } from "../MonthlyReportEditor";

export const dynamic = "force-dynamic";

export default async function EditReportPage(props: {
  params: Promise<{ month: string }>;
}) {
  await requireAdminSection("finance");
  const { month } = await props.params;
  const report = await getMonthlyReport(month);
  if (!report) notFound();
  return (
    <>
      <PageHeader
        title={`编辑 ${report.month} 月报`}
        crumbs={[
          { href: "/admin/finance", label: "月报录入" },
          { label: report.month },
        ]}
      />
      <MonthlyReportEditor mode="edit" initial={report} />
    </>
  );
}
