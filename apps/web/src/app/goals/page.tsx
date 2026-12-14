import Link from "next/link";

import { PageHeader } from "@/components/page-header";

export const metadata = { title: "学习目标" };

export default function GoalsPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page goals-page">
      <PageHeader
        title="学习目标"
      />

      <section className="m7-hub-section" aria-label="目标工具">
        <div className="m7-link-grid">
          <Link href="/readiness">
            <span>01</span>
            <strong>目标与差距</strong>
            <small>选择目标，看看还需要掌握哪些技能。</small>
          </Link>
          <Link href="/market-research">
            <span>02</span>
            <strong>市场研究</strong>
            <small>核对官方来源和费用，确认后再开始研究。</small>
          </Link>
          <Link href="/experiments">
            <span>03</span>
            <strong>求职实践</strong>
            <small>检查求职条件，记录你完成的投递和面试。</small>
          </Link>
        </div>
      </section>
    </main>
  );
}
