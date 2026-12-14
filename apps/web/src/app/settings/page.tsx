import { PageHeader } from "@/components/page-header";
import { SystemSettings } from "@/components/system-settings";

export const metadata = { title: "设置" };

export default function SettingsPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page settings-page">
      <PageHeader
        title="设置"
      />
      <SystemSettings />
    </main>
  );
}
