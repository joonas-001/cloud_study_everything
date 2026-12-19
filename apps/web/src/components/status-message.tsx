"use client";

import { Children, useState, useEffect } from "react";
import type { ReactNode } from "react";

export type StatusTone = "info" | "success" | "warning" | "error";

const toneLabels: Record<StatusTone, string> = {
  info: "信息",
  success: "成功",
  warning: "注意",
  error: "错误",
};

export function CopyErrorNumber({ text }: { text: string }) {
  const number = text.match(/错误编号 ((?:cs|src)_[a-z0-9_]+)/)?.[1];
  const [notice, setNotice] = useState("");
  if (!number) return null;
  return <>
    <button type="button" className="text-button" onClick={async () => {
      try {
        await navigator.clipboard.writeText(number);
        setNotice("已复制错误编号 " + number);
      } catch {
        setNotice("请选中错误编号手动复制。");
      }
    }}>复制错误编号</button>
    {notice && <span role="status">{notice}</span>}
  </>;
}

export function SaveToast({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 2600);
    return () => window.clearTimeout(timer);
  }, []);
  return visible ? <div className="plan-toast" role="status"><span aria-hidden="true">✓ </span><span>{children}</span></div> : null;
}

export function StatusMessage({
  tone = "info",
  title,
  children,
  id,
  priority = tone === "error" ? "assertive" : "polite",
}: Readonly<{
  tone?: StatusTone;
  title?: string;
  children: ReactNode;
  id?: string;
  priority?: "polite" | "assertive";
}>) {
  const text = Children.toArray(children).filter(child => typeof child === "string").join(" ");
  return (
    <div
      className={`status-message status-message--${tone}`}
      id={id}
      role={priority === "assertive" ? "alert" : "status"}
      aria-live={priority}
      aria-atomic="true"
    >
      <span className="status-message__mark" aria-hidden="true">
        {tone === "success" ? "✓" : tone === "error" ? "×" : tone === "warning" ? "!" : "i"}
      </span>
      <div className="status-message__body">
        <span className={tone === "warning" || tone === "error" ? undefined : "visually-hidden"}>{toneLabels[tone]}：</span>
        {title ? <strong>{title}</strong> : null}
        <div>{children}</div>
        {tone === "error" && <CopyErrorNumber key={text} text={text} />}
      </div>
    </div>
  );
}
