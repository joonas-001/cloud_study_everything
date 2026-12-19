"use client";

import { ModalDialog } from "./modal-dialog";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { LearningRunResponse } from "@/generated/api-schema";
import { CopyErrorNumber } from "./status-message";
import { ApiError, messageForError, getActiveLearningRun, getLatestLearningRun, getLearningRun, startLearningReview } from "@/lib/api";
import { reviewSchedule, reviewTime, type ReviewChoice } from "@/lib/reviews";
import { learningEntry } from "@/lib/learning-entry";

type Scope = {
  run: LearningRunResponse | null;
  select?: (run: LearningRunResponse, taskId: string) => void;
  busy?: boolean;
};

export const ReviewActionContext = createContext<((choice?: ReviewChoice) => void) | null>(null);
export const ReviewContext = createContext<((value: Scope) => () => void) | null>(null);

export function useReviewScope(run: Scope["run"], select?: Scope["select"], busy?: boolean) {
  const register = useContext(ReviewContext);
  useEffect(() => register?.({ run, select, busy }), [register, run, select, busy]);
}

async function readRun(previous: Scope["run"], signal: AbortSignal) {
  const entry = previous ?? learningEntry;
  if (!entry) throw new Error("学习入口待补");
  const { skill_id, skill_version } = entry;
  if (previous) {
    try {
      const fresh = await getLearningRun(previous.id, signal);
      if (fresh.id === previous.id && fresh.skill_id === skill_id && fresh.skill_version === skill_version) return fresh;
      throw new Error("学习记录不匹配");
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) throw error;
    }
  }
  return await getActiveLearningRun(skill_id, skill_version, signal)
    ?? await getLatestLearningRun(skill_id, skill_version, signal);
}

export function useReviewProgress(onClose: () => void) {
  const scope = useRef<Scope | null>(null);
  const register = useCallback((value: Scope) => {
    scope.current = value;
    return () => { if (scope.current === value) scope.current = null; };
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [run, setRun] = useState<Scope["run"]>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [failureText, setFailureText] = useState("");
  const router = useRouter();
  const { choices, next, missing } = reviewSchedule(run);
  useEffect(() => () => pending.current?.abort(), []);

  async function load(selected?: ReviewChoice, auto = false) {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    const previous = selected && run ? run : scope.current?.run ?? null;
    const cancelled = () => signal.aborted || !dialog.current?.open;
    setLoading(true);
    setFailed(false);
    setMessage("");
    try {
      const fresh = await readRun(previous, signal);
      if (cancelled()) return;
      setRun(fresh);
      const schedule = reviewSchedule(fresh);
      const changed = previous && (previous.id !== fresh?.id ||
        reviewSchedule(previous).choices.some(old => !schedule.choices.some(item => item.id === old.id)));
      const choice = selected ? schedule.choices.find(item => item.id === selected.id &&
        item.review?.id === selected.review?.id && item.correction === selected.correction)
        : auto && schedule.choices.length === 1 && !schedule.missing ? schedule.choices[0] : undefined;
      if ((selected && !choice) || (previous && previous.id !== fresh?.id) || (!selected && changed)) {
        setMessage("原任务已完成或已失效，已更新复习安排。");
        return;
      }
      if (!fresh || !choice) return;
      if (choice.review && !choice.correction) {
        try {
          const result = await startLearningReview(choice.review.id, signal);
          if (cancelled()) return;
          if (result.review.id !== choice.review.id || result.review.status !== "available" ||
              result.review.activity_id !== choice.id || result.activity.id !== choice.id ||
              result.activity.status !== "available") throw new Error("复习任务已变化");
        } catch (error) {
          if (cancelled()) return;
          const updated = await readRun(fresh, signal);
          if (cancelled()) return;
          setRun(updated);
          const stale = error instanceof ApiError && [404, 409].includes(error.status);
          setMessage(stale || !reviewSchedule(updated).choices.some(item => item.id === choice.id)
            ? "这项复习已完成或已失效，已更新复习安排。"
            : "未能确认任务可用，已重新读取安排。请重试。");
          return;
        }
      }
      const current = scope.current;
      if (current?.busy || (current?.select && current.run?.id !== fresh.id)) {
        setMessage("学习记录正在更新，请稍后重新查看。");
        return;
      }
      dialog.current?.close();
      if (current?.select) current.select(fresh, choice.id);
      else router.push("/learning?" + new URLSearchParams({
        run: fresh.id, task: choice.id, skill: fresh.skill_id, version: fresh.skill_version, review: "1",
      }));
    } catch (reason) {
      if (!cancelled()) {
        setFailureText(messageForError(reason));
        setFailed(true);
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }

  const opener = useRef<HTMLElement | null>(null);
  function openChoice(choice?: ReviewChoice, auto = false) {
    if (!dialog.current || dialog.current.open) return;
    opener.current = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    dialog.current.showModal();
    void load(choice, auto);
  }

  const popup = (
    <ModalDialog id="review-progress" ref={dialog} className="home-popup" aria-labelledby="review-progress-title"
      onClose={() => {
        if (dialog.current?.open) return;
        pending.current?.abort();
        setRun(null);
        if (opener.current?.getClientRects().length && !opener.current.matches(":disabled")) {
          opener.current.focus({ preventScroll: true });
        } else onClose();
        opener.current = null;
      }}>
      <h2 id="review-progress-title">复习安排</h2>
      <div className="review-scroll" aria-busy={loading}>
        {loading ? <p role="status">正在核对复习安排…</p> : failed ?
          <p role="alert">{!learningEntry && !run ? "学习入口待补，请核对技能和版本。" : "暂时无法读取复习安排。"}{failureText}<CopyErrorNumber key={failureText} text={failureText} /></p> : <>
          {message && <p role="status">{message}</p>}
          {run?.status === "paused" && <p>学习已暂停，请先在学习页继续学习。</p>}
          {missing && <p>部分复习任务信息待补，暂时无法打开。</p>}
          {choices.some(item => item.correction) && <p>复习未通过，请先订正。已有的复习安排会保留。</p>}
          {!choices.length && !next && !missing && run?.status !== "paused" &&
            <p>{run?.status === "completed" ? "本轮复习已完成。" : run?.status === "ended" ? "本轮学习已结束。" : "完成本轮练习后，再来查看复习时间"}</p>}
          {next && <p>下次复习（本地时间）<time dateTime={next}>{reviewTime(next)}</time></p>}
          {choices.length > 1 && <p>请选择一项，最早到期的排在前面。</p>}
          {choices.map(item => <button type="button" className="review-choice" key={item.id}
            onClick={() => void load(item)}>
            <span>{item.title}<time dateTime={item.due}>{reviewTime(item.due)}</time></span>
            <strong>{item.correction ? "去订正" : "去复习"}</strong>
          </button>)}
        </>}
      </div>
      <form method="dialog">
        <button className="text-button">关闭</button>
        {!loading && (failed || missing || message) &&
          <button type="button" className="text-button" onClick={() => void load()}>重试</button>}
      </form>
    </ModalDialog>
  );
  return { register, openChoice, openReviews: () => openChoice(undefined, true), popup };
}
