export type NavigationItem = {
  id: "today" | "learning" | "evidence" | "goals" | "inbox" | "settings";
  label: string;
  href: string;
  paths: readonly string[];
};

export type MobileNavigationItem = {
  id: "today" | "learning" | "evidence" | "inbox" | "more";
  label: string;
  href: string;
};

export const PRIMARY_NAVIGATION: readonly NavigationItem[] = [
  { id: "today", label: "首页", href: "/", paths: ["/"] },
  {
    id: "learning",
    label: "我的学习",
    href: "/learning",
    paths: ["/learning", "/diagnostic"],
  },
  { id: "evidence", label: "学习记录", href: "/evidence", paths: ["/evidence"] },
  {
    id: "goals",
    label: "学习目标",
    href: "/goals",
    paths: ["/goals", "/readiness", "/market-research", "/experiments"],
  },
  { id: "inbox", label: "通知", href: "/inbox", paths: ["/inbox"] },
  { id: "settings", label: "设置", href: "/settings", paths: ["/settings"] },
] as const;

export const MOBILE_NAVIGATION: readonly MobileNavigationItem[] = [
  { id: "today", label: "首页", href: "/" },
  { id: "learning", label: "我的学习", href: "/learning" },
  { id: "evidence", label: "学习记录", href: "/evidence" },
  { id: "inbox", label: "通知", href: "/inbox" },
  { id: "more", label: "更多", href: "/more" },
] as const;

function pathMatches(pathname: string, candidate: string): boolean {
  if (candidate === "/") {
    return pathname === "/";
  }
  return pathname === candidate || pathname.startsWith(`${candidate}/`);
}

export function getActiveSection(pathname: string): NavigationItem["id"] | null {
  return (
    PRIMARY_NAVIGATION.find((item) =>
      item.paths.some((candidate) => pathMatches(pathname, candidate)),
    )?.id ?? null
  );
}

export function getActiveMobileSection(pathname: string): MobileNavigationItem["id"] {
  if (pathMatches(pathname, "/more")) {
    return "more";
  }
  const section = getActiveSection(pathname);
  if (section === "goals" || section === "settings") {
    return "more";
  }
  return section ?? "today";
}
