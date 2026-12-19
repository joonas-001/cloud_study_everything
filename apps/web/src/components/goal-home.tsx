"use client";

import { SectionChoice, SectionGroup } from "./section-group";
import { CopyErrorNumber, SaveToast } from "./status-message";

import Link from "next/link";
import { useContext, useEffect, useState } from "react";
import type { CapabilityScopeResponse, LearningRunResponse, UserGoalResponse } from "@/generated/api-schema";
import {
  getCurrentReadinessGoal, getLearningRun, getReadinessHistory, getReadinessScopes,
  listExperiments, messageForError,
} from "@/lib/api";
import { studyStatus } from "@/lib/evidence";
import { canRecordJob, GOALS, latestGoalEvaluation, matchesScope, saveScopeGoal } from "@/lib/goals";
import { isMonetizationGoal, type GoalKind } from "@/lib/readiness";
import { reviewSchedule, reviewTime } from "@/lib/reviews";
import { currentTask } from "@/lib/study-demo";
import { lessonTitle } from "./lesson";
import { ReviewActionContext, useReviewScope } from "./review-progress";

type Scope = CapabilityScopeResponse;
const names: Record<GoalKind, string> = {
  learning: "学习", exam: "考试", employment: "就业", freelancing: "接单", productization: "产品化", other: "自定义目标",
};

export function GoalHome() {
  const [scopes, setScopes] = useState<Scope[] | null>(null);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    getReadinessScopes().then(items => {
      if (!active) return;
      setScopes(items);
      setSelected(items[0]?.learning_run_id ?? "");
    }).catch(reason => { if (active) setError(messageForError(reason)); });
    return () => { active = false; };
  }, [retry]);

  if (error) return <section role="alert">
    <p>学习范围读取失败。{error}<CopyErrorNumber key={error} text={error} /></p>
    <button className="text-button" onClick={() => { setError(""); setRetry(retry + 1); }}>重试</button>
  </section>;
  if (!scopes) return <p role="status">正在读取学习范围…</p>;
  const scope = scopes.find(item => item.learning_run_id === selected);
  if (!scope) return <section className="goal-home">
    <h2>先开始一份学习计划</h2>
    <Link className="primary-button" href="/learning">进入学习</Link>
  </section>;

  return <section className="goal-home">
    <ScopeGoal key={selected} scope={scope} saving={saving} setSaving={setSaving} />
    {scopes.length > 1 && <label className="goal-scope">学习记录
      <select value={selected} disabled={saving} onChange={event => setSelected(event.target.value)}>
        {scopes.map(item => <option key={item.learning_run_id} value={item.learning_run_id}>
          {item.scope_statement} · {item.skill_version} · {reviewTime(item.created_at)} · {studyStatus(item.learning_run_status)}
        </option>)}
      </select>
    </label>}
  </section>;
}

function ScopeGoal({ scope, saving, setSaving }: {
  scope: Scope; saving: boolean; setSaving: (value: boolean) => void;
}) {
  const [goal, setGoal] = useState<UserGoalResponse | null>();
  const [editing, setEditing] = useState(false);
  const [kind, setKind] = useState<GoalKind | "">("");
  const [custom, setCustom] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    getCurrentReadinessGoal(scope.skill_id, scope.skill_version, scope.capability_scope_id)
      .then(item => {
        if (!active) return;
        if (item && (!matchesScope(scope, item) || item.superseded_at)) throw new Error("目标已变化，请重新读取。");
        setGoal(item);
      }).catch(reason => { if (active) setError(messageForError(reason)); });
    return () => { active = false; };
  }, [scope, retry]);

  const [saved, setSaved] = useState(false);
  if (goal === undefined) return error ? <div role="alert">
    <p>当前目标读取失败。{error}<CopyErrorNumber key={error} text={error} /></p>
    <button className="text-button" onClick={() => { setError(""); setRetry(retry + 1); }}>重试</button>
  </div> : <p role="status">正在读取当前目标…</p>;

  const label = goal && (goal.custom_label || names[goal.goal_kind]);
  const unchanged = goal?.goal_kind === kind && (kind !== "other" || custom.trim() === goal.custom_label);
  if (goal && !editing) return <>
    <SectionGroup persistent>
    <SectionChoice label="当前目标" className="goal-overview">
    {saved && <SaveToast>学习目标已保存。</SaveToast>}
    <header className="goal-current">
      <div><h2>{label}</h2></div>
      <button type="button" className="text-button" onClick={() => {
        setKind(goal.goal_kind);
        setCustom(goal.custom_label ?? "");
        setError("");
        setSaved(false);
        setEditing(true);
      }}>更改目标</button>
    </header>
    <GoalNext key={goal.id} scope={scope} goal={goal} />
    </SectionChoice>
    <SectionChoice className="goal-tools" label="市场工具">
      {goal.market_comparison_applicable && isMonetizationGoal(goal.goal_kind) ? <>
        <p>市场研究需要另行确认，可能产生费用。模拟比较不代表真实需求。</p>
        <Link href={"/market-research?" + new URLSearchParams({ goal: goal.id })}>查看市场研究</Link>
      </> : <p>当前目标不适用市场比较。选择就业、接单或产品化后可查看相关工具。</p>}
    </SectionChoice>
    </SectionGroup>
  </>;

  return <SectionGroup persistent>
    <SectionChoice label={goal ? "更改目标" : "选择目标"}>
    <form onSubmit={async event => {
    event.preventDefault();
    if (!kind || saving || unchanged || (kind === "other" && !custom.trim())) return;
    setSaving(true);
    setError("");
    try {
      const created = await saveScopeGoal(scope, kind, custom);
      setGoal(created);
      setSaved(true);
      setEditing(false);
    } catch (reason) {
      setError(messageForError(reason));
    } finally {
      setSaving(false);
    }
  }}>
    <h2 id="goal-question">你想学到什么程度？</h2>
    <p>{scope.scope_statement}</p>
    {goal && <p>当前目标是“{label}”。保存后，这个范围内的学习记录和旧评估都会保留。新目标需要单独评估。</p>}
    <fieldset disabled={saving} aria-labelledby="goal-question">
      {GOALS.map(item => <label key={item.value} className="goal-option">
        <input name="goal" type="radio" aria-label={names[item.value]} value={item.value} checked={kind === item.value}
          onChange={() => setKind(item.value)} />
        <span>{names[item.value]}<small>{item.description}</small></span>
      </label>)}
      {kind === "other" && <label className="goal-custom">目标说明
        <input required maxLength={200} value={custom} onChange={event => setCustom(event.target.value)}
          placeholder="例如：独立完成课程项目" />
      </label>}
    </fieldset>
    {error && <p role="alert">{error}<CopyErrorNumber key={error} text={error} /></p>}
    <div className="goal-buttons">
      <button className="primary-button" disabled={saving || !kind || unchanged || (kind === "other" && !custom.trim())}>
        {saving ? "正在保存…" : "保存目标"}
      </button>
      {goal && <button type="button" disabled={saving} className="text-button" onClick={() => setEditing(false)}>取消</button>}
    </div>
  </form>
    </SectionChoice>
  </SectionGroup>;
}

function GoalNext({ scope, goal }: { scope: Scope; goal: UserGoalResponse }) {
  const [run, setRun] = useState<LearningRunResponse | null>(null);
  const [job, setJob] = useState("");
  const [evaluation, setEvaluation] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const market = goal.market_comparison_applicable && isMonetizationGoal(goal.goal_kind);
  const gap = "/readiness?" + new URLSearchParams({ run: scope.learning_run_id });
  useReviewScope(run);
  const openReview = useContext(ReviewActionContext);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    Promise.all([
      getLearningRun(scope.learning_run_id, controller.signal),
      market ? getReadinessHistory(goal.id) : null,
      goal.goal_kind === "employment" ? listExperiments(goal.id) : [],
    ]).then(([fresh, history, experiments]) => {
      if (!active) return;
      if (fresh.id !== scope.learning_run_id || fresh.skill_id !== scope.skill_id || fresh.skill_version !== scope.skill_version ||
          (history && (history.goal.id !== goal.id || history.goal.goal_kind !== goal.goal_kind || history.goal.superseded_at || !matchesScope(scope, history.goal)))) {
        throw new Error("学习记录或目标已变化，请刷新页面。");
      }
      setJob(experiments.find(item => canRecordJob(scope, goal, item))?.id ?? "");
      setEvaluation(history ? latestGoalEvaluation(scope, goal, history)?.status ?? null : null);
      setRun(fresh);
    }).catch(reason => { if (active) setError(messageForError(reason)); });
    return () => { active = false; controller.abort(); };
  }, [scope, goal, market, retry]);

  if (error) return <div role="alert">
    <p>暂时无法核对下一步。{error}<CopyErrorNumber key={error} text={error} /></p>
    <button className="text-button" onClick={() => { setError(""); setRetry(retry + 1); }}>重试</button>
  </div>;
  if (!run) return <p role="status">正在核对学习记录…</p>;

  const review = reviewSchedule(run);
  const due = review.choices[0];
  const available = run.activities.filter(item => item.status === "available" || item.status === "correction_required");
  const task = currentTask(run.id, available);
  const record = "/learning?" + new URLSearchParams({ run: run.id });
  let step = { reason: "这份学习记录已结束。可以查看学习计划，开始新一轮学习。", href: "/learning", action: "查看学习计划" };
  if (job) {
    step = { reason: "这份求职计划正在进行。仅记录你已自行完成的投递或面试，不会代你投递。",
      href: "/experiments?" + new URLSearchParams({ run: run.id, experiment: job }), action: "查看求职计划" };
  } else if (market && (!evaluation || evaluation === "review_required")) {
    step = { reason: evaluation ? "上次评估有待复核的项目。" : "这份学习记录还没有针对当前目标的评估。",
      href: gap, action: "看看还差什么" };
  } else if (run.status === "paused") {
    step = { reason: "课程已暂停，恢复后可以继续上次的任务。", href: record, action: "继续学习" };
  } else if (run.status === "active" || run.status === "retention_pending") {
    if (due) step = { reason: due.title, href: "", action: due.correction ? "去订正" : "去复习" };
    else if (task) step = { reason: lessonTitle(task), href: record + "&task=" + encodeURIComponent(task.id),
      action: task.status === "correction_required" || task.type === "correction" ? "去订正" : "继续学习" };
    else step = { reason: review.next ? "下次复习（本地时间）" + reviewTime(review.next) : "当前没有可做的课程任务。",
      href: record, action: "查看课程进度" };
  } else if (market) {
    step = { reason: "这份学习记录已结束，可按当前目标核对还需要补充的练习。", href: gap, action: "看看还差什么" };
  }

  return <>
    <section className="goal-next" aria-label="下一步">
      <h3>下一步</h3><p>{step.reason}</p>
      {step.href ? <Link href={step.href} className="primary-button">{step.action}</Link> :
        <button type="button" className="primary-button" onClick={() => openReview?.(due)}>{step.action}</button>}
    </section>
    {step.href !== gap && <Link href={gap}>看看还差什么</Link>}
  </>;
}
