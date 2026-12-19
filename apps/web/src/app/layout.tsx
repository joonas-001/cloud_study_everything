import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { AppShell } from "@/components/app-shell";

import "./globals.css";
import "./today.css";
import "./workspace.css";

export const metadata: Metadata = {
  title: {
    default: "云奕学",
    template: "%s · 云奕学",
  },
  description: "以可验证证据推动技能掌握的本地 AI 学习系统。",
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
