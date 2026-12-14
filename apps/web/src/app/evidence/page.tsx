import { EvidenceCenter } from "@/components/evidence-center";
import { PageHeader } from "@/components/page-header";

export const metadata = { title: "学习记录" };

export default function EvidencePage() {
  return (
    <main id="main-content" tabIndex={-1} className="page evidence-page">
      <PageHeader
        title="学习记录"
        description="查看练习结果、复习情况和需要重新验证的能力。"
      />
      <EvidenceCenter skillId="algorithm" skillVersion="0.2.2" />
    </main>
  );
}
