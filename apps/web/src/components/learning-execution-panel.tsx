"use client";

import { currentTask, rememberToday } from "@/lib/study-demo";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { StatusMessage } from "@/components/status-message";
import type {
  BranchGateEvaluationResponse,
  LearningIndependentReviewResponse,
  LearningActivityResponse,
  LearningRunResponse,
  PlanningOptionResponse,
  RunnerAvailabilityResponse,
  RunnerInvocationResponse,
  StageCheckpointResponse,
  TodayLearningResponse,
} from "@/generated/api-schema";
import {
  correctLearningActivityAttempt,
  createLearningIndependentReview,
  createLearningRun,
  endLearningRun,
  executeRunnerAttempt,
  generateTodayLearning,
  getLearningBranchGates,
  getLearningPlanOptions,
  getLearningStageCheckpoints,
  getLatestLearningRun,
  getRunnerAvailability,
  messageForError,
  pauseLearningRun,
  resumeLearningRun,
  selfReviewActivityAttempt,
  submitLearningActivityAttempt,
} from "@/lib/api";

import { DIMENSION_COPY, EVIDENCE_LEVEL_COPY, REVIEW_FLAG_COPY } from "@/lib/evidence";
import { Lesson, lessonTitle } from "./lesson";

const choices: Record<string, string> = {
  "check-empty-first": "先检查数组是否为空",
  "always-read-first": "直接读取第一个数",
  "ignore-input": "忽略输入",
  "n-nlogn-n2": "n → n log n → n²",
  "nlogn-n-n2": "n log n → n → n²",
  "n2-nlogn-n": "n² → n log n → n",
  "dynamic-array": "动态数组",
  "singly-linked-list": "单链表",
  "either-identical": "两者没有区别",
  "linked-list-needs-traversal": "链表通常需要沿着连接逐个查找",
  "linked-list-random-access": "链表可以直接按下标定位",
  "all-operations-identical": "数组和链表的所有操作都一样快",
};

type LearningExecutionPanelProps = {
  skillId: string;
  skillVersion: string;
};

const runnerReasonLabels: Record<string, string> = {
  docker_unavailable: "尚未安装 Docker Desktop",
  docker_daemon_unavailable: "Docker Desktop 服务未就绪",
  runner_disk_budget_unavailable: "D 盘剩余空间低于安全门槛",
  runner_disk_budget_exceeded: "数据已超过 6 GB 上限",
};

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

function runnerTests(
  invocation: RunnerInvocationResponse,
): Array<Record<string, unknown>> {
  const tests = invocation.result?.tests;
  if (!Array.isArray(tests)) {
    return [];
  }
  return tests.filter(
    (item): item is Record<string, unknown> =>
      typeof item === "object" && item !== null,
  );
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
  skillId,
  skillVersion,
}: LearningExecutionPanelProps) {
  const [plans, setPlans] = useState<Array<PlanningOptionResponse>>([]);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [confirmHistorical, setConfirmHistorical] = useState(false);
  const [confirmReuse, setConfirmReuse] = useState(false);
  const [confirmCodeExecution, setConfirmCodeExecution] = useState(false);
  const [run, setRun] = useState<LearningRunResponse | null>(null);
  const [today, setToday] = useState<TodayLearningResponse | null>(null);
  const [runnerAvailability, setRunnerAvailability] =
    useState<RunnerAvailabilityResponse | null>(null);
  const [availableMinutes, setAvailableMinutes] = useState(120);
  const [allowOvertime, setAllowOvertime] = useState(false);
  const [overtimeReason, setOvertimeReason] = useState("");
  const [pauseReason, setPauseReason] = useState("");
  const [stageCheckpoints, setStageCheckpoints] = useState<
    Array<StageCheckpointResponse>
  >([]);
  const [executionMetadataRunId, setExecutionMetadataRunId] = useState("");
  const [branchGates, setBranchGates] =
    useState<BranchGateEvaluationResponse | null>(null);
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
  const [selectedActivityId, setSelectedActivityId] = useState("");
  const [submission, setSubmission] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getLearningPlanOptions(skillId, skillVersion),
      getLatestLearningRun(skillId, skillVersion),
      getRunnerAvailability(),
    ])
      .then(([nextPlans, nextRun, nextRunnerAvailability]) => {
        if (!active) {
          return;
        }
        setPlans(nextPlans);
        setSelectedPlanId(
          nextRun &&
            ["active", "paused", "retention_pending"].includes(nextRun.status)
            ? nextRun.planning_proposal_id
            : nextPlans[0]?.id ?? "",
        );
        setRun(nextRun);
        setRunnerAvailability(nextRunnerAvailability);
        return undefined;
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(messageForError(reason));
        }
      })
      .finally(() => {
        if (active) {
          setBusy(false);
        }
      });
    return () => {
      active = false;
    };
  }, [skillId, skillVersion]);

  useEffect(() => {
    let active = true;
    if (!run) {
      return () => {
        active = false;
      };
    }
    getLearningStageCheckpoints(run.id)
      .then(async (checkpoints) => {
        const gates =
          checkpoints.length > 0 ? await getLearningBranchGates(run.id) : null;
        if (!active) {
          return;
        }
        setExecutionMetadataRunId(run.id);
        setStageCheckpoints(checkpoints);
        setBranchGates(gates);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(messageForError(reason));
        }
      });
    return () => {
      active = false;
    };
  }, [run]);

  const selectedPlan = plans.find((item) => item.id === selectedPlanId) ?? null;
  const availableActivities = useMemo(
    () =>
      run?.status === "paused"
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

  async function execute(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (reason: unknown) {
      setError(messageForError(reason));
    } finally {
      setBusy(false);
    }
  }

  function createOrReuseRun() {
    if (!selectedPlan) {
      return;
    }
    const reusable =
      run &&
      ["completed", "ended"].includes(run.status) &&
      run.planning_proposal_id === selectedPlan.id
        ? run
        : null;
    void execute(async () => {
      const created = await createLearningRun({
        planning_proposal_id: selectedPlan.id,
        preview: true,
        code_execution: confirmCodeExecution,
        external_ai: false,
        confirm_historical_plan: !selectedPlan.is_historical || confirmHistorical,
        reuse_from_run_id: reusable?.id ?? null,
        confirm_reuse: reusable ? confirmReuse : false,
      });
      setRun(created);
      setToday(null);
      setConfirmReuse(false);
    });
  }

  function runLatestAttempt() {
    if (!run || !latestAttempt) {
      return;
    }
    void execute(async () => {
      const result = await executeRunnerAttempt(latestAttempt.id);
      setRun(result.run);
      setToday(null);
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
      setSubmission({});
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
      setBranchGates(await getLearningBranchGates(run.id));
    });
  }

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
      setRun(result.run);
      setToday(null);
      setSubmission({});
      requestAnimationFrame(() => {
        document.querySelector<HTMLElement>(".activity-card h3")?.focus();
      });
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
      setSubmission({});
    });
  }

  function finishRun() {
    if (!run) {
      return;
    }
    void execute(async () => {
      setRun(await endLearningRun(run.id));
      setToday(null);
    });
  }

  if (!run && !plans.length && !error) return null;

  return (
    <section className="execution-panel" aria-live="polite">
      {run && <header className="execution-header">
        <h2>{run.status === "retention_pending" ? "定期复习" : "学习任务"}</h2>
        <Link href="/evidence">查看学习记录</Link>
      </header>}

      {error ? (
        <StatusMessage tone="error" title="暂时无法继续学习">
          {error}
        </StatusMessage>
      ) : null}

      {!run || ["completed", "ended"].includes(run.status) ? (
        <section className="execution-start">
          <div>

            <h3>选择学习计划</h3>
            {plans.length === 0 ? (
              <p className="muted">保存一份计划后，就可以开始学习。</p>
            ) : (
              <div className="plan-option-list">
                {plans.map((plan) => (
                  <label key={plan.id}>
                    <input
                      type="radio"
                      name="planning-option"
                      checked={selectedPlanId === plan.id}
                      disabled={busy}
                      onChange={() => {
                        setSelectedPlanId(plan.id);
                        setConfirmHistorical(false);
                        setConfirmReuse(false);
                      }}
                    />
                    <span>
                      <strong>{plan.title === "算法共同主干入口规划预览" ? "算法基础" : plan.title}</strong>
                      <small>
                        保存于 {new Date(plan.saved_at).toLocaleString("zh-CN")}
                      </small>
                      {plan.is_historical ? (
                        <em>早于最新诊断或规划</em>
                      ) : null}
                      {plan.source_review_pending ? <em>有参考资料需要确认</em> : null}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
          {selectedPlan?.is_historical ? (
            <label className="confirmation-row">
              <input
                type="checkbox"
                checked={confirmHistorical}
                disabled={busy}
                onChange={(event) => setConfirmHistorical(event.target.checked)}
              />
              我知道这是旧计划，仍要按它学习。
            </label>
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
            我同意在本机的隔离环境中运行练习代码。运行时断网，不上传文件，也不读取我的其他文件。
          </label>
          {runnerAvailability && !runnerAvailability.available && (
            <p className="muted">暂时无法运行代码。{runnerReasonLabels[runnerAvailability.reason_code ?? ""] ?? "请检查本机运行环境。"}</p>
          )}
          {run &&
          ["completed", "ended"].includes(run.status) &&
          run.planning_proposal_id === selectedPlanId ? (
            <label className="confirmation-row">
              <input
                type="checkbox"
                checked={confirmReuse}
                disabled={busy}
                onChange={(event) => setConfirmReuse(event.target.checked)}
              />
              我确认按原计划重新学习，保留之前的学习记录。
            </label>
          ) : null}
          <button
            className="primary-button"
            type="button"
            disabled={
              busy ||
              !selectedPlan ||
              !confirmCodeExecution ||
              (selectedPlan.is_historical && !confirmHistorical) ||
              Boolean(
                run &&
                  ["completed", "ended"].includes(run.status) &&
                  run.planning_proposal_id === selectedPlanId &&
                  !confirmReuse,
              )
            }
            onClick={createOrReuseRun}
          >
            {run &&
            ["completed", "ended"].includes(run.status) &&
            run.planning_proposal_id === selectedPlanId
              ? "重新开始学习"
              : "开始学习计划"}
          </button>
        </section>
      ) : null}

      {run ? (
        <>
          {run.status === "ended" && <p>本次学习已结束，无法恢复。之前的记录仍可查看。</p>}
          {run.status === "completed" && <p>本次学习和复习已完成。</p>}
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
          ) : !["completed", "ended"].includes(run.status) ? (
            <details className="lesson-fold schedule-fold" key={run.id} open={!availableActivities.length && run.status === "active"}><summary>调整今天的学习时间</summary>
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
            </section></details>
          ) : null}

          {today?.deferred_tasks.length ? (
            <details className="lesson-fold"><summary>推迟的任务</summary><section className="deferred-task-list">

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
            </section></details>
          ) : null}

          {availableActivities.length > 0 &&
          !["completed", "ended"].includes(run.status) ? (
            <section className="activity-workspace">
              {availableActivities.length > 1 && (
                <label className="lesson-picker">切换任务
                  <select disabled={busy} value={selectedActivity?.id} onChange={(event) => {
                    setSelectedActivityId(event.target.value);
                    setSubmission({});
                  }}>
                    {availableActivities.map(activity => (
                      <option key={activity.id} value={activity.id}>{lessonTitle(activity)} · {activity.estimated_minutes} 分钟</option>
                    ))}
                  </select>
                </label>
              )}
              {selectedActivity ? (
                <article className="activity-card">
                  <span className="eyebrow">{selectedActivity.type === "study" ? "讲解" : selectedActivity.type === "review" ? "复习" : "练习"} · 预计 {selectedActivity.estimated_minutes} 分钟</span>
                  <h3 tabIndex={-1}>{lessonTitle(selectedActivity)}</h3>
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
                  <div className="submission-fields">
                    {selectedActivity.submission_fields.filter(field => selectedActivity.type !== "study" || field.kind !== "confirmation").map((field) =>
                      field.kind === "choice" ? (
                        <label key={field.id}>
                          {field.label}
                          <select
                            value={submission[field.id] ?? ""}
                            disabled={busy}
                            onChange={(event) =>
                              setSubmission({
                                ...submission,
                                [field.id]: event.target.value,
                              })
                            }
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
                            onChange={(event) =>
                              setSubmission({
                                ...submission,
                                [field.id]: event.target.checked ? "true" : "",
                              })
                            }
                          />
                          {field.label}
                        </label>
                      ) : (
                        <label key={field.id}>
                          {field.label}
                          <small>{field.min_length} 至 {field.max_length} 个字符</small>
                          <textarea
                            className={field.kind === "code" ? "code-input" : ""}
                            value={submission[field.id] ?? ""}
                            minLength={field.min_length}
                            maxLength={field.max_length}
                            disabled={busy}
                            onChange={(event) =>
                              setSubmission({
                                ...submission,
                                [field.id]: event.target.value,
                              })
                            }
                          />
                        </label>
                      ),
                    )}
                  </div>
                  <div className="answer-actions">
                    <button
                      className="primary-button"
                      type="button"
                      disabled={busy}
                      onClick={() => submitActivity(false)}
                    >
                      {selectedActivity.status === "correction_required"
                        ? "提交修改"
                        : selectedActivity.runner_task_id
                          ? "保存代码"
                          : selectedActivity.type === "study" ? "我已学完，继续" : "提交并继续"}
                    </button>
                    {selectedActivity.completion_rule ===
                    "deterministic_pass" ? (
                      <button
                        className="text-button"
                        type="button"
                        disabled={busy}
                        onClick={() => submitActivity(true)}
                      >
                        我不确定
                      </button>
                    ) : null}
                  </div>
                  {selectedActivity.runner_task_id && latestAttempt ? (
                    <section className="runner-result" aria-live="polite">
                      <div className="answer-actions">
                        <button
                          className="primary-button"
                          type="button"
                          disabled={busy || !runnerAvailability?.available}
                          onClick={runLatestAttempt}
                        >
                          运行代码
                        </button>
                        {!runnerAvailability?.available ? (
                          <span>
                            {runnerReasonLabels[
                              runnerAvailability?.reason_code ?? ""
                            ] ?? "暂时无法运行代码"}
                          </span>
                        ) : null}
                      </div>
                      {latestAttempt.runner_invocations.map((invocation) => (
                        <article key={invocation.id}>
                          <strong>
                            {resultLabels[invocation.status] ?? "等待结果"}
                          </strong>
                          {invocation.failure_code && (
                            <details><summary>查看错误详情</summary><code>{invocation.failure_code}</code></details>
                          )}
                          {runnerTests(invocation).map((test, index) => (
                            <div key={`${invocation.id}:${String(test.id ?? index)}`}>
                              <strong>
                                测试 {index + 1} · {resultLabels[String(test.status)] ?? "暂无结果"}
                              </strong>
                              <span>程序输出</span>
                              <pre>{String(test.stdout ?? "")}</pre>
                              <span>错误信息</span>
                              <pre>{String(test.stderr ?? "")}</pre>
                            </div>
                          ))}
                        </article>
                      ))}
                    </section>
                  ) : null}
                  {executionMetadataRunId === run.id &&
                  stageCheckpoints.length > 0 &&
                  latestAttempt &&
                  selectedActivity.capability_ids.length > 0 ? (
                    <details className="lesson-fold"><summary>记录他人的反馈</summary><section className="independent-review-form">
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
                    </section></details>
                  ) : null}
                </article>
              ) : null}
            </section>
          ) : null}

          <details className="lesson-fold"><summary>学习进度与自评</summary>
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

          {executionMetadataRunId === run.id && stageCheckpoints.length > 0 ? (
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

          {executionMetadataRunId === run.id && branchGates ? (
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
                    {gate.missing_requirements.length > 0 ? (
                      <details>
                        <summary>还需要完成（{gate.missing_requirements.length}）</summary>
                        <ul>
                          {gate.missing_requirements.map((item, index) => (
                            <li key={`${gate.id}:missing:${index}`}>
                              {requirementLabel(item)}
                            </li>
                          ))}
                        </ul>
                      </details>
                    ) : null}
                    {gate.missing_independent_reviews.length > 0 ? (
                      <details>
                        <summary>
                          还需要他人评价（{gate.missing_independent_reviews.length}）
                        </summary>
                        <ul>
                          {gate.missing_independent_reviews.map((item, index) => (
                            <li key={`${gate.id}:review:${index}`}>
                              {requirementLabel(item)}
                            </li>
                          ))}
                        </ul>
                      </details>
                    ) : null}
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

          </details>
          {["active", "retention_pending"].includes(run.status) ? (
            <details className="lesson-fold"><summary>暂停学习</summary><section className="pause-control">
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
            </section></details>
          ) : null}

          {run.reviews.length > 0 ? (
            <details className="lesson-fold"><summary>复习安排</summary><section className="review-timeline">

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
            </section></details>
          ) : null}

          {!["completed", "ended"].includes(run.status) ? (
            <details className="lesson-fold"><summary>结束学习</summary><p>结束后无法恢复本次学习。如果只是想休息，请选择暂停。</p><button
              className="end-link"
              type="button"
              disabled={busy}
              onClick={finishRun}
            >
              结束本次学习
            </button></details>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
