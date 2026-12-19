import { PageHeader } from "@/components/page-header";
import { ReadinessPanel } from "@/components/readiness-panel";

export const metadata = { title: "目标与差距" };

export default function ReadinessPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page readiness-page">
      <PageHeader
        title="目标与差距"
        parent={{ label: "学习目标", href: "/goals" }}
        description="根据这次学习的练习和检查结果，找出下一步要练什么。"
      />
      <ReadinessPanel />
    </main>
  );
}
