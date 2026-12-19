import { MarketResearchPanel } from "@/components/market-research-panel";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "市场研究" };

export default function MarketResearchPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page market-research-page">
      <PageHeader
        title="市场研究"
        parent={{ label: "学习目标", href: "/goals" }}
        description="检查官网免费。是否付费整理材料，由你另行确认。"
      />
      <MarketResearchPanel />
    </main>
  );
}
