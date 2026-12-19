"use client";

import { PillBar } from "./pill-bar";
import { SectionChoice } from "./section-group";
import { labelFor, jobResult } from "@/lib/display-copy";

import { canRecordJob, matchesScope } from "@/lib/goals";
import Link from "next/link";

import { useContext, useEffect, useMemo, useState } from "react";

import { ReviewActionContext, useReviewScope } from "./review-progress";
import { SaveToast, StatusMessage } from "@/components/status-message";
import type {
  CapabilityScopeResponse,
  ExperimentResponse,
  ExperimentReviewRequest,
  LearningRunResponse,
  UserGoalResponse,
} from "@/generated/api-schema";
import {
  addExperimentReview,
  createExperiment,
  createExperimentFeedback,
  createExperimentIncome,
  decideExperimentFeedback,
  exportExperiment,
  getCurrentReadinessGoal,
  getExperiment,
  getMarketResearchOverview,
  getLearningRun,
  getReadinessScopes,
  listExperiments,
  messageForError,
  recordExperimentAction,
  recordExperimentOutcome,
  redactExperimentIncome,
  reevaluateExperimentGate,
  reviseExperimentIncome,
  transitionExperiment,
} from "@/lib/api";
import {
  currentStage, gapLink, planStatus, stages,
  availableExperimentActions,
  experimentGateCopy,
  experimentReasonCopy,
} from "@/lib/experiments";

const relations = { peer: "同伴", mentor: "导师", instructor: "授课老师", employer: "雇主", client: "客户", other: "其他" };
const historyLabels: Record<string, string> = {
  ...relations, application: "投递", interview: "面试", portfolio_share: "分享作品", networking: "交流",
  supported: "符合预期", not_supported: "不符合预期", inconclusive: "无法判断",
};

const TRANSITION_COPY: Record<string, string> = {
  approve: "确认计划",
  start: "开始",
  paused: "暂停",
  resume: "恢复",
  completed: "完成",
  ended: "结束",
  reject: "拒绝",
};

function localDateAfter(days: number): string {
  const value = new Date();
  value.setDate(value.getDate() + days);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const jobParts = ["job-plan", "job-review", "job-action", "job-result"];

export function ExperimentPanel() {
  const [part, setPart] = useState("job-plan");
  const [scopes, setScopes] = useState<Array<CapabilityScopeResponse>>([]);
  const [selectedRunId, setSelectedRunId] = useState("");
  const [goal, setGoal] = useState<UserGoalResponse | null>(null);
  const [marketRunId, setMarketRunId] = useState<string | null>(null);
  const [experiments, setExperiments] = useState<Array<ExperimentResponse>>([]);
  const [selectedId, setSelectedId] = useState("");
  const [experiment, setExperiment] = useState<ExperimentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [incomeVisible, setIncomeVisible] = useState(false);

  const [title, setTitle] = useState("初级 C++ 后端作品与求职假设验证");
  const [audience, setAudience] = useState(
    "中国大陆中文市场中的初级 C++ 后端与算法应用岗位",
  );
  const [hypothesis, setHypothesis] = useState(
    "我想看看现有练习和作品是否能说明我适合这个岗位。",
  );
  const [plannedAction, setPlannedAction] = useState(
    "先整理作品说明，确认准备充分后自行投递。",
  );
  const [successMetric, setSuccessMetric] = useState(
    "写好作品说明，记录投递后有没有收到回复。",
  );
  const [reviewOn, setReviewOn] = useState(() => localDateAfter(7));

  const [reviewDimension, setReviewDimension] = useState<"transfer" | "artifact">(
    "transfer",
  );
  const [relationship, setRelationship] = useState<ExperimentReviewRequest["reviewer_relationship"] | "">("");
  const [conclusion, setConclusion] = useState<ExperimentReviewRequest["conclusion"] | "">("");
  const [reviewDate, setReviewDate] = useState("");
  const [actionKind, setActionKind] = useState<"application" | "interview">("application");
  const [reading, setReading] = useState(true);
  const [actionDescription, setActionDescription] = useState("");
  const [actionResult, setActionResult] = useState<
    "pending" | "response" | "no_response" | "interview" | "rejected" | "offer"
  >("pending");
  const [outcomeText, setOutcomeText] = useState("");
  const [outcomeResult, setOutcomeResult] = useState<
    "supported" | "not_supported" | "inconclusive"
  >("inconclusive");
  const [grossIncomeYuan, setGrossIncomeYuan] = useState("");
  const [platformFeeYuan, setPlatformFeeYuan] = useState("0");
  const [directCostYuan, setDirectCostYuan] = useState("0");
  const [receivedIncomeYuan, setReceivedIncomeYuan] = useState("");
  const [incomeBasis, setIncomeBasis] = useState<"pre_tax" | "tax_inclusive">(
    "pre_tax",
  );
  const [incomeVerification, setIncomeVerification] = useState<
    "self_reported" | "platform_record" | "received"
  >("self_reported");
  const [feedbackReason, setFeedbackReason] = useState("");

  const selectedScope = useMemo(
    () => scopes.find((item) => item.learning_run_id === selectedRunId) ?? null,
    [scopes, selectedRunId],
  );
  const historical = !!experiment && experiment.goal_selection_id !== goal?.id;
  const closed = !!experiment && (historical || !!experiment.ended_at || ["ended", "completed", "rejected"].includes(experiment.status));
  const [recordBlocked, setRecordBlocked] = useState(false);
  const [reviewRun, setReviewRun] = useState<LearningRunResponse | null>(null);
  const openReview = useContext(ReviewActionContext);
  const scopedRun = reviewRun?.id === selectedRunId ? reviewRun : null;
  useReviewScope(scopedRun);
  useEffect(() => {
    if (!selectedScope) return;
    const controller = new AbortController();
    void getLearningRun(selectedScope.learning_run_id, controller.signal).then(item => {
      if (!controller.signal.aborted && item.id === selectedScope.learning_run_id &&
        item.skill_id === selectedScope.skill_id && item.skill_version === selectedScope.skill_version) {
        setReviewRun(item);
      }
    }).catch(() => { if (!controller.signal.aborted) setReviewRun(null); });
    return () => controller.abort();
  }, [selectedScope]);
  const eligible = !recordBlocked && !!(selectedScope && goal && experiment && canRecordJob(selectedScope, goal, experiment));
  const stage = currentStage(experiment, eligible, historical);
  const pagePart = experiment ? part : "job-plan";
  useEffect(() => {
    function syncPart() {
      const hash = window.location.hash.slice(1);
      setPart(["job-review", "job-action", "job-result"].includes(hash) ? hash : "job-plan");
    }
    syncPart();
    window.addEventListener("hashchange", syncPart);
    window.addEventListener("popstate", syncPart);
    return () => {
      window.removeEventListener("hashchange", syncPart);
      window.removeEventListener("popstate", syncPart);
    };
  }, []);
  const gateCopy = experiment ? experimentGateCopy(experiment.gate_level) : null;

  useEffect(() => {
    let cancelled = false;
    void getReadinessScopes()
      .then((items) => {
        if (cancelled) return;
        setScopes(items);
        const requested = new URLSearchParams(window.location.search).get("run");
        setSelectedRunId(items.find(item => item.learning_run_id === requested)?.learning_run_id ?? items[0]?.learning_run_id ?? "");
      })
      .catch((cause) => {
        if (!cancelled) setError(messageForError(cause));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedScope) return;
    let cancelled = false;
    void Promise.allSettled([
      listExperiments(),
      getCurrentReadinessGoal(selectedScope.skill_id, selectedScope.skill_version, selectedScope.capability_scope_id),
    ]).then(async ([history, current]) => {
      if (cancelled) return;
      const item = current.status === "fulfilled" && current.value && !current.value.superseded_at &&
        matchesScope(selectedScope, current.value) ? current.value : null;
      setGoal(item);
      if (history.status === "fulfilled") {
        const plans = history.value.filter(plan => plan.learning_run_id === selectedScope.learning_run_id &&
          matchesScope(selectedScope, plan));
        setExperiments(plans);
        const requested = new URLSearchParams(window.location.search).get("experiment");
        const first = plans.find(plan => plan.id === requested) ??
          plans.find(plan => plan.goal_selection_id === item?.id) ?? null;
        setExperiment(first);
        setSelectedId(first?.id ?? "");
      } else setError("历史记录读取失败，请刷新页面重试。");
      if (current.status === "rejected") setError("当前目标读取失败，已有记录仍可查看。");
      if (item?.goal_kind === "employment") {
        try {
          const research = await getMarketResearchOverview(item.id);
          if (!cancelled && research.latest_run?.goal_selection_id === item.id) setMarketRunId(research.latest_run.id);
        } catch {
          if (!cancelled) setError("市场资料读取失败，新计划暂时无法关联资料。");
        }
      }
      if (!cancelled) setReading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedScope]);

  async function run(
    operation: () => Promise<ExperimentResponse>,
    revealIncome = false,
  ) {
    setNotice("");
    setWorking(true);
    setError("");
    try {
      const result = await operation();
      setExperiment(result);
      setRecordBlocked(false);
      setSelectedId(result.id);
      setIncomeVisible(revealIncome);
      if (result.id !== selectedId) resetInputs();
      setExperiments((current) => [
        result,
        ...current.filter((item) => item.id !== result.id),
      ]);
      return true;
    } catch (cause) {
      setError(messageForError(cause));
      return false;
    } finally {
      setWorking(false);
    }
  }

  function clearAmounts() {
    setCheckAmounts(false);
    setGrossIncomeYuan("");
    setReceivedIncomeYuan("");
    setPlatformFeeYuan("0");
    setDirectCostYuan("0");
  }

  function resetInputs() {
    clearAmounts();
    setIncomeVisible(false);
    setReviewDate("");
    setRelationship("");
    setConclusion("");
    setActionDescription("");
    setRecordBlocked(false);
    setReviewDimension("transfer");
    setIncomeBasis("pre_tax");
    setIncomeVerification("self_reported");
    setActionKind("application");
    setActionResult("pending");
    setOutcomeText("");
    setOutcomeResult("inconclusive");
    setFeedbackReason("");
  }

  async function chooseExperiment(id: string) {
    resetInputs();
    setSelectedId(id);
    setExperiment(null);
    if (id && !await run(() => getExperiment(id))) setSelectedId("");
  }

  async function create() {
    if (!goal || !selectedScope) return;
    await run(() =>
      createExperiment({
        goal_selection_id: goal.id,
        learning_run_id: selectedScope.learning_run_id,
        market_research_run_id: marketRunId,
        plan: {
          schema_version: "1.0.0",
          path: "employment",
          title,
          target_audience: audience,
          hypothesis,
          planned_action: plannedAction,
          success_metric: successMetric,
          time_budget_minutes: 240,
          cost_cap_minor: 0,
          stop_conditions: ["证据或来源门禁失效", "达到已声明的时间预算"],
          non_offerings: ["不承诺超出已验证范围的能力", "不自动投递、联系、签约或交易"],
          compliance_todos: ["真实动作前人工检查隐私、平台规则与材料真实性"],
          review_on: reviewOn,
        },
      }),
    );
  }

  async function transition(action: string) {
    if (!experiment) return;
    const backendAction = {
      paused: "pause",
      completed: "complete",
      ended: "end",
    }[action] ?? action;
    await run(() =>
      transitionExperiment(experiment.id, {
        action: backendAction as
          | "approve"
          | "start"
          | "pause"
          | "resume"
          | "complete"
          | "end"
          | "reject",
        confirm: true,
      }),
    );
  }

  async function addReview() {
    if (!experiment || closed || !relationship || !conclusion || !reviewDate || reviewDate > localDateAfter(0)) return;
    const saved = await run(() =>
      addExperimentReview(experiment.id, {
        dimension: reviewDimension,
        reviewer_relationship: relationship,
        review_scope: experiment.capability_scope_id,
        rubric_id: `external-${reviewDimension}-v1`,
        rubric_version: "1.0.0",
        conclusion,
        reviewed_at: new Date(reviewDate + "T00:00:00").toISOString(),
      }),
    );
    if (saved) {
      setNotice("评价已保存。");
      setRelationship("");
      setConclusion("");
      setReviewDate("");
    }
  }

  async function recordAction() {
    if (!experiment || !eligible || !actionDescription.trim()) return;
    const saved = await run(() =>
      recordExperimentAction(experiment.id, {
        action_kind: actionKind,
        description: actionDescription.trim(),
        result: actionResult,
        occurred_at: new Date().toISOString(),
        confirm_completed_outside_product: true,
      }),
    );
    if (saved) {
      setNotice("求职记录已保存。");
      setActionDescription("");
      setActionResult("pending");
    } else setRecordBlocked(true);
  }

  async function recordOutcome() {
    if (!experiment || !outcomeText.trim()) return;
    const saved = await run(() =>
      recordExperimentOutcome(experiment.id, {
        hypothesis_result: outcomeResult,
        observable_result: outcomeText.trim(),
        learning_gap_dimension:
          null,
      }),
    );
    if (saved) {
      setNotice("回顾结果已保存。");
      setOutcomeText("");
    }
  }

  const [checkAmounts, setCheckAmounts] = useState(false);
  function invalidAmount(value: string) {
    return !value.trim() || !Number.isFinite(Number(value) * 100) || Number(value) < 0;
  }

  function amountField(label: string, id: string, value: string, update: (value: string) => void) {
    const invalid = checkAmounts && invalidAmount(value);
    return <div>
      <input aria-invalid={invalid} aria-describedby={invalid ? id + "-error" : undefined}
        aria-label={label + "（人民币元）"} inputMode="decimal" placeholder={label}
        value={value} onChange={event => update(event.target.value)} />
      {invalid && <small className="field-error" id={id + "-error"} role="alert">错误 · 请输入非负金额，没有请填 0。</small>}
    </div>;
  }

  function incomeValues() {
    const toMinor = (value: string) => Math.round(Number(value) * 100);
    const values = {
      gross: toMinor(grossIncomeYuan),
      fee: toMinor(platformFeeYuan),
      cost: toMinor(directCostYuan),
      received: toMinor(receivedIncomeYuan),
    };
    if ([grossIncomeYuan, receivedIncomeYuan, platformFeeYuan, directCostYuan].some(invalidAmount)) {
      setCheckAmounts(true);
      return null;
    }
    return {
      currency: "CNY",
      amount_basis: incomeBasis,
      gross_amount_minor: values.gross,
      platform_fee_minor: values.fee,
      direct_cost_minor: values.cost,
      received_amount_minor: values.received,
      verification_level: incomeVerification,
      note: null,
      occurred_on: localDateAfter(0),
    };
  }

  async function recordIncome() {
    if (!experiment) return;
    const values = incomeValues();
    if (!values) return;
    const saved = await run(() =>
      createExperimentIncome(experiment.id, {
        values,
        confirm_manual_record: true,
      }),
    );
    if (saved) {
      setNotice("收入记录已保存。");
      clearAmounts();
    }
  }

  async function reviseIncome(recordId: string) {
    if (!experiment) return;
    const values = incomeValues();
    if (!values) return;
    const saved = await run(() =>
      reviseExperimentIncome(experiment.id, recordId, {
        values,
        confirm_revision: true,
      }),
    );
    if (saved) {
      setNotice("收入修订已保存。");
      clearAmounts();
    }
  }

  async function toggleIncome() {
    if (!experiment) return;
    if (incomeVisible) {
      setIncomeVisible(false);
      clearAmounts();
      return;
    }
    await run(() => getExperiment(experiment.id, true), true);
  }

  async function redactIncome(recordId: string) {
    if (!experiment) return;
    if (!window.confirm("清除这笔收入？当前金额和历次修订中的所有金额都会被清除，包括平台费用和直接成本，无法恢复。仅保留不含金额的操作记录。")) return;
    const saved = await run(() =>
      redactExperimentIncome(experiment.id, recordId, {
        confirm_redaction: true,
      }),
    );
    if (saved) {
      setNotice("金额已清除。");
      clearAmounts();
    }
  }

  async function addFeedback() {
    if (!experiment || !feedbackReason.trim()) return;
    const outcome = experiment.outcomes.at(-1);
    const saved = await run(() =>
      createExperimentFeedback(experiment.id, {
        outcome_id: outcome?.id ?? null,
        suggestion_type: "project",
        reason: feedbackReason.trim(),
        evidence_refs: outcome ? [`outcome:${outcome.id}`] : [`experiment:${experiment.id}`],
        estimated_minutes: 90,
        plan_impact: "只新增待确认建议，不自动修改学习计划或技能包。",
      }),
    );
    if (saved) {
      setNotice("练习建议已保存。");
      setFeedbackReason("");
    }
  }

  async function decideFeedback(feedbackId: string, decision: "accepted" | "rejected") {
    if (!experiment) return;
    await run(() =>
      decideExperimentFeedback(experiment.id, feedbackId, {
        decision,
        note: null,
      }),
    );
  }

  async function download(format: "json" | "csv") {
    if (!experiment) return;
    setWorking(true);
    setError("");
    try {
      const blob = await exportExperiment(experiment.id, {
        export_format: format,
        confirm_sensitive_export: true,
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `cloud-study-experiment-${experiment.id}.${format}`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(messageForError(cause));
    } finally {
      setWorking(false);
    }
  }

  if (loading) {
    return (
      <p className="empty-state" role="status" aria-live="polite" aria-busy="true">
        正在加载求职记录…
      </p>
    );
  }
  if (scopes.length === 0 && error) return <StatusMessage tone="error">{error}</StatusMessage>;
  if (scopes.length === 0) {
    return (
      <section className="m7-empty-state">
        <h2>还没有学习记录</h2>
        <p>先在“我的学习”里开始学习，再回来查看求职准备情况。</p>
        <Link href="/learning" className="primary-button">进入学习</Link>
      </section>
    );
  }

  return (
    <section className="experiment-shell" aria-labelledby="experiment-title">
      <div className="page-pills">
        <PillBar label="求职步骤" selected={pagePart}
          items={jobParts.map((id, index) => ({
            id, title: stages[index], disabled: index > 0 && !experiment,
          }))}
          onSelect={id => {
            if (pagePart !== id) window.history.pushState(null, "", "#" + id);
            setPart(id);
          }} />
      </div>
      <div className="section-heading">
        <div>
          <p className="eyebrow">{reading ? "正在读取计划…" : historical ? "查看以往目标的记录" : "当前一步 · " + stages[stage]}</p>
          <h2 className="visually-hidden" id="experiment-title">{stages[jobParts.indexOf(pagePart)]}</h2>
        </div>
        <span className="boundary-badge">仅记录，不代投</span>
      </div>

      {notice && <SaveToast>{notice}</SaveToast>}
      {error ? (
        <StatusMessage tone="error">{error}</StatusMessage>
      ) : null}

      <div hidden={pagePart !== "job-plan"} className="job-setup">
      <div className="experiment-context" id="job-plan">
        <label>
          能力范围
          <select
            disabled={working}
            value={selectedRunId}
            onChange={(event) => {
              resetInputs();
              setReading(true);
              setError("");
              setSelectedRunId(event.target.value);
              setGoal(null);
              setMarketRunId(null);
              setExperiments([]);
              setExperiment(null);
              setSelectedId("");
            }}
          >
            {scopes.map((item) => (
              <option key={item.learning_run_id} value={item.learning_run_id}>
                {item.scope_statement} · {item.skill_version}
              </option>
            ))}
          </select>
        </label>
        <div>
          <strong>当前目标</strong>
          <p>{goal?.goal_kind === "employment" ? "就业准备" : "未选择就业目标"}</p>
        </div>
        <div>
          <strong>新计划可用的市场资料</strong>
          <p>{reading ? "正在核对…" : marketRunId ? "可关联同一目标的最新记录" : "缺少相关记录，暂时无法记录求职行动"}</p>
        </div>
      </div>

      {reading ? null : goal?.goal_kind !== "employment" ? (
        <div className="notice">
          制定求职计划前，请先<Link href="/goals">选择就业目标</Link>。
        </div>
      ) : (
        <SectionChoice className="experiment-create" open={!experiment} label="新建求职计划">
          <div className="experiment-form-grid">
            <label>
              标题
              <input value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label>
              目标受众
              <input
                value={audience}
                maxLength={500}
                onChange={(e) => setAudience(e.target.value)}
              />
            </label>
            <label>
              想验证什么
              <textarea
                value={hypothesis}
                maxLength={3000}
                onChange={(e) => setHypothesis(e.target.value)}
              />
            </label>
            <label>
              我打算做什么
              <textarea
                value={plannedAction}
                maxLength={3000}
                onChange={(e) => setPlannedAction(e.target.value)}
              />
            </label>
            <label>
              怎样算达到预期
              <textarea
                value={successMetric}
                maxLength={2000}
                onChange={(e) => setSuccessMetric(e.target.value)}
              />
            </label>
            <label>
              复盘日期
              <input type="date" value={reviewOn} onChange={(e) => setReviewOn(e.target.value)} />
            </label>
          </div>
          <button
            className={!experiment ? "primary-button" : undefined}
            disabled={
              working ||
              !title.trim() ||
              !audience.trim() ||
              !hypothesis.trim() ||
              !plannedAction.trim() ||
              !successMetric.trim()
            }
            onClick={() => void create()}
            type="button"
          >
            保存草稿并检查条件
          </button>
        </SectionChoice>
      )}

      </div>
      {experiments.length > 0 ? (
        <label className="experiment-picker">
          以往的求职计划
          <select disabled={working} value={selectedId} onChange={(e) => void chooseExperiment(e.target.value)}>
            <option value="">选择计划查看历史</option>
            {experiments.map((item) => (
              <option value={item.id} key={item.id}>
                {String(item.plan.title)} · {planStatus[item.status]} · {new Date(item.created_at).toLocaleDateString("zh-CN")}{item.goal_selection_id !== goal?.id ? "（以往目标）" : ""}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {experiment && gateCopy ? (
        <article key={experiment.id} className="experiment-record">
          <header>
            <div>
              <p className="eyebrow">
                {planStatus[experiment.status]}{historical ? " · 以往目标，仅供回顾" : ""}
              </p>
              <h3>{String(experiment.plan.title)}</h3>
              <p>想验证什么？{String(experiment.plan.hypothesis)}</p>
              <SectionChoice label="查看求职计划">
                <p>面向谁：{String(experiment.plan.target_audience ?? "待补")}</p>
                <p>打算做什么：{String(experiment.plan.planned_action ?? "待补")}</p>
                <p>预期：{String(experiment.plan.success_metric ?? "待补")}</p>
                <p>回顾日期：{String(experiment.plan.review_on ?? "待补")}</p>
              </SectionChoice>
            </div>
            {!closed && <div className={`gate-card gate-${experiment.gate_level}`}>
              <strong>{gateCopy.title}</strong>
              <p>{gateCopy.description}</p>
            </div>}
          </header>

          <div hidden={pagePart !== "job-plan"}>
          {!closed && <>
          <section className="experiment-reasons">
            <h4>{eligible ? "条件检查结果" : "下一步需要做什么"}</h4>
            {recordBlocked && <p>未能确认保存结果。请核对已有记录并重新检查条件，避免重复记录。</p>}
            {!recordBlocked && experiment.status !== "active" && ["local_ready", "action_ready"].includes(experiment.gate_level) && !eligible &&
              <p>{experiment.status === "paused" ? "先恢复计划。" : experiment.status === "approved" ? "先开始计划。" : "先确认计划，再开始。"}</p>}
            <ul>
              {experiment.gate_reason_codes.map(code => {
                const [href, label] = gapLink(code, experiment.goal_selection_id);
                return <li key={code}>{experimentReasonCopy(code)}{" "}
                  {!code.endsWith("_satisfied") && (
                    code.includes("retention") && scopedRun && openReview
                      ? <button type="button" className="text-button" onClick={() => openReview()}>查看复习安排</button>
                      : <Link href={href}>{label}</Link>
                  )}
                </li>;
              })}
            </ul>
            {experiment.gate_reason_codes.some(code => code.startsWith("market_")) &&
              <p>此计划关联的市场资料固定。需要换用新资料时，请检查并接受资料后新建计划，原计划仍可查看。</p>}
            <button
              disabled={working}
              onClick={() => void run(() => reevaluateExperimentGate(experiment.id))}
              type="button"
            >
              重新检查准备情况
            </button>
          </section>

          {["active", "paused"].includes(experiment.status) && !experiment.outcomes.length && <p>完成计划前，请先<a href="#job-result">保存一项结果</a>。</p>}
          <div className="decision-actions">
            {availableExperimentActions(experiment.status).map((action) => (
              <button
                disabled={
                  working ||
                  (action === "completed" && !experiment.outcomes.length) ||
                  (["approve", "start", "resume"].includes(action) &&
                    !["local_ready", "action_ready"].includes(experiment.gate_level))
                }
                className={stage === 0 && ["approve", "start", "resume"].includes(action) ? "primary-button" : "text-button"}
                key={action}
                onClick={() => {
                  if (["ended", "reject", "completed"].includes(action) &&
                    !window.confirm("确认" + TRANSITION_COPY[action] + "计划？操作后不能恢复计划，已有记录会保留。")) return;
                  void transition(action);
                }}
                type="button"
              >
                {TRANSITION_COPY[action] ?? "核对计划状态"}
              </button>
            ))}
          </div>

          </>}
          </div>

          <section hidden={pagePart !== "job-review"} id="job-review" className="experiment-subsection">
            {!closed && <>
              <p>请他人按下方标准评价，再记录实际结论。不收集姓名、身份证明或附件。自评和 AI 评价不计入。</p>
              <p>评价范围：{selectedScope?.scope_statement}（{experiment.capability_scope_id}）</p>
              <p>评价标准：{reviewDimension === "transfer" ? "迁移能力" : "作品证据"} · external-{reviewDimension}-v1 · 1.0.0</p>
              <div className="experiment-form-grid">
                <label>评价内容
                  <select value={reviewDimension} onChange={event => {
                    setReviewDimension(event.target.value as ExperimentReviewRequest["dimension"]);
                    setConclusion("");
                  }}>
                    <option value="transfer">迁移能力</option>
                    <option value="artifact">作品证据</option>
                  </select>
                </label>
                <label>与评价人的关系
                  <select value={relationship} onChange={e => setRelationship(e.target.value as typeof relationship)}>
                    <option value="">请选择关系</option>
                    {Object.entries(relations).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                  </select>
                </label>
                <label>评价日期
                  <input type="date" max={localDateAfter(0)} value={reviewDate} onChange={e => setReviewDate(e.target.value)} />
                </label>
                <label>评价结论
                  <select value={conclusion} onChange={e => setConclusion(e.target.value as typeof conclusion)}>
                    <option value="">请选择实际结论</option>
                    <option value="passed">通过</option>
                    <option value="needs_work">需要改进</option>
                  </select>
                </label>
              </div>
              <p>每项以最近一次评价为准，超过 90 天需重新评价。</p>
              <button className={stage === 1 ? "primary-button" : undefined} disabled={working || !relationship || !conclusion || !reviewDate || reviewDate > localDateAfter(0)}
                onClick={() => void addReview()} type="button">保存评价</button>
            </>}
            {!experiment.reviews.length && <p>暂无评价记录。</p>}
            <ul>{experiment.reviews.map(item => (
              <li key={item.id}>
                {new Date(item.reviewed_at).toLocaleDateString("zh-CN")} · {item.dimension === "artifact" ? "作品证据" : "迁移能力"} ·
                {historyLabels[item.reviewer_relationship] ?? "关系待补"} · {item.conclusion === "passed" ? "通过" : "需要改进"}
                <p>范围：{item.review_scope} · 标准：{item.rubric_id}（{item.rubric_version}）</p>
              </li>
            ))}</ul>
          </section>

          <section hidden={pagePart !== "job-action"} id="job-action" className="experiment-subsection">
            {!eligible && !closed && <p>暂时不能新增记录。<a href="#job-plan">查看缺项和补齐入口</a></p>}
            {eligible && <>
              <p>仅保存记录，不会代你投递。请在实际完成后填写，保存时会再次检查条件。</p>
              <label>已完成的事项
                <select value={actionKind} onChange={e => setActionKind(e.target.value as typeof actionKind)}>
                  <option value="application">投递</option>
                  <option value="interview">面试</option>
                </select>
              </label>
              <div className="inline-form">
                <input
                  aria-label="外部动作说明"
                  placeholder="我已在外部手动完成……"
                  value={actionDescription}
                  onChange={(event) => setActionDescription(event.target.value)}
                />
                <select
                  aria-label="动作结果"
                  value={actionResult}
                  onChange={(event) =>
                    setActionResult(event.target.value as typeof actionResult)
                  }
                >
                  <option value="pending">等待结果</option>
                  <option value="response">收到回应</option>
                  <option value="no_response">无回应</option>
                  <option value="interview">进入面试</option>
                  <option value="rejected">未通过</option>
                  <option value="offer">收到录用通知</option>
                </select>
                <button
                  className={stage === 2 ? "primary-button" : undefined}
                  disabled={working || !actionDescription.trim()}
                  onClick={() => void recordAction()}
                  type="button"
                >
                  {actionKind === "application" ? "记录已投递" : "记录已面试"}
                </button>
              </div>
            </>}
            {!experiment.actions.length && <p>暂无投递或面试记录。</p>}
            <ul>{experiment.actions.map(item => <li key={item.id}>
              {new Date(item.occurred_at).toLocaleDateString("zh-CN")} · {historyLabels[item.action_kind] ?? "其他"} · {jobResult(item.result)}
              <p>{item.description}</p>
            </li>)}</ul>
          </section>
          <div hidden={pagePart !== "job-result"}>
          <section className="experiment-subsection" id="job-result">

            {!historical && ["active", "paused", "completed"].includes(experiment.status) &&
              <div className="inline-form">
                <select
                  aria-label="验证结果"
                  value={outcomeResult}
                  onChange={(event) =>
                    setOutcomeResult(event.target.value as typeof outcomeResult)
                  }
                >
                  <option value="supported">支持</option>
                  <option value="not_supported">不支持</option>
                  <option value="inconclusive">无法判断</option>
                </select>
                <input
                  aria-label="可观察结果"
                  placeholder="只写实际观察到的结果"
                  value={outcomeText}
                  onChange={(event) => setOutcomeText(event.target.value)}
                />
                <button
                  className={stage === 3 ? "primary-button" : undefined}
                  disabled={working || !outcomeText.trim()}
                  onClick={() => void recordOutcome()}
                  type="button"
                >
                  保存结果
                </button>
              </div>}
              {!experiment.outcomes.length && <p>暂无结果记录。</p>}
              <ul>
                {experiment.outcomes.map((item) => (
                  <li key={item.id}>
                    {historyLabels[item.hypothesis_result] ?? "待核对"}：{item.observable_result}
                  </li>
                ))}
              </ul>
              <h4>练习建议</h4>
              <p>新建议按 90 分钟的项目练习保存。由你决定是否采用。采用只保存决定，不会自动修改学习计划。</p>
              {!historical && ["active", "paused", "completed"].includes(experiment.status) &&
              <div className="inline-form">
                <input
                  aria-label="练习建议"
                  placeholder="建议补充什么任务，以及为什么"
                  value={feedbackReason}
                  onChange={(event) => setFeedbackReason(event.target.value)}
                />
                <button
                  disabled={working || !feedbackReason.trim()}
                  onClick={() => void addFeedback()}
                  type="button"
                >
                  新建待确认建议
                </button>
              </div>}
              {experiment.feedback_suggestions.map((item) => (
                <article className="feedback-card" key={item.id}>
                  <strong>
                    练习建议 · {{pending: "待决定", accepted: "已采用", rejected: "未采用", withdrawn: "已撤回"}[item.status]}
                  </strong>
                  <p>{item.reason}</p>
                  <p>自动应用：否；预计 {item.estimated_minutes} 分钟</p>
                  {!historical && item.status === "pending" ? (
                    <div className="decision-actions">
                      <button
                        disabled={working}
                        onClick={() => void decideFeedback(item.id, "accepted")}
                        type="button"
                      >
                        采用建议
                      </button>
                      <button
                        disabled={working}
                        onClick={() => void decideFeedback(item.id, "rejected")}
                        type="button"
                      >
                        不采用
                      </button>
                    </div>
                  ) : null}
                </article>
              ))}
          </section>

          {experiment.actions.length > 0 ? (
            <section className="experiment-subsection">
              <h4>可选收入记录</h4>
              <p>导出文件会包含尚未清除的金额，请妥善保管。</p>
              <p>默认隐藏金额，不保存合同、账单、银行材料或附件；金额不反推能力。</p>
              <div className="inline-form">
                {amountField("税前或含税收入", "grossIncomeYuan", grossIncomeYuan, setGrossIncomeYuan)}
                {amountField("实收金额", "receivedIncomeYuan", receivedIncomeYuan, setReceivedIncomeYuan)}
                <select
                  aria-label="金额口径"
                  value={incomeBasis}
                  onChange={(event) =>
                    setIncomeBasis(event.target.value as typeof incomeBasis)
                  }
                >
                  <option value="pre_tax">税前</option>
                  <option value="tax_inclusive">含税</option>
                </select>
              </div>
              <div className="inline-form">
                {amountField("平台费用", "platformFeeYuan", platformFeeYuan, setPlatformFeeYuan)}
                {amountField("直接成本", "directCostYuan", directCostYuan, setDirectCostYuan)}
                <select
                  aria-label="收入验证等级"
                  value={incomeVerification}
                  onChange={(event) =>
                    setIncomeVerification(event.target.value as typeof incomeVerification)
                  }
                >
                  <option value="self_reported">用户自述</option>
                  <option value="platform_record">平台记录</option>
                  <option value="received">已实收</option>
                </select>
              </div>
              <div className="decision-actions">
                <button
                  disabled={
                    working || !grossIncomeYuan.trim() || !receivedIncomeYuan.trim()
                  }
                  onClick={() => void recordIncome()}
                  type="button"
                >
                  手动记录
                </button>
                <button disabled={working} onClick={() => void toggleIncome()} type="button">
                  {incomeVisible ? "隐藏金额" : "明确显示金额"}
                </button>
              </div>
              {experiment.income_records.map((item) => (
                <article className="income-card" key={item.id}>
                  <strong>
                    修订 {item.current_revision} · {item.redacted ? "敏感值已清除" : "本地保存"}
                  </strong>
                  <p>
                    {item.redacted ? "金额已清除" : !incomeVisible || item.amounts_hidden
                      ? "金额已隐藏"
                      : item.revisions.at(-1)?.received_amount_minor == null ? "实收金额待补" : `实收 ${
                          (item.revisions.at(-1)?.received_amount_minor ?? 0) / 100
                        } ${item.revisions.at(-1)?.currency ?? ""}`}
                  </p>
                  {!item.redacted ? (
                    <div className="decision-actions">
                      <button
                        disabled={
                          working ||
                          !grossIncomeYuan.trim() ||
                          !receivedIncomeYuan.trim()
                        }
                        onClick={() => void reviseIncome(item.id)}
                        type="button"
                      >
                        以当前表单追加修订
                      </button>
                      <button
                        disabled={working}
                        onClick={() => void redactIncome(item.id)}
                        type="button"
                      >
                        清除这笔收入
                      </button>
                    </div>
                  ) : null}
                </article>
              ))}
              <div className="decision-actions">
                <button disabled={working} onClick={() => void download("json")} type="button">
                  确认导出含金额的 JSON
                </button>
                <button disabled={working} onClick={() => void download("csv")} type="button">
                  确认导出含金额的 CSV
                </button>
              </div>
            </section>
          ) : null}

          <SectionChoice className="experiment-audit" label={<>审计历史（{experiment.events.length}）</>}>
            <ol>
              {experiment.events.map((item) => (
                <li key={item.id}>
                  {labelFor(item.event_type, "其他求职操作")} · {new Date(item.occurred_at).toLocaleString()}
                </li>
              ))}
            </ol>
          </SectionChoice>
          </div>
        </article>
      ) : (
        <p className="empty-state">{working || reading ? "正在读取计划…" : experiments.length ? "请选择以往的求职计划查看历史。" : "暂无求职记录。"}</p>
      )}
    </section>
  );
}
