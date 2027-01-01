"use client";

import Link from "next/link";
import { useContext, useRef, useState, type ReactNode } from "react";
import { ReviewActionContext } from "./review-progress";
import { MaxPractice } from "./max-practice";
import styles from "./learning-workspace.module.css";

const paths = {
  menu: "M3 6h18M3 12h18M3 18h18",
  practice: "M4 18V9m8 9V4m8 14v-6M2 21h20",
  course: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  review: "M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2",
  evidence: "M9 4H5v17h14V4h-4M9 2h6v4H9zM8 13l3 3 5-6",
  inbox: "M3 14 6 4h12l3 10v6H3zM3 14h5l1 2h6l1-2h5",
  settings: "M4 7h9m4 0h3M4 17h3m4 0h9M17 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  language: "M3 5h12M9 3v2m3 0c0 5-4 10-9 12m3-9c1 3 3 5 6 7m0 6 5-12 5 12m-8-4h6",
};

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>;
}

type Props = {
  allowExample: boolean;
  practicing: boolean;
  onPracticeChange: (show: boolean) => void;
  courseError: boolean;
  children: ReactNode;
};

export function LearningWorkspace({ allowExample, practicing, onPracticeChange, courseError, children }: Props) {
  const openReviews = useContext(ReviewActionContext);
  const [english, setEnglish] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const tools = useRef<HTMLButtonElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const course = useRef<HTMLDivElement>(null);
  const language = english ? "en" : "zh-CN";
  const title = english ? "My learning" : "我的学习";
  const courseLabel = english ? "Course & plan" : "课程与计划";
  const practiceLabel = english ? "Quick practice" : "随堂练习";

  function switchView(example: boolean) {
    if (example) course.current?.querySelectorAll("video").forEach(video => video.pause());
    onPracticeChange(example);
    setExpanded(false);
    setToolsOpen(false);
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className={styles.layout} lang={language}>
      <aside className={styles.sidebar} onKeyDown={event => {
        if (event.key === "Escape" && toolsOpen && tools.current?.getClientRects().length) {
          setToolsOpen(false);
          tools.current.focus();
        } else if (event.key === "Escape" && expanded) {
          setExpanded(false);
          toggle.current?.focus();
        }
      }}>
        <strong className={styles.title}>{title}</strong>
        <button ref={toggle} type="button" className={styles.toggle} aria-expanded={expanded}
          aria-controls="learning-menu" onClick={() => setExpanded(!expanded)}>
          <Icon name="menu" />{english ? "Learning menu" : "学习菜单"}
          <span>{practicing ? practiceLabel : courseLabel}</span>
        </button>
        <nav id="learning-menu" aria-label={english ? "Learning tools" : "学习工具"} data-expanded={expanded}>
          {allowExample && <button type="button" aria-pressed={practicing} onClick={() => switchView(true)}>
            <Icon name="practice" />{practiceLabel}
          </button>}
          <button type="button" aria-pressed={!practicing} onClick={() => switchView(false)}>
            <Icon name="course" />{courseLabel}
          </button>
          <hr />
          <button className={styles.toolsToggle} type="button" ref={tools} aria-expanded={toolsOpen}
            aria-controls="course-tools" onClick={() => setToolsOpen(!toolsOpen)}>
            <Icon name="menu" />{english ? "Study tools" : "学习工具"}
            <span aria-hidden="true">{toolsOpen ? "−" : "+"}</span>
          </button>
          <div className={styles.tools} id="course-tools" data-expanded={toolsOpen}>
            {openReviews && <button type="button" aria-haspopup="dialog" aria-controls="review-progress"
              onClick={event => {
                // WebKit does not focus a button on pointer activation. The dialog remembers the active opener.
                event.currentTarget.focus({ preventScroll: true });
                openReviews();
              }}>
              <Icon name="review" />{english ? "Review schedule" : "复习安排"}
            </button>}
            <Link href="/evidence" prefetch={false}><Icon name="evidence" />{english ? "Check progress" : "学习情况查验"}</Link>
            <Link href="/inbox" prefetch={false}><Icon name="inbox" />{english ? "Inbox" : "收件箱"}</Link>
          </div>
          <Link href="/settings" prefetch={false}><Icon name="settings" />{english ? "Settings" : "设置"}</Link>
          <hr />
          <button type="button" onClick={() => setEnglish(!english)}
            aria-label={english ? "用中文显示学习菜单和随堂练习" : "Show learning menu and quick practice in English"}>
            <Icon name="language" />{english ? "中文" : "English"}
          </button>
        </nav>
      </aside>
      <div className={styles.stage} ref={stage} tabIndex={-1} role="region"
        aria-label={practicing ? practiceLabel : courseLabel}>
        {practicing && <MaxPractice english={english} openCourse={() => switchView(false)} />}
        {practicing && courseError && <p className={styles.failure} role="status">
          {english ? "Course unavailable. You can still practice here." : "暂时无法读取课程，随堂练习仍可使用。"}
          <button type="button" onClick={() => switchView(false)}>{english ? "View error and retry" : "查看原因与重试"}</button>
        </p>}
        {/* Keep the original course mounted, including its unsent fields and review subscription. */}
        <div lang="zh-CN" hidden={practicing} ref={course}>{children}</div>
      </div>
    </div>
  );
}
