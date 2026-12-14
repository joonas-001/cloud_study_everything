import { PageHeader } from "@/components/page-header";
import { ReadinessPanel } from "@/components/readiness-panel";

export const metadata = { title: "目标与差距" };

export default function ReadinessPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page readiness-page">
      <PageHeader
        title="目标与差距"
        parent={{ label: "学习目标", href: "/goals" }}
        description="对照学习目标，看看还需要练习什么。市场比较使用模拟数据。"
      />
      <ReadinessPanel />
    </main>
  );
}
