"use client";

import { InboxCountContext, InboxRefreshContext } from "./inbox-refresh";
import Link from "next/link";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import type { NotificationResponse } from "@/generated/api-schema";
import { InboxFilters } from "./inbox-filters";
import { StatusMessage } from "@/components/status-message";
import { getNotifications, markNotificationRead, messageForError, processEmailOutbox } from "@/lib/api";
import {
  type InboxCategoryId,
  visibleNotifications,
  formatNotificationTime,
  notificationHref,
  notificationScope,
  testEmailFeedback,
  unreadNotificationCount,
} from "@/lib/inbox";

export function InboxCenter() {
  const [notifications, setNotifications] = useState<NotificationResponse[] | null>(null);
  const [filter, setFilter] = useState<InboxCategoryId | "all" | "unread">("all");
  const [pending, setPending] = useState<"load" | { id: string } | null>("load");
  const [detail, setDetail] = useState("");
  const [failure, setFailure] = useState<typeof pending>(null);
  const [spinning, setSpinning] = useState(false);
  const registerRefresh = useContext(InboxRefreshContext);
  const publishCount = useContext(InboxCountContext);
  const request = useRef<AbortController | null>(null);
  const animation = useRef(false);
  const animationDone = useCallback(() => {
    animation.current = false;
    setSpinning(false);
  }, []);

  const update = useCallback(async (action: NonNullable<typeof pending>, initial = false) => {
    if (request.current || animation.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(action);
    setFailure(null);
    if (action === "load" && !initial) {
      animation.current = true;
      setSpinning(true);
    }
    try {
      let next: NotificationResponse[];
      if (action === "load") {
        await processEmailOutbox().catch(() => null);
        if (controller.signal.aborted) return;
        next = await getNotifications(controller.signal);
      } else {
        const updated = await markNotificationRead(action.id);
        if (updated.id !== action.id || !updated.read_at) throw new Error("未确认已读");
        next = (notifications ?? []).map(item => item.id === updated.id ? updated : item);
      }
      if (controller.signal.aborted) return;
      setNotifications(next);
      publishCount(unreadNotificationCount(next));
    } catch (reason) {
      if (!controller.signal.aborted) {
        setDetail(messageForError(reason));
        setFailure(action);
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(null);
      }
    }
  }, [notifications, publishCount]);

  useEffect(() => {
    let active = true;
    if (notifications === null) {
      // Defer until after the development mount check so the queue runs once.
      queueMicrotask(() => { if (active) void update("load", true); });
    }
    return () => {
      active = false;
      request.current?.abort();
      request.current = null;
    };
  }, [notifications, update]);

  const disabled = pending !== null || spinning;
  const busyId = pending && pending !== "load" ? pending.id : null;
  useEffect(() => {
    registerRefresh({ disabled, spinning, animationDone, refresh: () => void update("load") });
    return () => registerRefresh(null);
  }, [registerRefresh, disabled, spinning, animationDone, update]);

  const visible = useMemo(() => visibleNotifications(notifications ?? [], filter === "unread",
    filter === "unread" ? "all" : filter), [notifications, filter]);

  return (
    <>
      <h1 className="visually-hidden">通知</h1>
      <div className="inbox-toolbar">
        <h2>分类</h2>
        <InboxFilters selected={filter} onSelect={setFilter} />
        <Link className="secondary-link" href="/settings#email">邮件设置</Link>
      </div>
      {failure && (
        <StatusMessage tone="error" title={failure === "load" ? "暂时无法更新通知" : "未能标为已读"}>
          {notifications?.length ? "已保留上次读取的内容。" : null}{detail}
          <button type="button" className="text-button" disabled={disabled}
            onClick={() => void update(failure)}>重试</button>
        </StatusMessage>
      )}
      <section className="inbox-group" aria-label="通知列表" aria-busy={pending !== null}>
        {notifications === null ? (
          pending && <p role="status">正在加载通知…</p>
        ) : !visible.length ? (
          <div className="m7-empty-state"><h2>暂无通知</h2></div>
        ) : (
          <ol>
            {visible.map(notification => {
              const href = notificationHref(notification);
              const scope = notificationScope(notification);
              const planReady = notification.category === "planning" && ["规划预览已生成", "学习计划已生成", "学习计划草稿已生成"].includes(notification.title);
              return (
                <li className={notification.read_at ? "is-read" : "is-unread"} key={notification.id}>
                  <div className="inbox-message__meta">
                    <span className="inbox-read-state">{notification.read_at ? "已读" : "未读"}</span>
                    <span>{formatNotificationTime(notification.created_at)}</span>
                    {scope && <span>{scope}</span>}
                  </div>
                  <h2>{notification.category === "email_test" ? "测试邮件" : planReady ? "学习计划草稿已生成" : notification.title}</h2>
                  <p>{notification.category === "email_test" ? testEmailFeedback(notification.email_status).text : planReady && notification.message === "本地确定性规划预览已生成，请检查安排原因、完成标准和来源。" ? "请确认学习安排、完成要求和参考资料。" : notification.message}</p>
                  <div className="inbox-message__actions">
                    {href && <Link href={href}>{href === "/learning" ? (planReady ? "查看学习计划" : "进入学习") : "邮件设置"}</Link>}
                    {!notification.read_at ? (
                      <button
                        className="text-button"
                        type="button"
                        disabled={disabled}
                        onClick={() => void update({ id: notification.id })}
                      >
                        {busyId === notification.id ? "正在标记…" : "标为已读"}
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}
