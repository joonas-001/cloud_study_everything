import { DiagnosticInterview } from "@/components/diagnostic-interview";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "算法基础诊断" };

export default function DiagnosticPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page diagnostic-page">
      <PageHeader
        title="算法基础诊断"
        parent={{ label: "我的学习", href: "/learning" }}
        description="回答几个问题，看看哪些基础知识需要补习。"
      />
      <DiagnosticInterview />
    </main>
  );
}
