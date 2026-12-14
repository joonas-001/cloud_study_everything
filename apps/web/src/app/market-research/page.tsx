import { MarketResearchPanel } from "@/components/market-research-panel";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "市场研究" };

export default function MarketResearchPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page market-research-page">
      <PageHeader
        title="市场研究"
        parent={{ label: "学习目标", href: "/goals" }}
        description="每次发送数据前都需要你确认。研究结果请自行核实。"
      />
      <MarketResearchPanel />
    </main>
  );
}
