import { InboxCenter } from "@/components/inbox-center";

export const metadata = { title: "通知" };

export default function InboxPage() {
  return (
    <main id="main-content" tabIndex={-1} className="page inbox-page">
      <InboxCenter />
    </main>
  );
}
