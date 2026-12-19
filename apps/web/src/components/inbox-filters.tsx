import { PillBar } from "./pill-bar";
import { INBOX_CATEGORIES, UNCLASSIFIED_CATEGORY, type InboxCategoryId } from "@/lib/inbox";

const filters = [
  { id: "all", title: "全部" },
  { id: "unread", title: "未读" },
  ...INBOX_CATEGORIES,
  UNCLASSIFIED_CATEGORY,
] as const;

type Filter = InboxCategoryId | "all" | "unread";

export function InboxFilters({ selected, onSelect }: {
  selected: Filter;
  onSelect: (filter: Filter) => void;
}) {
  return <PillBar items={filters} label="筛选通知" selected={selected} onSelect={onSelect} />;
}
