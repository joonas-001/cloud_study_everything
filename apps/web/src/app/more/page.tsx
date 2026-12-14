import Link from "next/link";

import { PageHeader } from "@/components/page-header";

export const metadata = { title: "更多" };

export default function MorePage() {
  return (
    <main id="main-content" tabIndex={-1} className="page more-page">
      <PageHeader
        title="更多"
      />
      <section className="m7-link-grid m7-link-grid--compact" aria-label="更多入口">
        <Link href="/goals">
          <span>01</span>
          <strong>学习目标</strong>
          <small>设定目标，查看差距或记录求职进展。</small>
        </Link>
        <Link href="/settings">
          <span>02</span>
          <strong>设置</strong>
          <small>管理邮件提醒、AI 服务和隐私。</small>
        </Link>
      </section>
    </main>
  );
}
