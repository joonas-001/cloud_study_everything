import { GoalHome } from "@/components/goal-home";

import { PageHeader } from "@/components/page-header";

export const metadata = { title: "学习目标" };

export default function GoalsPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page goals-page">
      <PageHeader title="学习目标" />
      <GoalHome />
    </main>
  );
}
