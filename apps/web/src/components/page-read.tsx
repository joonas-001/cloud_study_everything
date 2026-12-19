"use client";

import { createContext, useContext, useEffect, useEffectEvent, useState, type ReactNode } from "react";
import { messageForError } from "@/lib/api";

type Pending = { controller: AbortController; result: Promise<unknown>; users: number };
const Pool = createContext<Map<string, Pending> | null>(null);
export const SectionVisible = createContext(true);

// The shell remounts this boundary on navigation or account change.
// Only concurrent reads share a promise. No write or completed response enters the pool.
export function PageReads({ children }: { children: ReactNode }) {
  const [pool] = useState(() => new Map<string, Pending>());
  return <Pool.Provider value={pool}>{children}</Pool.Provider>;
}

export function usePageRead<T>(
  parts: readonly (string | undefined)[],
  read: (signal: AbortSignal) => Promise<T>,
  enabled = true,
) {
  const visible = useContext(SectionVisible);
  const pool = useContext(Pool);
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([...parts, attempt]);
  const [state, setState] = useState<{ key: string; data?: T; error?: string }>();
  const ready = state?.key === key;
  const load = useEffectEvent(read);
  useEffect(() => {
    if (!visible || !enabled || ready) return;
    let active = true;
    let pending: Pending | undefined;
    // Skip work discarded by a synchronous unmount or Strict Mode replay.
    queueMicrotask(() => {
      if (!active) return;
      pending = pool?.get(key);
      if (!pending) {
        const controller = new AbortController();
        const result = (async () => load(controller.signal))();
        pending = { controller, result, users: 0 };
        pool?.set(key, pending);
      }
      const entry = pending;
      entry.users++;
      void entry.result.then(
        data => { if (active) setState({ key, data: data as T }); },
        reason => { if (active) setState({ key, error: messageForError(reason) }); },
      ).finally(() => {
        if (pool?.get(key) === entry) pool.delete(key);
      });
    });
    return () => {
      active = false;
      if (!pending) return;
      pending.users--;
      if (pending.users === 0 && (!pool || pool.get(key) === pending)) {
        pool?.delete(key);
        pending.controller.abort();
      }
    };
  }, [visible, enabled, ready, key, pool]);
  return {
    data: ready ? state.data : undefined,
    error: ready ? state.error : undefined,
    loading: !ready && enabled,
    retry: () => setAttempt(value => value + 1),
  };
}
