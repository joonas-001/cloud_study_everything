"use client";

import { createContext } from "react";

export type InboxRefresh = {
  disabled: boolean;
  spinning: boolean;
  refresh: () => void;
};

export const InboxRefreshContext = createContext<(action: InboxRefresh | null) => void>(() => {});
