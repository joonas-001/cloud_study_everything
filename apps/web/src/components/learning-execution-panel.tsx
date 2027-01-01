"use client";
import { SectionChoice, SectionGroup } from "./section-group";
import { ModalDialog } from "./modal-dialog";
import { choices } from "@/lib/answer-labels";
import { useReviewScope } from "./review-progress";
import { reviewSchedule, reviewTime } from "@/lib/reviews";

import { currentTask, rememberTask, rememberToday } from "@/lib/study-demo";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ComponentProps } from "react";

import { usePageRead } from "./page-read";
import { SaveToast, StatusMessage } from "@/components/status-message";
import type {
  LearningIndependentReviewResponse,
  LearningActivityResponse,
  LearningRunResponse,
  PlanningOptionResponse,
  RunnerInvocationResponse,
  TodayLearningResponse,
} from "@/generated/api-schema";
import {
  ApiError,
  correctLearningActivityAttempt,
  createLearningIndependentReview,
  createLearningRun,
  endLearningRun,
  executeRunnerAttempt,
  generateTodayLearning,
  getLearningBranchGates,
  getLearningStageCheckpoints,
  getRunnerAvailability,
  messageForError,
  pauseLearningRun,
  resumeLearningRun,
  selfReviewActivityAttempt,
  submitLearningActivityAttempt,
} from "@/lib/api";

import { DIMENSION_COPY, EVIDENCE_LEVEL_COPY, REVIEW_FLAG_COPY } from "@/lib/evidence";
import { Lesson, lessonTitle } from "./lesson";



type LearningExecutionPanelProps = {
  onReviewSelected: () => void;
  initialRun: LearningRunResponse | null;
  plans: readonly PlanningOptionResponse[];
  latestDiagnosticAt?: string;
  resumeRunId?: string;
  resumeTaskId?: string;
  planSections: React.ReactNode;
};

const runnerReasonLabels: Record<string, string> = {
  docker_unavailable: "尚未安装 Docker Desktop",
  docker_daemon_unavailable: "Docker Desktop 服务未就绪",
  runner_disk_budget_unavailable: "D 盘剩余空间低于安全门槛",
  runner_disk_budget_exceeded: "数据已超过 6 GB 上限",
  remote_runner_disabled: "当前部署没有启用隔离运行服务。",
  image_unavailable: "隔离运行环境缺少锁定的运行镜像。",
};

type Caret = { start: number; end: number; direction: "forward" | "backward" | "none" };
type Draft = { fields: Record<string, string>; carets: Record<string, Caret>; retained: boolean };

const draftPrefix = "learning-draft:";
const volatileDrafts = new Map<string, Draft>();
const legacyRunnerLanguages: Record<string, "cpp" | "python"> = {
  "max-index-cpp-v1": "cpp",
  "max-index-python-v1": "python",
  "max-index-retention-cpp-v1": "cpp",
};

function readDrafts(): Record<string, Draft> {
  if (typeof window === "undefined") return {};
  const drafts: Record<string, Draft> = {};
  try {
    for (let index = 0; index < sessionStorage.length; index++) {
      const key = sessionStorage.key(index);
      if (!key?.startsWith(draftPrefix)) continue;
      try {
        const draft = JSON.parse(sessionStorage.getItem(key) ?? "null") as Draft | null;
        if (draft?.fields && Object.values(draft.fields).every((value) => typeof value === "string")) {
          drafts[key] = { fields: draft.fields, carets: draft.carets ?? {}, retained: true };
        }
      } catch {
        // A malformed entry does not prevent reading the other drafts.
      }
    }
  } catch {
    // Some browser settings disable session storage.
  }
  return { ...drafts, ...Object.fromEntries(volatileDrafts) };
}

function storeDraft(key: string, draft: Draft): Draft {
  try {
    sessionStorage.setItem(key, JSON.stringify({ fields: draft.fields, carets: draft.carets }));
    volatileDrafts.delete(key);
    return { ...draft, retained: true };
  } catch {
    const temporary = { ...draft, retained: false };
    volatileDrafts.set(key, temporary);
    return temporary;
  }
}

function DraftTextarea({ caret, ...props }: ComponentProps<"textarea"> & { caret?: Caret }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [initialCaret] = useState(caret);
  useLayoutEffect(() => {
    if (initialCaret && field.current) {
      field.current.setSelectionRange(initialCaret.start, initialCaret.end, initialCaret.direction);
    }
  }, [initialCaret]);
  return <textarea {...props} ref={field} />;
}

function cursorOf(field: HTMLTextAreaElement): Caret {
  return { start: field.selectionStart, end: field.selectionEnd, direction: field.selectionDirection };
}

const practiceHints: Record<string, string> = {
  "programming-check": "试着把数组里的数全部拿掉。现在还有第一个数可以读吗？",
  "complexity-check": "先用 n = 8 试一试。log₂ 8 等于 3，算出三种结果后再排一次。",
  "structure-check": "想一想，哪种结构能直接跳到第 100 个位置？",
  "checkpoint-correction": "如果只知道第一个节点的位置，怎么找到第 3 个节点？",
};

const resultLabels: Record<string, string> = {
  queued: "正在排队", running: "正在运行", passed: "通过", failed: "未通过",
  timeout: "运行超时", output_limit: "输出过长", infrastructure_error: "运行环境出错，请稍后重试",
};

const dailyPriorityLabels: Record<string, string> = {
  due_retention: "到期复习",
  failed_correction: "订正错题",
  blocking_prerequisite: "先学基础",
  new_content: "新内容",
};

const checkpointStatusLabels: Record<string, string> = {
  not_started: "尚未开始",
  in_progress: "初轮学习中",
  initial_learning_completed: "初轮学习已完成",
};

function dimensionName(value: string) {
  return DIMENSION_COPY[value as keyof typeof DIMENSION_COPY]?.title ?? "练习";
}

function resultName(value: unknown) {
  return EVIDENCE_LEVEL_COPY[value as keyof typeof EVIDENCE_LEVEL_COPY]?.label ?? "待检查";
}

function requirementLabel(requirement: Record<string, unknown>): string {
  const title = String(requirement.title ?? "练习要求");
  const dimension = dimensionName(String(requirement.dimension));
  const required = requirement.required_level
    ? `需 ${resultName(requirement.required_level)}`
    : "需真人复核";
  const actual = requirement.actual_level
    ? `，现有 ${resultName(requirement.actual_level)}`
    : "";
  return `${title} · ${dimension} · ${required}${actual}`;
}

function localDateTimeValue(date = new Date()): string {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function runnerFeedback(invocation: RunnerInvocationResponse): string {
  if (invocation.status === "infrastructure_error") return "运行环境不可用。请检查运行条件后重试。";
  if (invocation.status === "failed") {
    switch (invocation.failure_code) {
      case "compile_failed": return "代码错误。编译未通过，请检查语法和类型。";
      case "runtime_failed": return "代码错误。程序运行时异常退出。";
      case "wrong_output": return "答案不符。程序已运行，但输出与题目要求不一致。";
    }
  }
  return resultLabels[invocation.status] ?? "暂无运行结果";
}

function selfReviewRubric(activity: LearningActivityResponse): string | null {
  if (activity.template_activity_id === "checkpoint-explanation") {
    return "explanation-self-review";
  }
  if (activity.type === "explanation") {
    return "understanding-rubric";
  }
  if (activity.template_activity_id === "checkpoint-transfer") {
    return "transfer-self-review";
  }
  if (activity.type === "transfer") {
    return "transfer-rubric";
  }
  if (activity.template_activity_id === "checkpoint-project") {
    return "project-self-review";
  }
  if (activity.type === "project_evidence") {
    return "artifact-rubric";
  }
  if (activity.type === "correction") {
    return "correction-rubric";
  }
  return null;
}

export function LearningExecutionPanel({
  onReviewSelected,
  initialRun,
  plans,
  latestDiagnosticAt,
  resumeRunId,
  resumeTaskId,
  planSections,
}: LearningExecutionPanelProps) {
  const router = useRouter();
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [confirmHistorical, setConfirmHistorical] = useState(false);
  const [confirmReuse, setConfirmReuse] = useState(false);
  const [confirmCodeExecution, setConfirmCodeExecution] = useState(false);
  const [run, setRun] = useState(initialRun);
  const [today, setToday] = useState<TodayLearningResponse | null>(null);
  const runner = usePageRead(["getRunnerAvailability"], getRunnerAvailability);
  const runnerAvailability = runner.data;
  const runnerReadFailed = !!runner.error;
  const [availableMinutes, setAvailableMinutes] = useState(120);
  const [allowOvertime, setAllowOvertime] = useState(false);
  const [overtimeReason, setOvertimeReason] = useState("");
  const [pauseReason, setPauseReason] = useState("");
  const record = [run?.skill_id, run?.skill_version, run?.id, run?.updated_at];
  const checkpoints = usePageRead(["checkpoints", ...record],
    signal => getLearningStageCheckpoints(run!.id, signal), !!run);
  const stageCheckpoints = checkpoints.data ?? [];
  const gates = usePageRead(["gates", ...record],
    signal => getLearningBranchGates(run!.id, signal), !!stageCheckpoints.length);
  const branchGates = gates.data;
  const [independentReviews, setIndependentReviews] = useState<
    Array<LearningIndependentReviewResponse>
  >([]);
  const [reviewerRelationship, setReviewerRelationship] = useState("");
  const [reviewDimension, setReviewDimension] = useState<
    "understanding" | "operation" | "transfer" | "artifact" | "retention" | "correction"
  >("understanding");
  const [reviewConclusion, setReviewConclusion] = useState<
    "meets" | "needs_work" | "uncertain"
  >("meets");
  const [reviewedAt, setReviewedAt] = useState(localDateTimeValue());
  const [selectedActivityId, setSelectedActivityId] = useState(
    initialRun && initialRun.id === resumeRunId ? resumeTaskId ?? "" : "",
  );
  const [drafts, setDrafts] = useState(readDrafts);
  const [discardMessage, setDiscardMessage] = useState("");
  const [runnerFailure, setRunnerFailure] = useState<{ attemptId: string; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activityHeading = useRef<HTMLHeadingElement>(null);
  const focusedResume = useRef(false);
  const discardDialog = useRef<HTMLDialogElement>(null);
  const pendingDiscard = useRef<(() => void) | null>(null);
  const leavingPage = useRef(false);
  const [reviewNotice, setReviewNotice] = useState("");
  useReviewScope(run, (fresh, taskId) => {
    onReviewSelected();
    setRun(fresh);
    setToday(null);
    setSelectedActivityId(taskId);
    setReviewNotice("");
    requestAnimationFrame(() => activityHeading.current?.focus());
  }, busy);

  function applySubmission(fresh: LearningRunResponse) {
    setRun(fresh);
    setToday(null);
    const { choices, next } = reviewSchedule(fresh);
    const failed = fresh.reviews.find(item => item.activity_id === selectedActivity?.id && item.status === "failed");
    const correction = choices.find(item => item.correction && (failed ? item.review?.id === failed.id : item.id === selectedActivity?.id));
    const date = next ? "下次复习（本地时间）" + reviewTime(next) : "";
    if (correction) {
      setSelectedActivityId(correction.id);
      setReviewNotice("复习未通过，请在下方订正。" + date);
    } else if (selectedActivity?.template_activity_id.startsWith("review-correction:")) {
      setReviewNotice(date);
    } else {
      setReviewNotice(failed ? "复习未通过，订正任务待补。" + date : "");
    }
  }

  const selectedPlan = plans.find((item) => item.id === selectedPlanId) ?? plans[0] ?? null;
  const latestSavedPlan = plans[0];
  const terminalRun = run && (run.status === "completed" || run.status === "ended") ? run : null;
  const reusable = terminalRun && terminalRun.planning_proposal_id === selectedPlan?.id ? terminalRun : null;
  const availableActivities = useMemo(
    () =>
      !run || !["active", "retention_pending"].includes(run.status)
        ? []
        : today?.tasks ??
          run?.activities.filter((item) =>
            ["available", "correction_required"].includes(item.status),
          ) ??
          [],
    [run, today],
  );
  const selectedActivity =
    availableActivities.find((item) => item.id === selectedActivityId) ??
    currentTask(run?.id, availableActivities);
  const latestAttempt =
    selectedActivity?.attempts[selectedActivity.attempts.length - 1] ?? null;
  const language = selectedActivity?.language === "none"
    ? legacyRunnerLanguages[selectedActivity.runner_task_id ?? ""] ?? "none"
    : selectedActivity?.language;
  const draftKey = run && selectedActivity
    ? `${draftPrefix}${run.id}:${selectedActivity.id}:${language}`
    : "";
  const draft = drafts[draftKey];
  const savedFields = Object.fromEntries(
    Object.entries(latestAttempt?.submission ?? {}).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
  const submission = draft?.fields ?? savedFields;
  const hasCode = selectedActivity?.submission_fields.some((field) => field.kind === "code");
  const runBlockedReason = !selectedActivity?.runner_task_id
    ? "这项练习没有可用的隔离运行任务。"
    : run?.code_execution !== "enabled"
      ? "本次学习记录未授权运行代码。"
      : runnerReadFailed
        ? "暂时无法读取运行环境状态。"
        : !runnerAvailability
          ? "正在检查运行环境…"
          : !runnerAvailability.available
            ? runnerReasonLabels[runnerAvailability.reason_code ?? ""] ?? "运行环境不可用。"
            : null;
  const savedCode = selectedActivity?.submission_fields.some(field => field.kind === "code" && savedFields[field.id]?.trim());
  const savedCodeCanRun = !!(savedCode && latestAttempt && !draft && !runBlockedReason);

  const removeDrafts = useCallback((keys: string[]) => {
    for (const key of keys) {
      volatileDrafts.delete(key);
      try { sessionStorage.removeItem(key); } catch { /* Storage may be disabled. */ }
    }
    setDrafts((current) => {
      const next = { ...current };
      for (const key of keys) delete next[key];
      return next;
    });
  }, []);

  function updateField(id: string, value: string, caret?: Caret) {
    if (!draftKey) return;
    const fields = { ...submission, [id]: value };
    if (Object.keys(fields).every((name) => fields[name] === (savedFields[name] ?? ""))) {
      if (draft) removeDrafts([draftKey]);
      return;
    }
    const next = storeDraft(draftKey, {
      fields,
      carets: caret ? { ...draft?.carets, [id]: caret } : draft?.carets ?? {},
      retained: false,
    });
    setDrafts((current) => ({ ...current, [draftKey]: next }));
  }

  function keepCaret(id: string, field: HTMLTextAreaElement) {
    if (!draft) return;
    const caret = cursorOf(field);
    const previous = draft.carets[id];
    if (previous?.start === caret.start && previous.end === caret.end && previous.direction === caret.direction) return;
    updateField(id, field.value, caret);
  }

  const confirmDiscard = useCallback((message: string, action: () => void) => {
    pendingDiscard.current = action;
    setDiscardMessage(message);
    discardDialog.current?.showModal();
  }, []);

  useEffect(() => {
    if (!run || !selectedActivity) return;
    rememberTask(run.id, selectedActivity.id);
    if (resumeRunId === run.id && !focusedResume.current) {
      focusedResume.current = true;
      activityHeading.current?.focus();
    }
  }, [run, selectedActivity, resumeRunId]);

  useEffect(() => {
    const unretained = Object.keys(drafts).filter((key) => !drafts[key].retained);
    if (!unretained.length) return;

    function beforeUnload(event: BeforeUnloadEvent) {
      if (leavingPage.current) return;
      event.preventDefault();
      event.returnValue = "";
    }

    function interceptLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const destination = new URL(link.href);
      const sameOrigin = destination.origin === window.location.origin;
      if (!["http:", "https:"].includes(destination.protocol) ||
        (sameOrigin && destination.pathname === window.location.pathname && destination.search === window.location.search)) return;
      event.preventDefault();
      event.stopPropagation();
      confirmDiscard("浏览器无法保存本次草稿。离开页面会丢失未保存的修改。", () => {
        removeDrafts(unretained);
        if (sameOrigin) {
          router.push(destination.pathname + destination.search + destination.hash);
        } else {
          leavingPage.current = true;
          window.location.assign(destination.href);
        }
      });
    }

    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", interceptLink, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", interceptLink, true);
    };
  }, [confirmDiscard, drafts, removeDrafts, router]);

  const writing = useRef(false);
  async function execute(action: () => Promise<void>) {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (reason: unknown) {
      setError(messageForError(reason));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  function createOrReuseRun() {
    if (!selectedPlan) {
      return;
    }
    if (!confirmCodeExecution || (selectedPlan.is_historical && !confirmHistorical) || (reusable && !confirmReuse)) return;
    void execute(async () => {
      const created = await createLearningRun({
        planning_proposal_id: selectedPlan.id,
        preview: true,
        code_execution: confirmCodeExecution,
        external_ai: false,
        confirm_historical_plan: selectedPlan.is_historical && confirmHistorical,
        reuse_from_run_id: reusable?.id ?? null,
        confirm_reuse: reusable ? confirmReuse : false,
      });
      if (created.planning_proposal_id !== selectedPlan.id || created.id === reusable?.id) throw new Error();
      setRun(created);
      setToday(null);
      setSelectedActivityId("");
      setConfirmHistorical(false);
      setConfirmReuse(false);
      setConfirmCodeExecution(false);
    });
  }

  function runLatestAttempt() {
    if (!run || !latestAttempt || !savedCodeCanRun) {
      return;
    }
    if (!window.confirm("运行已保存的代码？代码会提交到隔离运行环境并记录结果。如果使用远程运行服务，代码将发送到该服务。")) return;
    setRunnerFailure(null);
    void execute(async () => {
      try {
        const result = await executeRunnerAttempt(latestAttempt.id);
        applySubmission(result.run);
      } catch (reason: unknown) {
        const code = reason instanceof ApiError ? reason.code : null;
        const message = code === "runner_requires_latest_attempt" || code === "learning_run_read_only"
          ? "当前版本无法运行。请重新打开本题，核对学习记录和已保存的代码。"
          : code === "runner_busy"
            ? "运行环境正忙。请等待当前任务结束后重试。"
            : messageForError(reason);
        setRunnerFailure({ attemptId: latestAttempt.id, message });
      }
    });
  }

  function generateToday() {
    if (!run) {
      return;
    }
    void execute(async () => {
      const nextToday = await generateTodayLearning(run.id, {
        available_minutes: availableMinutes,
        allow_overtime: availableMinutes > 120 && allowOvertime,
        overtime_reason:
          availableMinutes > 120 && allowOvertime ? overtimeReason : null,
      });
      rememberToday(nextToday);
      setToday(nextToday);
      setSelectedActivityId(nextToday.tasks[0]?.id ?? "");
    });
  }

  function pauseRun() {
    if (!run) {
      return;
    }
    void execute(async () => {
      setRun(await pauseLearningRun(run.id, { reason: pauseReason }));
      setToday(null);
      setPauseReason("");
    });
  }

  function resumeRun() {
    if (!run) {
      return;
    }
    void execute(async () => {
      setRun(await resumeLearningRun(run.id));
      setToday(null);
    });
  }

  function recordIndependentReview() {
    if (!run || !selectedActivity || selectedActivity.capability_ids.length === 0) {
      return;
    }
    void execute(async () => {
      const review = await createLearningIndependentReview(run.id, {
        activity_id: selectedActivity.id,
        capability_ids: selectedActivity.capability_ids,
        dimension: reviewDimension,
        reviewer_relationship: reviewerRelationship,
        rubric_id: `${reviewDimension}-rubric`,
        rubric_version: "1.0.0",
        conclusion: reviewConclusion,
        reviewed_at: new Date(reviewedAt).toISOString(),
      });
      setIndependentReviews((items) => [...items, review]);
      setReviewerRelationship("");
      setReviewedAt(localDateTimeValue());
      gates.retry();
    });
  }

  const [savedAttemptId, setSavedAttemptId] = useState<string>();
  function submitActivity(markUncertain = false) {
    if (!run || !selectedActivity) {
      return;
    }
    void execute(async () => {
      const latestAttempt =
        selectedActivity.attempts[selectedActivity.attempts.length - 1];
      const payload = {
        submission: selectedActivity.type === "study"
          ? { ...submission, ...Object.fromEntries(selectedActivity.submission_fields
              .filter(field => field.kind === "confirmation")
              .map(field => [field.id, "true"])) }
          : submission,
        mark_uncertain: markUncertain,
      };
      const result =
        selectedActivity.status === "correction_required" && latestAttempt
          ? await correctLearningActivityAttempt(
              selectedActivity.id,
              latestAttempt.id,
              payload,
            )
          : await submitLearningActivityAttempt(selectedActivity.id, payload);
      applySubmission(result.run);
      if (hasCode && !markUncertain) setSavedAttemptId(result.activity.attempts.at(-1)?.id);
      if (draftKey) removeDrafts([draftKey]);
      if (!hasCode || result.activity.status === "completed") {
        requestAnimationFrame(() => activityHeading.current?.focus());
      }
    });
  }

  function reviewAttempt(
    activity: LearningActivityResponse,
    result: "not_yet" | "uncertain" | "meets",
  ) {
    const rubricId = selfReviewRubric(activity);
    const attempt = activity.attempts[activity.attempts.length - 1];
    if (!run || !rubricId || !attempt) {
      return;
    }
    void execute(async () => {
      const reviewed = await selfReviewActivityAttempt(attempt.id, {
        rubric_id: rubricId,
        result,
      });
      setRun(reviewed.run);
      setToday(null);
      setSelectedActivityId(
        reviewed.activity.status === "correction_required"
          ? reviewed.activity.id
          : "",
      );
    });
  }

  function finishRun() {
    if (!run) {
      return;
    }
    const runDraftKeys = Object.keys(drafts).filter((key) => key.startsWith(`${draftPrefix}${run.id}:`));
    const finish = () => void execute(async () => {
      setRun(await endLearningRun(run.id));
      setToday(null);
      if (runDraftKeys.length) removeDrafts(runDraftKeys);
    });
    if (runDraftKeys.length) {
      confirmDiscard("结束学习后只能查看学习记录。本次学习中未提交的草稿将丢失。", finish);
    } else {
      if (window.confirm("结束本次学习？结束后只能查看学习记录，无法继续本次学习。")) finish();
    }
  }

  if (!run && !plans.length && !error) return null;

  return (
    <section className="execution-panel" aria-live="polite">
      <ModalDialog ref={discardDialog} className="home-popup" aria-labelledby="discard-learning-title"
        onClose={() => { pendingDiscard.current = null; }}>
        <h2 id="discard-learning-title">放弃未提交的修改？</h2>
        <p>{discardMessage}</p>
        <div className="answer-actions">
          <button className="text-button" type="button" onClick={() => discardDialog.current?.close()}>继续编辑</button>
          <button className="primary-button" type="button" onClick={() => {
            const discard = pendingDiscard.current;
            pendingDiscard.current = null;
            discardDialog.current?.close();
            discard?.();
          }}>{discardMessage.startsWith("结束学习") ? "放弃修改并结束学习" : "放弃修改"}</button>
        </div>
      </ModalDialog>
      {[runner, checkpoints, gates].map((item, index) => item.error && <p role="alert" key={index}>
        {["运行环境", "阶段记录", "进阶条件"][index]}读取失败。{item.error}
        <button className="text-button" type="button" onClick={item.retry}>重试</button></p>)}
      {reviewNotice && !selectedActivity && <p role="status">{reviewNotice}</p>}
      {error ? (
        <StatusMessage tone="error" title="暂时无法继续学习">
          {error}
        </StatusMessage>
      ) : null}
      <SectionGroup persistent resetKey={today ?? run}>
        <SectionChoice label={run?.status === "retention_pending" ? "定期复习" : "学习任务"} className="current-lesson" onCollapse={() => activityHeading.current?.closest(".activity-workspace")?.querySelector("video")?.pause()}>
      {run && <header className="execution-header">
        <h2 className="visually-hidden">{run.status === "retention_pending" ? "定期复习" : "学习任务"}</h2>
        <Link href="/evidence">查看学习记录</Link>
      </header>}



      {terminalRun && <p role="status">{terminalRun.status === "ended" ? "本次学习已结束，无法恢复。" : "本次学习和复习已完成。"}</p>}
      {(!run || terminalRun) && selectedPlan ? (
        <section className="execution-start">
          <div>
            <h3>选择学习计划</h3>
            <p>
              <strong>{selectedPlan.title === "算法共同主干入口规划预览" ? "算法基础" : selectedPlan.title}</strong>
              {" · "}保存于 {new Date(selectedPlan.saved_at).toLocaleString("zh-CN")}
            </p>
            {selectedPlan.source_review_pending ? <p>有参考资料需要确认。</p> : null}
            {plans.length > 1 ? (
              <SectionChoice className="lesson-fold" label="查看已保存的学习计划">
              <div className="plan-option-list">
                {plans.map((plan) => (
                  <label key={plan.id}>
                    <input
                      type="radio"
                      name="planning-option"
                      checked={selectedPlan.id === plan.id}
                      disabled={busy}
                      onChange={() => {
                        setSelectedPlanId(plan.id);
                        setConfirmHistorical(false);
                        setConfirmReuse(false);
                        setConfirmCodeExecution(false);
                      }}
                    />
                    <span>
                      <strong>{plan.title === "算法共同主干入口规划预览" ? "算法基础" : plan.title}</strong>
                      <small>
                        保存于 {new Date(plan.saved_at).toLocaleString("zh-CN")}
                      </small>
                      {plan.is_historical ? (
                        <em>旧计划</em>
                      ) : null}
                      {plan.source_review_pending ? <em>有参考资料需要确认</em> : null}
                    </span>
                  </label>
                ))}
              </div>
              </SectionChoice>
            ) : null}
          </div>
          {selectedPlan.is_historical ? (
            <>
              {selectedPlan.has_newer_diagnostic ? (
                <p>这份计划早于最近一次基础测评{latestDiagnosticAt ? `（${new Date(latestDiagnosticAt).toLocaleString("zh-CN")}）` : "（日期暂不可用）"}。</p>
              ) : null}
              {selectedPlan.has_newer_plan && latestSavedPlan ? (
                <p>这份计划早于最新保存的计划「{latestSavedPlan.title}」（保存于 {new Date(latestSavedPlan.saved_at).toLocaleString("zh-CN")}）。</p>
              ) : null}
              <label className="confirmation-row">
              <input
                type="checkbox"
                checked={confirmHistorical}
                disabled={busy}
                onChange={(event) => setConfirmHistorical(event.target.checked)}
              />
              我知道这是旧计划，仍要按它学习。
              </label>
            </>
          ) : null}
          <label className="confirmation-row">
            <input
              type="checkbox"
              checked={confirmCodeExecution}
              disabled={busy}
              onChange={(event) =>
                setConfirmCodeExecution(event.target.checked)
              }
            />
            我同意在隔离环境中运行练习代码。如果使用远程运行服务，代码会发送到该服务。运行时断网，不读取我的其他文件。
          </label>
          <SectionChoice className="lesson-fold" label="查看代码运行条件">
            <p>{runnerReadFailed ? "暂时无法读取代码运行条件。"
              : !runnerAvailability ? "正在读取代码运行条件…"
              : runnerAvailability.available ? "隔离运行环境可用。"
              : `暂时无法运行代码。${runnerReasonLabels[runnerAvailability.reason_code ?? ""] ?? "请在设置中检查运行环境。"}`}</p>
          </SectionChoice>
          {reusable ? (
            <label className="confirmation-row">
              <input
                type="checkbox"
                checked={confirmReuse}
                disabled={busy}
                onChange={(event) => setConfirmReuse(event.target.checked)}
              />
              我确认按原计划新建一条学习记录，保留之前的学习记录。
            </label>
          ) : null}
          <button
            className="primary-button"
            type="button"
            disabled={
              busy ||
              !confirmCodeExecution ||
              (selectedPlan.is_historical && !confirmHistorical) ||
              Boolean(reusable && !confirmReuse)
            }
            onClick={createOrReuseRun}
          >
            {reusable ? "重新开始学习" : "开始学习"}
          </button>
          {confirmCodeExecution && <button type="button" className="text-button" disabled={busy} onClick={() => setConfirmCodeExecution(false)}>取消运行授权选择</button>}
        </section>
      ) : null}

      {run ? (
        <>
          {run.status === "retention_pending" && !availableActivities.length && <p>本轮任务已完成。下次复习时间可在“复习安排”中查看。</p>}
          {run.status === "paused" ? (
            <section className="run-state-control">
              <div>

                <h3>学习已暂停</h3>
                <p>
                  暂停于{" "}
                  {run.paused_at
                    ? new Date(run.paused_at).toLocaleString("zh-CN")
                    : "未知时间"}
                  。恢复后会重新计算到期任务，逾期不算失败。
                </p>
              </div>
              <button
                className="primary-button"
                type="button"
                disabled={busy}
                onClick={resumeRun}
              >
                继续学习
              </button>
            </section>
          ) : null}
          {availableActivities.length > 0 &&
          !["completed", "ended"].includes(run.status) ? (
            <section className="activity-workspace">
              {availableActivities.length > 1 && (
                <label className="lesson-picker">切换任务
                  <select disabled={busy} value={selectedActivity?.id}
                    onChange={(event) => { setReviewNotice(""); setSelectedActivityId(event.target.value); }}>
                    {availableActivities.map(activity => (
                      <option key={activity.id} value={activity.id}>{lessonTitle(activity)} · {activity.estimated_minutes} 分钟</option>
                    ))}
                  </select>
                </label>
              )}
              {selectedActivity ? (
                <article className="activity-card" data-activity-id={selectedActivity.id}>
                  <span className="eyebrow">{selectedActivity.type === "study" ? "讲解" : selectedActivity.type === "review" ? "复习" : "练习"} · 预计 {selectedActivity.estimated_minutes} 分钟</span>
                  <h3 ref={activityHeading} tabIndex={-1}>{lessonTitle(selectedActivity)}</h3>
                  {selectedActivity.template_activity_id.startsWith("review-correction:") ? (
                    <p role="status">复习未通过，请先订正。{reviewSchedule(run).next &&
                      "下次复习（本地时间）" + reviewTime(reviewSchedule(run).next)}</p>
                  ) : reviewNotice && <p role="status">{reviewNotice}</p>}
                  <Lesson key={selectedActivity.id} activity={selectedActivity} />
                  {selectedActivity.status === "correction_required" && (
                    <p className="practice-hint" role="status">
                      {practiceHints[selectedActivity.template_activity_id.split(":")[0]] ?? "这次练习还需要修改，请对照题目要求再试一次。"}
                    </p>
                  )}
                  {selectedActivity.type === "code_text" ||
                  selectedActivity.type === "project_evidence" ? (
                    <div className="code-warning">
                      {selectedActivity.runner_task_id
                        ? "保存后，点击“运行代码”才会在断网环境中测试。"
                        : "代码只保存为文字，不会运行或发送给外部 AI。"}
                    </div>
                  ) : null}
                  <div className="submission-fields" id="lesson-practice" tabIndex={-1} key={draftKey}>
                    {selectedActivity.submission_fields.filter(field => selectedActivity.type !== "study" || field.kind !== "confirmation").map((field) =>
                      field.kind === "choice" ? (
                        <label key={field.id}>
                          {field.label}
                          <select
                            value={submission[field.id] ?? ""}
                            disabled={busy}
                            onChange={(event) => updateField(field.id, event.target.value)}
                          >
                            <option value="">请选择</option>
                            {(field.options ?? []).map((option) => (
                              <option key={option} value={option}>
                                {choices[option] ?? option}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : field.kind === "confirmation" ? (
                        <label className="confirmation-row" key={field.id}>
                          <input
                            type="checkbox"
                            checked={submission[field.id] === "true"}
                            disabled={busy}
                            onChange={(event) => updateField(field.id, event.target.checked ? "true" : "")}
                          />
                          {field.label}
                        </label>
                      ) : (
                        <label key={field.id}>
                          {field.label}
                          <small>{field.min_length} 至 {field.max_length} 个字符</small>
                          <DraftTextarea
                            key={draftKey}
                            className={field.kind === "code" ? "code-input" : ""}
                            caret={draft?.carets[field.id]}
                            value={submission[field.id] ?? ""}
                            minLength={field.min_length}
                            maxLength={field.max_length}
                            disabled={busy}
                            spellCheck={field.kind !== "code"}
                            onChange={(event) => updateField(field.id, event.currentTarget.value, cursorOf(event.currentTarget))}
                            onSelect={(event) => keepCaret(field.id, event.currentTarget)}
                            onBlur={(event) => keepCaret(field.id, event.currentTarget)}
                          />
                        </label>
                      ),
                    )}
                  </div>
                  <div className="answer-actions">
                    <button
                      className={savedCodeCanRun ? "text-button" : "primary-button"}
                      type="button"
                      disabled={busy || Boolean(savedCode && latestAttempt && !draft)}
                      onClick={() => submitActivity(false)}
                    >
                      {hasCode ? "保存代码" : selectedActivity.status === "correction_required"
                        ? "提交修改"
                        : selectedActivity.type === "study" ? "我已学完，继续" : "提交并继续"}
                    </button>
                    {hasCode && selectedActivity.runner_task_id && latestAttempt ? (
                      <button className={savedCodeCanRun ? "primary-button" : "text-button"} type="button"
                        disabled={busy || !savedCodeCanRun} onClick={runLatestAttempt}>运行代码</button>
                    ) : null}
                    {selectedActivity.completion_rule ===
                    "deterministic_pass" ? (
                      <button
                        className="text-button"
                        type="button"
                        disabled={busy}
                        onClick={() => submitActivity(true)}
                      >
                        不确定
                      </button>
                    ) : null}
                  </div>
                  {savedCode && latestAttempt && latestAttempt.id === savedAttemptId && !draft ? <SaveToast key={latestAttempt.id}>代码已保存。</SaveToast> : null}
                  {hasCode && draft && latestAttempt ? <p role="status">代码已修改，请先保存新版本。</p> : null}
                  {hasCode && runBlockedReason ? <p role="status">{runBlockedReason}</p> : null}
                  {hasCode && !draft && latestAttempt && runnerFailure?.attemptId === latestAttempt.id ? (
                    <StatusMessage tone="error" title="未能运行代码">{runnerFailure.message}</StatusMessage>
                  ) : null}
                  {selectedActivity.runner_task_id && latestAttempt && latestAttempt.runner_invocations.length > 0 ? (
                    <section className="runner-result" aria-live="polite">
                      {draft ? <p>以下是已保存版本的运行结果。</p> : null}
                      {latestAttempt.runner_invocations.map((invocation) => (
                        <article key={invocation.id}>
                          <strong>{runnerFeedback(invocation)}</strong>
                        </article>
                      ))}
                    </section>
                  ) : null}
                  {stageCheckpoints.length > 0 &&
                  latestAttempt &&
                  selectedActivity.capability_ids.length > 0 ? (
                    <SectionChoice className="lesson-fold" label="记录他人的反馈"><section className="independent-review-form">
                      <span className="eyebrow">外部真人评审</span>
                      <h4>对这次练习的评价</h4>
                      <p>
                        只记录你和评价人的关系、评价内容的范围、评分标准、结论和日期。不保存身份证明或附件。
                      </p>
                      <div className="review-form-grid">
                        <label>
                          评价人和你的关系
                          <input
                            type="text"
                            maxLength={200}
                            value={reviewerRelationship}
                            disabled={busy}
                            onChange={(event) =>
                              setReviewerRelationship(event.target.value)
                            }
                          />
                        </label>
                        <label>
                          评价哪项能力
                          <select
                            value={reviewDimension}
                            disabled={busy}
                            onChange={(event) =>
                              setReviewDimension(
                                event.target.value as typeof reviewDimension,
                              )
                            }
                          >
                            <option value="understanding">理解</option>
                            <option value="operation">操作</option>
                            <option value="transfer">迁移</option>
                            <option value="artifact">作品</option>
                            <option value="retention">保持</option>
                            <option value="correction">纠错</option>
                          </select>
                        </label>
                        <label>
                          结论
                          <select
                            value={reviewConclusion}
                            disabled={busy}
                            onChange={(event) =>
                              setReviewConclusion(
                                event.target.value as typeof reviewConclusion,
                              )
                            }
                          >
                            <option value="meets">达到要求</option>
                            <option value="needs_work">需要改进</option>
                            <option value="uncertain">不确定</option>
                          </select>
                        </label>
                        <label>
                          评审时间
                          <input
                            type="datetime-local"
                            value={reviewedAt}
                            max={localDateTimeValue()}
                            disabled={busy}
                            onChange={(event) => setReviewedAt(event.target.value)}
                          />
                        </label>
                      </div>
                      <button
                        className="text-button"
                        type="button"
                        disabled={
                          busy ||
                          reviewerRelationship.trim().length === 0 ||
                          reviewedAt.length === 0
                        }
                        onClick={recordIndependentReview}
                      >
                        保存评价
                      </button>
                      {independentReviews
                        .filter((item) => item.activity_id === selectedActivity.id)
                        .map((item) => (
                          <p className="recorded-review" key={item.id}>
                            已记录：{dimensionName(item.dimension)} · {{ meets: "达到要求", needs_work: "需要改进", uncertain: "不确定" }[item.conclusion]} · 有效至{" "}
                            {new Date(item.expires_at).toLocaleDateString("zh-CN")}；
                            附件未保存。
                          </p>
                        ))}
                    </section></SectionChoice>
                  ) : null}
                </article>
              ) : null}
            </section>
          ) : null}

        </>
      ) : null}
        </SectionChoice>
        {run && <>

          {!(["paused", "completed", "ended"].includes(run.status)) ? (
            <SectionChoice className="lesson-fold schedule-fold" key={run.id} label="调整今天的学习时间">
            <section className="today-control">
              <label>
                今日可用时间
                <span>
                  <input
                    type="number"
                    min={15}
                    max={480}
                    value={availableMinutes}
                    disabled={busy}
                    onChange={(event) =>
                      setAvailableMinutes(Number(event.target.value))
                    }
                  />
                  分钟
                </span>
              </label>
              {availableMinutes > 120 ? (
                <div className="overtime-confirmation">
                  <label className="confirmation-row">
                    <input
                      type="checkbox"
                      checked={allowOvertime}
                      disabled={busy}
                      onChange={(event) => setAllowOvertime(event.target.checked)}
                    />
                    我今天打算学习超过 2 小时。
                  </label>
                  <label>
                    增加时间的原因
                    <input
                      type="text"
                      maxLength={500}
                      value={overtimeReason}
                      disabled={busy || !allowOvertime}
                      onChange={(event) => setOvertimeReason(event.target.value)}
                    />
                  </label>
                </div>
              ) : null}
              <button
                className="primary-button"
                type="button"
                disabled={
                  busy ||
                  (availableMinutes > 120 &&
                    (!allowOvertime || overtimeReason.trim().length === 0))
                }
                onClick={generateToday}
              >
                生成今日任务
              </button>
              {today ? (
                <p>
                  已安排 {today.tasks.length} 项，预计{" "}
                  {today.estimated_minutes} 分钟
                  {today.overtime ? "，已记录本日超时确认。" : "。"}
                </p>
              ) : null}
            </section></SectionChoice>
          ) : null}

          {today?.deferred_tasks.length ? (
            <SectionChoice className="lesson-fold" label="推迟的任务"><section className="deferred-task-list">

              <h3>推迟的任务</h3>
              <p>今天时间有限，剩下的任务以后再做。</p>
              <ul>
                {today.deferred_tasks.map((task) => (
                  <li key={task.activity_id}>
                    <strong>{task.title}</strong>
                    <span>
                      {dailyPriorityLabels[task.daily_priority] ??
                        task.daily_priority}{" "}
                      · {task.estimated_minutes} 分钟
                    </span>
                  </li>
                ))}
              </ul>
            </section></SectionChoice>
          ) : null}
          <SectionChoice className="lesson-fold" label="学习进度与自评">
          {!["paused", "completed", "ended"].includes(run.status) ? (
            <section className="self-review-list">

              <h3>待自评的练习</h3>
              <p className="no-review">暂无待自评的练习。</p>
              {run.activities
                .filter((activity) => {
                  const rubric = selfReviewRubric(activity);
                  const latest =
                    activity.attempts[activity.attempts.length - 1];
                  return (
                    rubric &&
                    latest &&
                    !latest.evaluations.some(
                      (evaluation) => evaluation.method === "self_review",
                    )
                  );
                })
                .map((activity) => (
                  <article key={activity.id}>
                    <div>
                      <strong>{lessonTitle(activity)}</strong>
                      <p>
                        按练习要求给自己打分。自评仅供参考。
                      </p>
                    </div>
                    <div className="answer-actions">
                      <button
                        type="button"
                        className="text-button"
                        disabled={busy}
                        onClick={() => reviewAttempt(activity, "meets")}
                      >
                        我达到了要求
                      </button>
                      <button
                        type="button"
                        className="text-button"
                        disabled={busy}
                        onClick={() => reviewAttempt(activity, "uncertain")}
                      >
                        不确定
                      </button>
                      <button
                        type="button"
                        className="text-button"
                        disabled={busy}
                        onClick={() => reviewAttempt(activity, "not_yet")}
                      >
                        需要修订
                      </button>
                    </div>
                  </article>
                ))}
            </section>
          ) : null}

          {stageCheckpoints.length > 0 ? (
            <section className="stage-checkpoints">

              <h3>基础课程进度</h3>
              <p>完成所有任务后，还需要通过复习来检验学习效果。</p>
              <div className="stage-checkpoint-grid">
                {stageCheckpoints.map((checkpoint) => (
                  <article key={checkpoint.domain_id}>
                    <span>{checkpointStatusLabels[checkpoint.status]}</span>
                    <strong>{checkpoint.title}</strong>
                    <small>
                      {checkpoint.completed_units}/{checkpoint.total_units} 个学习单元
                    </small>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {branchGates ? (
            <section className="branch-gates">
              <span className="eyebrow">进阶方向</span>
              <h3>进阶方向解锁条件</h3>
              <p>
                达到下列要求后，你可以自己选择进阶方向。仅完成课程、自评或获得 AI 评价还不够。
              </p>
              <div className="branch-gate-grid">
                {branchGates.gates.map((gate) => (
                  <article key={gate.id}>
                    <header>
                      <strong>{gate.title}</strong>
                      <span>{gate.status === "eligible" ? "已满足条件，可以选择" : "暂未满足条件"}</span>
                    </header>
                    <dl>
                      <div>
                        <dt>已满足</dt>
                        <dd>{gate.satisfied_capability_ids.length}</dd>
                      </div>
                      <div>
                        <dt>过期</dt>
                        <dd>{gate.expired_capability_ids.length}</dd>
                      </div>
                      <div>
                        <dt>日期晚于今天</dt>
                        <dd>{gate.future_invalid_capability_ids.length}</dd>
                      </div>
                      <div>
                        <dt>还需通过的复习</dt>
                        <dd>{gate.retained_shortfall}</dd>
                      </div>
                    </dl>
                    <SectionGroup>
                    {gate.missing_requirements.length > 0 ? (
                      <SectionChoice label={<>还需要完成（{gate.missing_requirements.length}）</>}>
                        <ul>
                          {gate.missing_requirements.map((item, index) => (
                            <li key={`${gate.id}:missing:${index}`}>
                              {requirementLabel(item)}
                            </li>
                          ))}
                        </ul>
                      </SectionChoice>
                    ) : null}
                    {gate.missing_independent_reviews.length > 0 ? (
                      <SectionChoice label={<>还需要他人评价（{gate.missing_independent_reviews.length}）</>}>
                        <ul>
                          {gate.missing_independent_reviews.map((item, index) => (
                            <li key={`${gate.id}:review:${index}`}>
                              {requirementLabel(item)}
                            </li>
                          ))}
                        </ul>
                      </SectionChoice>
                    ) : null}
                    </SectionGroup>
                    {gate.blocking_review_flags.length > 0 ? (
                      <p>待复核：{gate.blocking_review_flags.map(flag => REVIEW_FLAG_COPY[flag as keyof typeof REVIEW_FLAG_COPY] ?? "有练习需要确认").join("、")}</p>
                    ) : null}
                    <small>{gate.meaning}</small>
                  </article>
                ))}
              </div>
              {branchGates.limitations.map((item) => (
                <p className="muted" key={item}>
                  {item}
                </p>
              ))}
            </section>
          ) : null}

          </SectionChoice>
          {["active", "retention_pending"].includes(run.status) ? (
            <SectionChoice className="lesson-fold" label="暂停学习"><section className="pause-control">
              <label>
                暂停原因
                <input
                  type="text"
                  minLength={1}
                  maxLength={500}
                  value={pauseReason}
                  disabled={busy}
                  onChange={(event) => setPauseReason(event.target.value)}
                />
              </label>
              <button
                className="text-button"
                type="button"
                disabled={busy || pauseReason.trim().length === 0}
                onClick={pauseRun}
              >
                确认暂停
              </button>
              <span>暂停后可随时继续，学习记录会保留。</span>
            </section></SectionChoice>
          ) : null}

          {run.reviews.length > 0 ? (
            <SectionChoice className="lesson-fold" label="查看复习安排"><section className="review-timeline">

              <ol>
                {run.reviews.map((review) => (
                  <li key={review.id}>
                    <strong>
                      第 {review.checkpoint_index} 轮复习 · 第{" "}
                      {review.attempt_number} 次
                    </strong>
                    <span>
                      {new Date(review.due_at).toLocaleString("zh-CN")} ·{" "}
                      {{ scheduled: "未到时间", available: "可以复习", passed: "已通过", failed: "需要再练习" }[review.status]}
                      {review.overdue ? " · 已过计划时间" : ""}
                    </span>
                  </li>
                ))}
              </ol>
            </section></SectionChoice>
          ) : null}

          {!["completed", "ended"].includes(run.status) ? (
            <SectionChoice className="lesson-fold" label="结束学习"><p>结束后无法恢复本次学习。如果只是想休息，请选择暂停。</p><button
              className="end-link"
              type="button"
              disabled={busy}
              onClick={finishRun}
            >
              结束本次学习
            </button></SectionChoice>
          ) : null}
        </>}
        {planSections}
      </SectionGroup>
    </section>
  );
}
