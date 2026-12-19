"use client";

import { ModalDialog } from "./modal-dialog";
import Link from "next/link";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import type { LearningRunResponse, MasteryEvidenceItemResponse } from "@/generated/api-schema";
import { choices } from "@/lib/answer-labels";
import { practiceHistory, checkDescription } from "@/lib/evidence";
import { reviewSchedule, reviewTime, type ReviewChoice } from "@/lib/reviews";
import { lessonTitle } from "./lesson";
import { ReviewActionContext } from "./review-progress";

export type Citation = { id: string; title: string; url?: string };
type Row = ReturnType<typeof practiceHistory>[number];
function Answer({ row, sources }: { row: Row; sources: Citation[] }) {
  const { activity, attempt } = row;
  const fields = activity.submission_fields.filter(field => Object.hasOwn(attempt.submission, field.id));
  return <>
    <h2 id="answer-title">{lessonTitle(activity)}</h2>
    <p>{reviewTime(attempt.created_at)} · {row.result}</p>
    <p>{activity.prompt}</p>
    <h3>当次回答</h3>
    {fields.length ? fields.map(field => {
      const value = String(attempt.submission[field.id] ?? "");
      const answer = field.kind === "choice" && Object.hasOwn(choices, value) ? choices[value]
        : field.kind === "confirmation" ? (value === "true" ? "已确认" : "未确认") : value;
      return <div key={field.id}><b>{field.label}</b><pre>{answer || "暂无记录"}</pre></div>;
    }) : <p>暂无记录</p>}
    <h3>检查方式</h3>
    {attempt.evaluations.length ? attempt.evaluations.map(check =>
      <p key={check.id}>{check.method === "runner" && check.detail.status === "infrastructure_error"
        ? "代码测试 · 运行环境不可用" : checkDescription(check.method, check.result)}</p>) : <p>暂无记录</p>}
    <h3>资料来源</h3>
    {activity.source_ids.length ? activity.source_ids.map(id => {
      const source = sources.find(item => item.id === id);
      return <p key={id}>{source?.url
        ? <a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>
        : source?.title ?? `${id}（标题待补）`}</p>;
    }) : <p>暂无记录</p>}
  </>;
}

export function PracticeHistory({ run, records, sources, pending, failed }: {
  pending: boolean; failed: boolean;
  run: LearningRunResponse; records: MasteryEvidenceItemResponse[]; sources: Citation[];
}) {
  const openReview = useContext(ReviewActionContext);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<Row | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const origin = useRef<{ button: HTMLButtonElement; y: number } | null>(null);
  const rows = useMemo(() => {
    const entries = practiceHistory(run.activities, records);
    return pending ? entries.map(row => ({
      ...row, result: failed ? "检查结果暂不可用" : "正在核对结果…",
    })) : entries;
  }, [run, records, pending, failed]);
  const visible = rows.filter(row => !filter || row.result === filter);
  const schedule = reviewSchedule(run);
  const tasks = schedule.choices;
  const corrections = ["active", "retention_pending"].includes(run.status)
    ? run.activities.filter(item => !tasks.some(task => task.id === item.id) && item.type !== "review" &&
      (item.status === "correction_required" || (item.type === "correction" && item.status === "available"))) : [];

  useEffect(() => {
    function restore() {
      const row = rows.find(item => window.location.hash === "#answer-" + encodeURIComponent(item.attempt.id));
      setSelected(row ?? null);
      if (!row && dialog.current?.open) {
        dialog.current.close();
        const saved = origin.current;
        if (saved) {
          saved.button.focus({ preventScroll: true });
          window.scrollTo(0, saved.y);
        }
      }
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [rows]);

  const selectedId = selected?.attempt.id;
  useEffect(() => {
    if (selectedId && dialog.current) {
      if (!dialog.current.open) dialog.current.showModal();
      dialog.current.scrollTop = 0;
    }
  }, [selectedId]);

  function show(row: Row, button: HTMLButtonElement) {
    origin.current = { button, y: window.scrollY };
    window.history.pushState({ answer: row.attempt.id }, "", "#answer-" + encodeURIComponent(row.attempt.id));
    setSelected(row);
  }

  function dismiss() {
    window.history.replaceState(null, "", location.pathname + location.search);
    dialog.current?.close();
    setSelected(null);
  }

  function back() {
    if (origin.current) window.history.back();
    else dismiss();
  }

  function reviewButton(choice: ReviewChoice) {
    return <button type="button" className="history-action" onClick={() => {
      if (selected) dismiss();
      openReview?.(choice);
    }}>{choice.correction ? "去订正" : "去复习"}</button>;
  }

  function correctionLink(id: string) {
    return <Link className="history-action" replace={Boolean(selected)}
      href={"/learning?" + new URLSearchParams({ run: run.id, task: id })}>去订正</Link>;
  }

  function taskAction(row: Row) {
    const { activity, attempt } = row;
    const latest = activity.attempts.at(-1);
    if (latest?.id !== attempt.id) return null;
    const review = tasks.find(item => item.id === activity.id || item.review?.activity_id === activity.id);
    if (review) return reviewButton(review);
    if (corrections.some(item => item.id === activity.id)) return correctionLink(activity.id);
    return null;
  }

  function next(row: Row) {
    const { activity } = row;
    const latest = rows.find(item => item.activity.id === activity.id);
    if (latest && latest.attempt.id !== row.attempt.id) {
      return <button type="button" className="history-action" onClick={() => {
        window.history.replaceState({ answer: latest.attempt.id }, "", "#answer-" + encodeURIComponent(latest.attempt.id));
        setSelected(latest);
      }}>查看本题最新回答</button>;
    }
    const action = taskAction(row);
    if (action) return action;
    if (run.status === "paused") return <Link href="/learning">继续学习</Link>;
    if (run.status === "ended" || run.status === "completed") return <p>本轮学习已结束，只能查看学习记录。</p>;
    if (activity.status === "available") return <Link href={"/learning?" +
      new URLSearchParams({ run: run.id, task: activity.id })}>继续练习</Link>;
    if (schedule.next) return <p>下次复习（本地时间）{reviewTime(schedule.next)}</p>;
    return <Link href="/learning">进入学习</Link>;
  }

  return <>
    {(tasks.length > 0 || corrections.length > 0 || schedule.missing || run.status === "paused" || schedule.next) &&
    <section className="history-section" aria-label="待办">
      {(tasks.length > 0 || corrections.length > 0) && <h2>到期复习与订正</h2>}
      {tasks.map(task => <div key={task.id} className="history-line">
        <span>{task.title}<small>{reviewTime(task.due)} · {task.correction ? "待订正" : "已到期"}</small></span>
        {reviewButton(task)}
      </div>)}
      {corrections.map(item => <div key={item.id} className="history-line">
        <span>{lessonTitle(item)}<small>待订正</small></span>{correctionLink(item.id)}
      </div>)}
      {schedule.missing && <p>部分复习任务信息待补。</p>}
      {!tasks.length && !corrections.length && !schedule.missing &&
        (run.status === "paused" ? <Link href="/learning">继续学习</Link> :
          schedule.next && <p>下次复习（本地时间）{reviewTime(schedule.next)}</p>)}
    </section>}
    <section className="history-section" aria-label="练习记录">
      <header><h2 className="visually-hidden">练习记录</h2>
        <select disabled={pending} aria-label="筛选练习结果" value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="">全部结果</option>
          {Array.from(new Set(rows.map(row => row.result))).map(result =>
            <option key={result} value={result}>{result}</option>)}
        </select>
      </header>
      {pending && !failed && <p role="status">正在读取练习结果…</p>}
      {visible.length ? visible.map(row => {
        const action = taskAction(row);
        return <div className="history-entry" key={row.attempt.id}>
        <button type="button" className="history-row" aria-haspopup="dialog"
          onClick={event => show(row, event.currentTarget)}>
          <span>{lessonTitle(row.activity)}</span>
          <time dateTime={row.attempt.created_at}>{reviewTime(row.attempt.created_at)}</time>
          <small>{row.result}</small>{!action && <strong>查看回答</strong>}
        </button>
        {action}
        </div>;
      }) : !pending && <p>暂无记录</p>}
    </section>
    <ModalDialog ref={dialog} className="answer-dialog" aria-labelledby="answer-title"
      onCancel={event => { event.preventDefault(); back(); }}>
      {selected && <>
        <Answer row={selected} sources={sources} />
        <h3>下一步</h3>{next(selected)}
      </>}
    </ModalDialog>
  </>;
}
