"use client";

import { InboxRefreshContext } from "./inbox-refresh";
import Link from "next/link";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import type { NotificationResponse } from "@/generated/api-schema";
import { PageHeader } from "@/components/page-header";
import { StatusMessage } from "@/components/status-message";
import { getNotifications, markNotificationRead, messageForError, processEmailOutbox } from "@/lib/api";
import {
  announceInboxUpdated,
  classifyNotification,
  formatNotificationTime,
  INBOX_CATEGORIES,
  notificationHref,
  notificationScope,
  testEmailFeedback,
  UNCLASSIFIED_CATEGORY,
  unreadNotificationCount,
} from "@/lib/inbox";

export function InboxCenter() {
  const [notifications, setNotifications] = useState<Array<NotificationResponse>>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [failedAction, setFailedAction] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registerRefresh = useContext(InboxRefreshContext);
  const refreshLock = useRef(false);
  const [spinning, setSpinning] = useState(false);
  const load = useCallback(async () => {
    if (refreshLock.current) return;
    refreshLock.current = true;
    setSpinning(true);
    const animation = new Promise<void>(resolve => window.setTimeout(resolve, 1200));
    setLoading(true);
    setFailedAction(false);
    setError(null);
    try {
      await processEmailOutbox().catch(() => null);
      const next = await getNotifications();
      setNotifications(next);
      announceInboxUpdated();
    } catch (reason: unknown) {
      setError(messageForError(reason));
    } finally {
      setLoading(false);
      await animation;
      refreshLock.current = false;
      setSpinning(false);
    }
  }, []);

  useEffect(() => {
    registerRefresh({ disabled: loading || spinning || busyId !== null, spinning, refresh: load });
    return () => registerRefresh(null);
  }, [registerRefresh, loading, spinning, busyId, load]);

  useEffect(() => {
    let active = true;
    processEmailOutbox()
      .catch(() => null)
      .then(() => getNotifications())
      .then((next) => {
        if (active) {
          setNotifications(next);
          announceInboxUpdated();
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(messageForError(reason));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = unreadNotificationCount(notifications);
  const categories = useMemo(() => {
    const managed = INBOX_CATEGORIES.map((category) => ({
      ...category,
      notifications: notifications.filter(
        (notification) => classifyNotification(notification) === category.id,
      ),
    }));
    const unclassified = notifications.filter(
      (notification) => classifyNotification(notification) === "unclassified",
    );
    const populated = managed.filter(group => group.notifications.length > 0);
    return unclassified.length > 0
      ? [...populated, { ...UNCLASSIFIED_CATEGORY, notifications: unclassified }]
      : populated;
  }, [notifications]);

  async function markRead(notificationId: string) {
    setFailedAction(true);
    setBusyId(notificationId);
    setError(null);
    try {
      const updated = await markNotificationRead(notificationId);
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === updated.id ? updated : notification,
        ),
      );
      announceInboxUpdated();
    } catch (reason: unknown) {
      setError(messageForError(reason));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="通知"
        description={!loading && notifications.length ? (unreadCount ? `${unreadCount} 条未读` : "全部已读") : undefined}
        actions={
          <Link className="secondary-link" href="/settings#email">
            邮件设置
          </Link>
        }
      />

      {error ? (
        <StatusMessage tone="error" title={failedAction ? "未能标为已读" : "通知加载失败"}>
          {error}
        </StatusMessage>
      ) : null}

      <section className="m7-hub-section" aria-label="通知列表" aria-busy={loading}>
        {loading && !notifications.length ? (
        <div className="panel loading-panel" role="status" aria-live="polite" aria-busy="true">
            <span className="loading-dot" aria-hidden="true" />
            正在加载通知…
          </div>
        ) : error && notifications.length === 0 ? null : notifications.length === 0 ? (
          <div className="m7-empty-state">
            <h2>暂无通知</h2>
          </div>
        ) : (
          <div className="inbox-groups">
            {categories.map((category) => (
              <section className="inbox-group" aria-labelledby={`inbox-${category.id}`} key={category.id}>
                <header>
                  <div>
                    <h2 id={`inbox-${category.id}`}>{category.title}</h2>
                  </div>
                  <span>{category.notifications.length} 条</span>
                </header>
                  <ol>
                    {category.notifications.map((notification) => {
                      const href = notificationHref(notification);
                      const scope = notificationScope(notification);
                      const planReady = notification.category === "planning" && ["规划预览已生成", "学习计划已生成"].includes(notification.title);
                      return (
                        <li className={notification.read_at ? "is-read" : "is-unread"} key={notification.id}>
                          <div className="inbox-message__meta">
                            <span>{notification.read_at ? "已读" : "未读"}</span>
                            <span>{formatNotificationTime(notification.created_at)}</span>
                            {scope && <span>{scope}</span>}
                          </div>
                          <h3>{notification.category === "email_test" ? "测试邮件" : planReady ? "学习计划已生成" : notification.title}</h3>
                          <p>{notification.category === "email_test" ? testEmailFeedback(notification.email_status).text : planReady && notification.message === "本地确定性规划预览已生成，请检查安排原因、完成标准和来源。" ? "请确认学习安排、完成要求和参考资料。" : notification.message}</p>
                          <div className="inbox-message__actions">
                            {href && <Link href={href}>{href === "/learning" ? (planReady ? "查看计划" : "查看学习任务") : "邮件设置"}</Link>}
                            {!notification.read_at ? (
                              <button
                                className="text-button"
                                type="button"
                                disabled={busyId === notification.id}
                                onClick={() => void markRead(notification.id)}
                              >
                                {busyId === notification.id ? "正在标记…" : "标记已读"}
                              </button>
                            ) : null}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
              </section>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
