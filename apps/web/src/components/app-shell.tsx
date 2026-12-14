"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  getActiveMobileSection,
  getActiveSection,
  MOBILE_NAVIGATION,
  PRIMARY_NAVIGATION,
} from "@/lib/navigation";
import { getNotifications } from "@/lib/api";
import { INBOX_UPDATED_EVENT, unreadNotificationCount } from "@/lib/inbox";

const paths = {
  today: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M7 15h3",
  learning: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  evidence: "M9 3H5v18h14V3h-4M9 2h6v4H9zM8 13l3 3 5-6",
  goals: "M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 0v4h4",
  inbox: "M3 13l3-9h12l3 9v7H3zM3 13h5l2 3h4l2-3h5",
  settings: "M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  more: "M5 12h.5m6.25 0h.5m6.25 0h.5",
  panel: "M3 4h18v16H3zM10 4v16",
};

function NavigationIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={name === "more" ? 3 : 1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

function InboxState({ count, status }: Readonly<{ count: number | null; status: "loading" | "ready" | "error" }>) {
  const label =
    status === "loading"
      ? "读取中"
      : status === "error"
        ? "不可用"
        : count === 0
          ? "无未读"
          : `${count} 未读`;
  return (
    <span className="nav-item__state" data-status={status} data-empty={count === 0} aria-label={`收件箱未读状态：${label}`}>
      {status === "ready" && count ? (
        <><span aria-hidden="true">{count > 99 ? "99+" : count}</span><span className="visually-hidden">{label}</span></>
      ) : label}
    </span>
  );
}

export function AppShell({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const [inboxCount, setInboxCount] = useState<number | null>(null);
  const [inboxStatus, setInboxStatus] = useState<"loading" | "ready" | "error">("loading");
  const [collapsed, setCompact] = useState(false);
  const compact = pathname !== "/" && collapsed;
  const activeSection = getActiveSection(pathname);
  const activeMobileSection = getActiveMobileSection(pathname);
  const activeLabel =
    pathname === "/more"
      ? "更多"
      : (PRIMARY_NAVIGATION.find((item) => item.id === activeSection)?.label ?? "云奕学");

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
    <div className="app-shell" data-home={pathname === "/"} data-compact={compact}>
      <a className="skip-link" href="#main-content">
        跳到主要内容
      </a>

      <aside className="desktop-sidebar" aria-label="应用导航">
        <div className="sidebar-heading">
          <Link className="app-wordmark" href="/" aria-label="云奕学今日">
            <Image src="/yunyixue.svg" alt="" width={56} height={44} unoptimized style={{ display: "block" }} />
          </Link>
          <button type="button" className="sidebar-toggle" aria-expanded={!compact}
            aria-controls="desktop-links" aria-label={compact ? "展开侧栏" : "收起侧栏"}
            title={compact ? "展开侧栏" : "收起侧栏"} onClick={() => setCompact(!compact)}>
            <NavigationIcon name="panel" />
          </button>
        </div>
        <nav id="desktop-links" className="desktop-navigation" aria-label="主导航">
          <ul>
            {PRIMARY_NAVIGATION.map((item) => (
              <li className={item.id === "settings" ? "nav-item--settings" : undefined} key={item.id}>
                <Link
                  className="desktop-nav-link"
                  title={compact ? item.label : undefined}
                  aria-current={activeSection === item.id ? "page" : undefined}
                  href={item.href}
                >
                  <NavigationIcon name={item.id} />
                  <span className={compact ? "visually-hidden" : undefined}>{item.label}</span>
                  {item.id === "inbox" ? (
                    <InboxState count={inboxCount} status={inboxStatus} />
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="app-content">
        <div className="mobile-context-bar" data-home={pathname === "/"}>
          <Link href="/" aria-label="云奕学首页">
            <Image src="/yunyixue.svg" alt="" width={42} height={33} unoptimized style={{ display: "block" }} />
          </Link>
          <span aria-label={`当前一级区域：${activeLabel}`}>{activeLabel}</span>
        </div>
        {children}
      </div>

      <nav className="mobile-navigation" aria-label="移动端主导航">
        <ul>
          {MOBILE_NAVIGATION.map((item) => (
            <li key={item.id}>
              <Link
                aria-current={activeMobileSection === item.id ? "page" : undefined}
                href={item.href}
              >
                <NavigationIcon name={item.id} />
                <span>{item.label}</span>
                {item.id === "inbox" ? (
                  <span className={inboxCount && inboxStatus === "ready" ? "mobile-unread" : "visually-hidden"}>
                    <span className="visually-hidden">
                      ，收件箱未读状态：
                      {inboxStatus === "loading"
                        ? "读取中"
                        : inboxStatus === "error"
                          ? "不可用"
                          : inboxCount === 0
                            ? "无未读"
                            : `${inboxCount} 条未读`}
                    </span>
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
