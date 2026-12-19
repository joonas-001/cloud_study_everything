import { describe, expect, it } from "vitest";

import type { NotificationResponse } from "@/generated/api-schema";

import {
  visibleNotifications,
  classifyNotification,
  testEmailFeedback,
  notificationHref,
  notificationScope,
  unreadNotificationCount,
} from "./inbox";

function notification(
  overrides: Partial<NotificationResponse> = {},
): NotificationResponse {
  return {
    archived_at: null,
    category: "planning",
    created_at: "2026-08-12T08:00:00Z",
    email_status: null,
    id: "notification-1",
    message: "message",
    read_at: null,
    related_id: "proposal-1",
    related_type: "planning_proposal",
    severity: "info",
    title: "title",
    ...overrides,
  };
}

describe("inbox classification", () => {
  it("gives explicit decision and action severities precedence", () => {
    expect(classifyNotification(notification({ severity: "required" }))).toBe(
      "confirmation",
    );
    expect(
      classifyNotification(
        notification({ category: "source_update", severity: "action_required" }),
      ),
    ).toBe("action");
  });

  it("maps only known managed categories and does not infer unknown meanings", () => {
    expect(classifyNotification(notification())).toBe("change");
    expect(classifyNotification(notification({ category: "evidence_update" }))).toBe(
      "change",
    );
    expect(classifyNotification(notification({ category: "source_check" }))).toBe(
      "system",
    );
    expect(classifyNotification(notification({ category: "security" }))).toBe(
      "unclassified",
    );
  });

  it("only confirms delivery to the mail server for sent messages", () => {
    expect(testEmailFeedback("sent").tone).toBe("success");
    expect(testEmailFeedback("queued").tone).toBe("info");
    expect(testEmailFeedback("failed").tone).toBe("error");
    expect(testEmailFeedback("cancelled").tone).toBe("warning");
    expect(testEmailFeedback(null).tone).toBe("warning");
    expect(notificationHref(notification({ category: "email_test", related_type: null }))).toBe("/settings#email");
  });

  it("counts real unread records and exposes only known destinations", () => {
    const unread = notification();
    const read = notification({ id: "notification-2", read_at: "2026-08-12T09:00:00Z" });
    expect(unreadNotificationCount([unread, read])).toBe(1);
    expect(notificationScope(unread)).toBe("学习计划");
    expect(notificationHref(unread)).toBe("/learning");
    expect(notificationHref(notification({ category: "security", related_type: null }))).toBeNull();
  });
});

it("按实际时间倒序排列，未读和分类可以同时筛选，角标仍统计全部", () => {
  const items = [
    notification({ id: "a", created_at: "2026-08-12T15:00:00+08:00" }),
    notification({ id: "b", category: "email_test" }),
    notification({ id: "c", created_at: "2026-08-13T08:00:00Z", read_at: "2026-08-13T09:00:00Z" }),
    notification({ id: "d", category: "unknown", created_at: "" }),
  ];
  expect(visibleNotifications(items, false, "all").map(item => item.id)).toEqual(["c", "b", "a", "d"]);
  expect(visibleNotifications(items, true, "change").map(item => item.id)).toEqual(["a"]);
  expect(visibleNotifications(items, true, "unclassified")).toEqual([items[3]]);
  expect(unreadNotificationCount(items)).toBe(3);
  expect(items[0].id).toBe("a");
});
