import type { NotificationResponse } from "@/generated/api-schema";

export type InboxCategoryId =
  | "confirmation"
  | "action"
  | "change"
  | "system"
  | "unclassified";

export type InboxCategory = {
  id: InboxCategoryId;
  title: string;
};

export const INBOX_CATEGORIES: readonly InboxCategory[] = [
  {
    id: "confirmation",
    title: "待确认",
  },
  {
    id: "action",
    title: "待处理",
  },
  {
    id: "change",
    title: "学习动态",
  },
  {
    id: "system",
    title: "系统通知",
  },
] as const;

export const UNCLASSIFIED_CATEGORY: InboxCategory = {
  id: "unclassified",
  title: "其他通知",
};

const CHANGE_CATEGORIES = new Set(["planning", "source_update", "evidence_update"]);
const SYSTEM_CATEGORIES = new Set(["source_check", "email_test"]);

export function classifyNotification(notification: NotificationResponse): InboxCategoryId {
  if (notification.severity === "required") {
    return "confirmation";
  }
  if (notification.severity === "action_required") {
    return "action";
  }
  if (CHANGE_CATEGORIES.has(notification.category)) {
    return "change";
  }
  if (SYSTEM_CATEGORIES.has(notification.category)) {
    return "system";
  }
  return "unclassified";
}

export function unreadNotificationCount(notifications: readonly NotificationResponse[]): number {
  return notifications.filter((notification) => notification.read_at === null).length;
}

export function notificationScope(notification: NotificationResponse): string {
  const labels: Record<string, string> = {
    planning_proposal: "学习计划",
    source_check_run: "来源检查",
    source_change_candidate: "资料更新",
    learning_run: "学习记录",
  };
  if (notification.related_type && labels[notification.related_type]) {
    return labels[notification.related_type];
  }
  if (notification.category === "email_test") {
    return "通知设置";
  }
  return "";
}

export function notificationHref(notification: NotificationResponse): string | null {
  if (
    notification.related_type === "planning_proposal" ||
    notification.related_type === "source_check_run" ||
    notification.related_type === "source_change_candidate"
    || notification.related_type === "learning_run"
  ) {
    return "/learning";
  }
  if (notification.category === "email_test") {
    return "/settings#email";
  }
  return null;
}

export function formatNotificationTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "时间不可用";
  }
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function visibleNotifications(
  notifications: readonly NotificationResponse[],
  unreadOnly: boolean,
  category: InboxCategoryId | "all",
) {
  const timestamp = (value: string) => {
    const time = Date.parse(value);
    return Number.isFinite(time) ? time : -Infinity;
  };
  return notifications.filter(item =>
    (!unreadOnly || item.read_at === null) &&
    (category === "all" || classifyNotification(item) === category),
  ).sort((a, b) => timestamp(b.created_at) - timestamp(a.created_at));
}

export function testEmailFeedback(status: NotificationResponse["email_status"]) {
  switch (status) {
    case "sent":
      return { tone: "success", text: "测试邮件已发出，请查看收件箱或垃圾邮件。" } as const;
    case "queued":
      return { tone: "info", text: "测试邮件等待发送，请保持服务运行。" } as const;
    case "failed":
      return { tone: "error", text: "测试邮件发送失败，请检查邮箱地址、发件服务器和密码后重试。" } as const;
    case "cancelled":
      return { tone: "warning", text: "已取消发送测试邮件。" } as const;
    default:
      return { tone: "warning", text: "暂时无法确认发送状态。请先查看通知，避免重复发送。" } as const;
  }
}
