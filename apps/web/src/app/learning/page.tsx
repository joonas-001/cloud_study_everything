import { LearningDashboard } from "@/components/learning-dashboard";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "我的学习" };

export default function LearningPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page learning-page">
      <PageHeader
        title="我的学习"
      />
      <LearningDashboard skillId="algorithm" skillVersion="0.2.2" />
    </main>
  );
}
