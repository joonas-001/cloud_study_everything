"use client";

import { StudyFlow } from "./study-flow";
import Link, { useLinkStatus } from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { StatusMessage } from "@/components/status-message";
import type {
  DiagnosticSessionResponse,
  LearningActivityResponse,
  LearningRunResponse,
  NotificationResponse,
  PlanningProposalResponse,
  SourceChangeCandidateResponse,
} from "@/generated/api-schema";
import {
  getActiveLearningRun,
  getLatestDiagnosticSession,
  getLatestLearningRun,
  getLatestPlanningProposal,
  getNotifications,
  getSourceChangeCandidates,
  messageForError,
} from "@/lib/api";
import { learningQuotes } from "@/lib/learning-quotes";
import { unreadNotificationCount } from "@/lib/inbox";

const SKILL_ID = "algorithm";
const SKILL_VERSION = "0.2.2";

type TodayData = {
  diagnostic: DiagnosticSessionResponse | null;
  proposal: PlanningProposalResponse | null;
  run: LearningRunResponse | null;
  notifications: Array<NotificationResponse>;
  candidates: Array<SourceChangeCandidateResponse>;
};

const completionRuleLabels: Record<LearningActivityResponse["completion_rule"], string> = {
  confirmation: "确认完成来源支持的学习",
  valid_submission: "提交满足结构要求的回答；不据此声称内容正确",
  deterministic_pass: "通过检查，或提交能通过检查的纠错",
  runner_pass: "在隔离环境中通过全部测试",
};

const runStatusLabels: Record<LearningRunResponse["status"], string> = {
  active: "学习执行中",
  paused: "学习执行已暂停（不算失败）",
  retention_pending: "等待保持复习",
  completed: "本次流程已完成（不等于掌握）",
  ended: "本次执行已结束",
};

function TaskLinkText({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  return (
    <>
      <span aria-live="polite" aria-atomic="true">{pending ? "正在打开…" : label}</span>
      <span className="today-action-arrow" aria-hidden="true">{pending ? "…" : "→"}</span>
    </>
  );
}

const bars = [5, 2, 7, 4, 1, 6, 3];
const colors = ["#f4bd38", "#ed718c", "#9271c9", "#46a4ca", "#ff9956", "#96c854", "#526adb"];

// Each frame places the smallest remaining value at the next position.
function sortingFrames() {
  const values = [...bars];
  const frames = [[...values]];
  for (let i = 0; i < values.length - 1; i++) {
    const j = values.indexOf(Math.min(...values.slice(i)));
    if (j === i) continue;
    [values[i], values[j]] = [values[j], values[i]];
    frames.push([...values]);
  }
  return frames;
}

const frames = sortingFrames();

function SortDemo() {
  const [step, setStep] = useState(0);
  const sorted = step === frames.length - 1;
  return (
    <figure className="sort-demo" aria-label="选择排序示例">
      <div className="sort-bars" aria-hidden="true">
        {bars.map(value => (
          <span key={value} style={{
            backgroundColor: colors[value - 1],
            height: (value * 12 + 16) + "%",
            transform: "translateX(" + frames[step].indexOf(value) * 125 + "%)",
          }}>{value}</span>
        ))}
      </div>
      <figcaption>
        <button type="button" onClick={() => setStep(current => (current + 1) % frames.length)}>
          <span aria-hidden="true">{sorted ? "↺" : "▶"}</span>
          {sorted ? "重新演示" : step ? "下一步" : "演示排序"}
        </button>
        <span aria-live="polite" aria-atomic="true">
          {sorted ? "排序完成" : "选择排序"} · {step} / {frames.length - 1}
          <span className="visually-hidden">，当前顺序 {frames[step].join("、")}</span>
        </span>
      </figcaption>
    </figure>
  );
}

function Motto() {
  const [index, setIndex] = useState<number | null>(null);
  useEffect(() => {
    const count = learningQuotes.length;
    let current = Math.floor(Math.random() * count);
    const first = window.setTimeout(() => setIndex(current), 0);
    const interval = window.setInterval(() => {
      current = (current + 1 + Math.floor(Math.random() * (count - 1))) % count;
      setIndex(current);
    }, 7000);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, []);

  const quote = index === null ? null : learningQuotes[index];
  const letters = Array.from(quote?.[0] ?? "");
  return (
    <header className="motto">
      <h1>让学习不再枯燥</h1>
      <p key={index} title={quote?.[1]}>
        <span className="visually-hidden">{quote?.[0]}</span>
        <span aria-hidden="true">
          {letters.map((letter, i) => (
            <span key={i} className="quote-letter" style={{
              animationDelay: (i * 65) + "ms, " + (6700 - i * 45) + "ms",
            }}>{letter}</span>
          ))}
        </span>
      </p>
    </header>
  );
}

function changeDetail(dialog: HTMLDialogElement, open: boolean) {
  const update = () => {
    if (open) dialog.showModal();
    else dialog.close();
  };
  if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.startViewTransition(update);
  } else update();
}

function BadgeLink({ count, label, href, path }: {
  count: number; label: string; href: string; path: string;
}) {
  return (
    <Link className="badge-link" href={href} aria-label={label + "，" + count + " 项"} title={label}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
      {count > 0 && <b>{count > 99 ? "99+" : count}</b>}
    </Link>
  );
}

export function TodayDashboard() {
  const [data, setData] = useState<TodayData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    Promise.all([
      getLatestDiagnosticSession(SKILL_ID, SKILL_VERSION, controller.signal),
      getLatestPlanningProposal(SKILL_ID, SKILL_VERSION, controller.signal),
      getActiveLearningRun(SKILL_ID, SKILL_VERSION, controller.signal),
      getLatestLearningRun(SKILL_ID, SKILL_VERSION, controller.signal),
      getNotifications(controller.signal),
      getSourceChangeCandidates(SKILL_ID, SKILL_VERSION, controller.signal),
    ])
      .then(([diagnostic, proposal, activeRun, latestRun, notifications, candidates]) => {
        if (active) {
          setData({
            diagnostic,
            proposal,
            run: activeRun ?? latestRun,
            notifications,
            candidates,
          });
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(messageForError(reason));
        }
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt]);

  const summary = useMemo(() => buildTodaySummary(data), [data]);

  const dialog = useRef<HTMLDialogElement>(null);
  const { task } = summary;
  return (
    <>
      <StudyFlow />
      <div className="today-stage">
        <Motto />
        <div className="today-study">
          <div className="study-frame"
            onPointerMove={event => {
              if (event.pointerType !== "mouse") return;
              const frame = event.currentTarget;
              const rect = frame.getBoundingClientRect();
              const x = (event.clientX - rect.left) / rect.width;
              const y = (event.clientY - rect.top) / rect.height;
              frame.style.setProperty("--pitch", (y - .5) * 10 + "deg");
              frame.style.setProperty("--yaw", (.5 - x) * 12 + "deg");
            }}>
            <div className="study-face">
              <SortDemo />
              {error ? (
                <StatusMessage tone="error" title="今日任务加载失败">
                  <p>{error}</p>
                  <button type="button" className="today-action" onClick={() => {
                    setError(null);
                    setAttempt(value => value + 1);
                  }}>重试</button>
                </StatusMessage>
              ) : data ? (
                <button type="button" className="study-card" aria-haspopup="dialog"
                  onClick={() => dialog.current && changeDetail(dialog.current, true)}>
                  <strong>{task.title}</strong>
                  {task.activity && <small>{task.activity.estimated_minutes} 分钟</small>}
                  <span aria-hidden="true">↗</span>
                </button>
              ) : (
                <div role="status" className="study-placeholder">
                  <span className="visually-hidden">正在读取今日任务和复习……</span>
                </div>
              )}
            </div>
          </div>
          {data && (
            <div className="study-shortcuts">
              <BadgeLink label="复习" count={summary.dueCount} href="/learning"
                path="M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v5l3 2" />
              <BadgeLink label="最近变化" count={unreadNotificationCount(data.notifications)} href="/inbox"
                path="M5 17H3l2-4v-3a7 7 0 0 1 14 0v3l2 4H5m5 3q2 3 4 0" />
            </div>
          )}
        </div>
      </div>
      <dialog ref={dialog} className="study-detail" aria-labelledby="task-title"
        onCancel={event => {
          event.preventDefault();
          changeDetail(event.currentTarget, false);
        }}>
        <button className="detail-back" type="button" onClick={() => dialog.current && changeDetail(dialog.current, false)}>← 返回首页</button>
        <h2 id="task-title">{task.title}</h2>
        <p>{task.description}</p>
        {task.activity && (
          <>
            <h3>完成标准</h3>
            <p>{completionRuleLabels[task.activity.completion_rule]}</p>
            {task.activity.reason && <p>{task.activity.reason}</p>}
          </>
        )}
        {summary.blockers.length > 0 && (
          <ul>{summary.blockers.map(item => <li key={item}>{item}</li>)}</ul>
        )}
        <Link className="today-action" href={task.href}>
          <TaskLinkText label={task.linkLabel} />
        </Link>
      </dialog>
    </>
  );
}

function buildTodaySummary(data: TodayData | null) {
  const availableActivities =
    data?.run?.activities.filter((activity) =>
      ["available", "correction_required"].includes(activity.status),
    ) ?? [];
  const taskActivity = availableActivities[0] ?? null;
  const task = taskActivity
    ? {
        title: taskActivity.title,
        description:
          taskActivity.status === "correction_required"
            ? "上次提交需要追加纠错；原尝试与修正都会保留。"
            : taskActivity.prompt,
        activity: taskActivity,
        href: "/learning",
        linkLabel: taskActivity.status === "correction_required" ? "继续纠错" : "继续学习",
      }
    : data?.run?.status === "retention_pending"
      ? {
          title: "等待下次复习",
          description: "首轮任务已做完。到了复习时间，这里会出现下一项任务。",
          activity: null,
          href: "/learning",
          linkLabel: "查看学习执行",
        }
      : !data?.diagnostic
        ? {
            title: "先完成算法技能诊断",
            description: "先做几个小题，看看哪些已经会了，哪些还需要练。",
            activity: null,
            href: "/diagnostic",
            linkLabel: "开始诊断",
          }
        : !data.proposal
          ? {
              title: "根据诊断生成规划预览",
              description: "诊断已保存。先看系统给出的任务和顺序，再决定是否开始。",
              activity: null,
              href: "/learning",
              linkLabel: "生成规划预览",
            }
          : {
              title: "查看当前学习执行状态",
              description: data.run
                ? runStatusLabels[data.run.status]
                : "已有一份规划，进入学习页查看可开始的任务。",
              activity: null,
              href: "/learning",
              linkLabel: "查看学习工作区",
            };

  const dueReviews =
    data?.run?.reviews.filter((review) =>
      review.overdue || review.status === "available" || review.status === "failed",
    ) ?? [];
  const blockers: Array<string> = [];
  if (availableActivities.some((activity) => activity.status === "correction_required")) {
    blockers.push("有学习任务需要纠错");
  }
  if (dueReviews.some((review) => review.overdue)) {
    blockers.push("有复习已逾期");
  }
  if (dueReviews.some((review) => review.status === "failed")) {
    blockers.push("复习未通过，需要纠错和复测");
  }
  const flags = new Set(data?.run?.dimensions.flatMap((dimension) => dimension.review_flags) ?? []);
  if (flags.has("manual_review_pending")) blockers.push("部分能力范围等待人工复核");
  if (flags.has("source_review_pending")) blockers.push("部分能力范围等待来源复核");
  if (data?.candidates.some((candidate) => candidate.status === "pending")) {
    blockers.push("有来源更新等待检查");
  }

  return {
    task,
    dueCount: dueReviews.length,
    blockers,
  };
}
