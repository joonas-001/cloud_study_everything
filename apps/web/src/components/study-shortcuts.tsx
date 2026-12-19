"use client";

import { ModalDialog } from "./modal-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

export function StudyShortcuts() {
  const pathname = usePathname();
  const download = useRef<HTMLDialogElement>(null);
  const [platform, setPlatform] = useState("桌面端");
  const open = (name: string) => {
    setPlatform(name);
    download.current?.showModal();
  };
  return <>
    <div className="study-shortcuts">
      <Link href="/settings" aria-current={pathname === "/settings" ? "page" : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m9.5 3 .6-1h3.8l.7 2.3 2.2 1.3 2.4-.5 2 3.5-1.6 1.8v3.2l1.6 1.8-2 3.5-2.4-.5-2.2 1.3-.7 2.3h-3.8l-.7-2.3-2.2-1.3-2.4.5-2-3.5 1.6-1.8v-3.2L2.8 8.6l2-3.5 2.4.5 2.2-1.3Z"/>
          <circle cx="12" cy="12" r="3.5"/>
        </svg>设置
      </Link>
      <button type="button" aria-haspopup="dialog" onClick={() => open("桌面端")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3.5" width="20" height="13.5" rx="3"/><path d="M6 21h12"/></svg>
        获取桌面端
      </button>
      <button type="button" aria-haspopup="dialog" onClick={() => open("App")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="M11 18.5h2"/></svg>
        获取 APP
      </button>
    </div>
    <ModalDialog ref={download} className="home-popup" aria-labelledby="download-title">
      <h2 id="download-title">{platform}暂未发布</h2>
      <p>{platform === "桌面端"
        ? "你可以继续在电脑浏览器中使用云奕学，也可以将当前页面加入书签。"
        : "你可以继续在手机浏览器中使用云奕学。如果浏览器菜单提供“添加到主屏幕”，也可以用它创建快捷入口。"}</p>
      <form method="dialog"><button className="primary-button">知道了</button></form>
    </ModalDialog>
  </>;
}
