import { ExperimentPanel } from "@/components/experiment-panel";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "求职实践" };

export default function ExperimentsPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page experiments-page">
      <PageHeader
        title="求职实践"
        parent={{ label: "学习目标", href: "/goals" }}
        description="记录你亲自完成的投递和面试。系统不会代你联系、投递或签约。"
      />
      <ExperimentPanel />
    </main>
  );
}
