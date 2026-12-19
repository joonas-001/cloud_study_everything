"use client";

import { InboxCountContext, InboxRefreshContext, type InboxRefresh } from "./inbox-refresh";
import { StudyFlow } from "./study-flow";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PageReads } from "./page-read";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { ReviewActionContext, ReviewContext, useReviewProgress } from "./review-progress";

import {
  getActiveMobileSection,
  getActiveSection,
  MOBILE_NAVIGATION,
  PRIMARY_NAVIGATION,
} from "@/lib/navigation";
import {
  getNotifications,
} from "@/lib/api";
import { unreadNotificationCount } from "@/lib/inbox";

const paths = {
  today: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M7 15h3",
  learning: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  evidence: "M9 3H5v18h14V3h-4M9 2h6v4H9zM8 13l3 3 5-6",
  goals: "M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 0v4h4",
};

function NavigationIcon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

function ReviewTrigger({ reviewTrigger, openReviews }: {
  reviewTrigger: RefObject<HTMLButtonElement | null>;
  openReviews: () => void;
}) {
  return (
    <li>
      <button type="button" className="desktop-nav-link review-trigger" ref={reviewTrigger}
        aria-haspopup="dialog" aria-controls="review-progress" onClick={openReviews}>
        复习
      </button>
    </li>
  );
}

function NotificationAction({ count, status, refresh, isInbox }: {
  refresh: InboxRefresh | null;
  count: number | null;
  status: "loading" | "ready" | "error";
  isInbox: boolean;
}) {
  const unread = status === "loading" ? "读取中" : status === "error" ? "暂时无法读取" : count ? count + " 条未读" : "全部已读";
  return (
    <li className="home-notifications">
      {isInbox ? (
        <button className="inbox-refresh" type="button" aria-label="刷新通知" data-tip="刷新通知"
          disabled={refresh?.disabled ?? true} data-spinning={refresh?.spinning} onClick={refresh?.refresh}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20.49 9a9 9 0 1 0 0 6M20.49 3v6h-6M12 7v5l3 2" />
          </svg>
        </button>
      ) : (
        <Link href="/inbox"
          aria-label={"通知，" + unread} data-tip={"查看通知，" + unread}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 17H3l2-4v-3a7 7 0 0 1 14 0v3l2 4H5m5 3q2 3 4 0" />
          </svg>
          {count !== null && count > 0 && <b>{count > 99 ? "99+" : count}</b>}
        </Link>
      )}
    </li>
  );
}

export function AppShell({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();
  const [refresh, setRefresh] = useState<InboxRefresh | null>(null);
  const [inboxCount, setInboxCount] = useState<number | null>(null);
  const [inboxStatus, setInboxStatus] = useState<"loading" | "ready" | "error">("loading");
  const desktopReview = useRef<HTMLButtonElement>(null);
  const mobileReview = useRef<HTMLButtonElement>(null);
  const activeSection = getActiveSection(pathname);
  const activeMobileSection = getActiveMobileSection(pathname);

  const { register, popup, openChoice, openReviews } = useReviewProgress(() => {
    const visibleTrigger = [desktopReview.current, mobileReview.current]
      .find((trigger) => trigger?.getClientRects().length);
    visibleTrigger?.focus({ preventScroll: true });
  });

  const fromList = useRef(false);
  const publishCount = useCallback((count: number) => {
    fromList.current = true;
    setInboxCount(count);
    setInboxStatus("ready");
  }, []);

  const animationDone = refresh?.animationDone;
  useEffect(() => {
    if (!refresh?.spinning || !animationDone) return;
    let active = true;
    // Only the visible navigation renders an animation. Resizing can cancel it.
    const animations = Array.from(document.querySelectorAll(".inbox-refresh svg"))
      .flatMap(icon => icon.getAnimations().map(animation => animation.finished));
    let timer: number;
    const minimum = new Promise<void>(resolve => { timer = window.setTimeout(resolve, 1200); });
    void Promise.allSettled([...animations, minimum]).then(() => {
      if (active) animationDone();
    });
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [refresh?.spinning, animationDone]);

  useEffect(() => {
    if (pathname === "/inbox") return;
    if (fromList.current) {
      fromList.current = false;
      return;
    }
    const controller = new AbortController();
    void Promise.resolve().then(() => {
      controller.signal.throwIfAborted();
      return getNotifications(controller.signal);
    }).then(items => {
      if (controller.signal.aborted) return;
      setInboxCount(unreadNotificationCount(items));
      setInboxStatus("ready");
    }).catch(() => {
      if (!controller.signal.aborted) setInboxStatus("error");
    });
    return () => controller.abort();
  }, [pathname]);

  return (
    <div className="app-shell" data-home={pathname === "/"}>
      {pathname === "/" && <StudyFlow />}
      <a className="skip-link" href="#main-content" onClick={event => {
        const main = document.getElementById("main-content");
        if (!main) return;
        event.preventDefault();
        main.focus({ preventScroll: true });
        main.scrollIntoView({ block: "start" });
      }}>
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
              <Fragment key={item.id}>
                {item.id === "evidence" && <ReviewTrigger reviewTrigger={desktopReview} openReviews={openReviews} />}
                <li>
                  <Link
                    className="desktop-nav-link"
                    aria-current={activeSection === item.id ? "page" : undefined}
                    href={item.href}
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              </Fragment>
            ))}
            <NotificationAction count={inboxCount} status={inboxStatus} refresh={refresh}
              isInbox={pathname === "/inbox"} />
          </ul>
        </nav>
      </aside>

      <ul className="mobile-home-actions">
        <ReviewTrigger reviewTrigger={mobileReview} openReviews={openReviews} />
        <NotificationAction count={inboxCount} status={inboxStatus} refresh={refresh}
          isInbox={pathname === "/inbox"} />
      </ul>
      {popup}
      <div className="app-content">
        <InboxCountContext.Provider value={publishCount}>
          <InboxRefreshContext.Provider value={setRefresh}>
            <ReviewContext.Provider value={register}>
              <ReviewActionContext.Provider value={openChoice}>
                <PageReads key={pathname}>{children}</PageReads>
              </ReviewActionContext.Provider>
            </ReviewContext.Provider>
          </InboxRefreshContext.Provider>
        </InboxCountContext.Provider>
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
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
