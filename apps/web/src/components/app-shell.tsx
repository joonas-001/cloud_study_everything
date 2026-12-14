"use client";

import { InboxRefreshContext, type InboxRefresh } from "./inbox-refresh";
import { StudyShortcuts } from "./study-shortcuts";
import { StudyFlow } from "./study-flow";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { LearningRunResponse } from "@/generated/api-schema";

import {
  getActiveMobileSection,
  getActiveSection,
  MOBILE_NAVIGATION,
  PRIMARY_NAVIGATION,
} from "@/lib/navigation";
import {
  getActiveLearningRun,
  getLatestLearningRun,
  getNotifications,
} from "@/lib/api";
import { INBOX_UPDATED_EVENT, unreadNotificationCount } from "@/lib/inbox";

const paths = {
  today: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M7 15h3",
  learning: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  evidence: "M9 3H5v18h14V3h-4M9 2h6v4H9zM8 13l3 3 5-6",
  goals: "M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 0v4h4",
  inbox: "M3 13l3-9h12l3 9v7H3zM3 13h5l2 3h4l2-3h5",
  settings: "M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  more: "M5 12h.5m6.25 0h.5m6.25 0h.5",
};

function NavigationIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={name === "more" ? 3 : 1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

function NavigationActions({ count, status, refresh }: {
  refresh: InboxRefresh | null;
  count: number | null;
  status: "loading" | "ready" | "error";
}) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [reviews, setReviews] = useState<LearningRunResponse["reviews"] | null>(null);
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function openReviews() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setReviews(null);
    setFailed(false);
    dialog.current?.showModal();
    try {
      const run = await getActiveLearningRun("algorithm", "0.2.2", controller.signal)
        ?? await getLatestLearningRun("algorithm", "0.2.2", controller.signal);
      if (!controller.signal.aborted) setReviews(run?.reviews ?? []);
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    }
  }
  const due = reviews?.filter(item => item.status === "available" || (item.status === "scheduled" && item.overdue)).length;
  const next = reviews?.filter(item => item.status === "scheduled" && !item.overdue)
    .sort((a, b) => Date.parse(a.due_at) - Date.parse(b.due_at))[0];
  const unread = status === "loading" ? "读取中" : status === "error" ? "暂时无法读取" : count ? count + " 条未读" : "全部已读";
  return <>
    <li>
      <button type="button" className="desktop-nav-link review-trigger" aria-haspopup="dialog" onClick={openReviews}>
        复习进度
      </button>
      <dialog ref={dialog} className="home-popup" aria-label="复习进度" onClose={() => request.current?.abort()}>
        <h2>复习进度</h2>
        <p role="status">{failed ? "暂时无法读取复习记录。" : !reviews ? "正在加载…" : reviews.length
          ? "已通过 " + reviews.filter(item => item.status === "passed").length + " 次 · 待复习 " + due + " 项"
          : "暂无复习安排。完成学习任务后，再来查看吧。"}</p>
        {next && <p>下次复习：{new Date(next.due_at).toLocaleString("zh-CN")}</p>}
        <form method="dialog"><button className="text-button">关闭</button>
          <Link className="primary-button" href="/learning" onClick={() => dialog.current?.close()}>{due ? "去复习" : "我的学习"}</Link>
        </form>
      </dialog>
    </li>
    <li className="home-notifications">
      {pathname === "/inbox" ? (
        <button className="inbox-refresh" type="button" aria-label="刷新通知" title="刷新通知"
          disabled={refresh?.disabled ?? true} data-spinning={refresh?.spinning} onClick={refresh?.refresh}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.49 9a9 9 0 1 0 0 6M20.49 3v6h-6M12 7v5l3 2" />
          </svg>
        </button>
      ) : (
        <Link href="/inbox"
          aria-label={"通知，" + unread} title="通知">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 17H3l2-4v-3a7 7 0 0 1 14 0v3l2 4H5m5 3q2 3 4 0" />
          </svg>
          {count !== null && count > 0 && <b>{count > 99 ? "99+" : count}</b>}
        </Link>
      )}
    </li>
  </>;
}

export function AppShell({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const [refresh, setRefresh] = useState<InboxRefresh | null>(null);
  const [inboxCount, setInboxCount] = useState<number | null>(null);
  const [inboxStatus, setInboxStatus] = useState<"loading" | "ready" | "error">("loading");
  const activeSection = getActiveSection(pathname);
  const activeMobileSection = getActiveMobileSection(pathname);
  const refreshInboxState = useCallback(async () => {
    try {
      const notifications = await getNotifications();
      setInboxCount(unreadNotificationCount(notifications));
      setInboxStatus("ready");
    } catch {
      setInboxCount(null);
      setInboxStatus("error");
    }
  }, []);

  useEffect(() => {
    let active = true;
    getNotifications()
      .then((notifications) => {
        if (active) {
          setInboxCount(unreadNotificationCount(notifications));
          setInboxStatus("ready");
        }
      })
      .catch(() => {
        if (active) {
          setInboxCount(null);
          setInboxStatus("error");
        }
      });
    const handleUpdate = () => void refreshInboxState();
    window.addEventListener(INBOX_UPDATED_EVENT, handleUpdate);
    return () => {
      active = false;
      window.removeEventListener(INBOX_UPDATED_EVENT, handleUpdate);
    };
  }, [pathname, refreshInboxState]);

  return (
    <div className="app-shell" data-home={pathname === "/"}>
      <StudyFlow />
      <a className="skip-link" href="#main-content">
        跳到主要内容
      </a>

      <aside className="desktop-sidebar" aria-label="应用导航">
        <div className="sidebar-heading">
          <Link className="app-wordmark" href="/" aria-label="云奕学首页">
            <Image src="/yunyixue.svg" alt="" width={56} height={44} unoptimized style={{ display: "block" }} />
          </Link>
        </div>
        <nav id="desktop-links" className="desktop-navigation" aria-label="主导航">
          <ul>
            {PRIMARY_NAVIGATION.filter(item => item.id !== "inbox" && item.id !== "settings").map((item) => (
              <li key={item.id}>
                <Link
                  className="desktop-nav-link"
                  aria-current={activeSection === item.id ? "page" : undefined}
                  href={item.href}
                >
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
            <NavigationActions count={inboxCount} status={inboxStatus} refresh={refresh} />
          </ul>
        </nav>
      </aside>

      <ul className="mobile-home-actions"><NavigationActions count={inboxCount} status={inboxStatus} refresh={refresh} /></ul>
      <div className="app-content">
        <InboxRefreshContext.Provider value={setRefresh}>{children}</InboxRefreshContext.Provider>
        {pathname !== "/" && <footer className="page-shortcuts"><StudyShortcuts /></footer>}
      </div>

      <nav className="mobile-navigation" aria-label="移动端主导航">
        <ul>
          {MOBILE_NAVIGATION.filter(item => item.id !== "inbox").map((item) => (
            <li key={item.id}>
              <Link
                aria-current={activeMobileSection === item.id ? "page" : undefined}
                href={item.href}
              >
                <NavigationIcon name={item.id} />
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
