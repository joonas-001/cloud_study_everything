"use client";

import { SectionChoice, SectionGroup } from "./section-group";
import { ReadinessResults } from "./readiness-results";
import { studyStatus } from "@/lib/evidence";
import { reviewTime } from "@/lib/reviews";
import { GOALS, matchesScope, saveScopeGoal } from "@/lib/goals";
import Link from "next/link";

import { useEffect, useMemo, useState } from "react";

import { SaveToast, StatusMessage } from "@/components/status-message";
import type {
  CapabilityScopeResponse,
  MarketSnapshotResponse,
  PathComparisonResponse,
  ReadinessEvaluationResponse,
  UserGoalResponse,
} from "@/generated/api-schema";
import {
  createPathComparison,
  createReadinessEvaluation,
  decidePathComparison,
  getCurrentReadinessGoal,
  getReadinessScopes,
  getSyntheticMarketSnapshots,
  messageForError,
} from "@/lib/api";
import {
  comparisonPaths,
  factorLabel, gapLabel, limitationCopy, isMonetizationGoal,
  type GoalKind,
  readinessStatusCopy,
  reasonCodeCopy,
} from "@/lib/readiness";
const freshness = { current: "可比较", stale: "结果已过期", conflicted: "资料相互矛盾", indeterminate: "资料不足" };
const PATH_LABELS: Record<string, string> = {
  employment: "就业",
  freelancing: "自由职业接单",
  productization: "产品化",
};

export function ReadinessPanel() {
  const [scopes, setScopes] = useState<Array<CapabilityScopeResponse>>([]);
  const [snapshots, setSnapshots] = useState<Array<MarketSnapshotResponse>>([]);
  const [selectedRunId, setSelectedRunId] = useState("");
  const [loadedRunId, setLoadedRunId] = useState("");
  const [goalKind, setGoalKind] = useState<GoalKind>("learning");
  const [customLabel, setCustomLabel] = useState("");
  const [goal, setGoal] = useState<UserGoalResponse | null>(null);
  const [selectedSnapshotId, setSelectedSnapshotId] = useState("");
  const [evaluation, setEvaluation] =
    useState<ReadinessEvaluationResponse | null>(null);
  const [comparison, setComparison] = useState<PathComparisonResponse | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  const selectedScope = useMemo(
    () => scopes.find((item) => item.learning_run_id === selectedRunId) ?? null,
    [scopes, selectedRunId],
  );
  const loaded = Boolean(selectedScope) && loadedRunId === selectedScope?.learning_run_id;
  const savedSelection = goal && goal.goal_kind === goalKind &&
    (goalKind !== "other" || customLabel.trim() === goal.custom_label);
  const needsMarket = Boolean(savedSelection && goal?.market_comparison_applicable && isMonetizationGoal(goalKind));
  const [marketError, setMarketError] = useState("");
  const [marketRetry, setMarketRetry] = useState(0);
  const snapshot = needsMarket ? snapshots.find(item => item.id === selectedSnapshotId) : null;
  const canEvaluate = savedSelection && (!needsMarket || Boolean(snapshot));
  const paths = comparisonPaths(comparison);
  const statusCopy = evaluation
    ? readinessStatusCopy(evaluation.status)
    : null;
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const scopeItems = await getReadinessScopes();
        if (cancelled) return;
        setScopes(scopeItems);
        const run = new URLSearchParams(window.location.search).get("run");
        setSelectedRunId(scopeItems.find(item => item.learning_run_id === run)?.learning_run_id ?? scopeItems[0]?.learning_run_id ?? "");

      } catch (cause) {
        if (!cancelled) setError(messageForError(cause));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedScope) return;
    let cancelled = false;
    void getCurrentReadinessGoal(
      selectedScope.skill_id,
      selectedScope.skill_version,
      selectedScope.capability_scope_id,
    )
      .then((item) => {
        if (cancelled) return;
        if (item && (item.superseded_at || !matchesScope(selectedScope, item))) throw new Error("目标已变化，请重新读取。");
        setGoal(item);
        setLoadedRunId(selectedScope.learning_run_id);
        if (item) {
          setGoalKind(item.goal_kind);
          setCustomLabel(item.custom_label ?? "");
        }
      })
      .catch((cause) => {
        if (!cancelled) setError(messageForError(cause));
      });
    return () => {
      cancelled = true;
    };
  }, [selectedScope]);

  useEffect(() => {
    if (!needsMarket) return;
    let active = true;
    getSyntheticMarketSnapshots().then(items => {
      if (!active) return;
      const available = items.filter(item => item.synthetic);
      setSnapshots(available);
      setSelectedSnapshotId(available.find(item => item.freshness_status === "current")?.id ?? available[0]?.id ?? "");
      setMarketError(available.length ? "" : "暂无模拟数据，暂时无法比较。");
    }).catch(() => { if (active) setMarketError("模拟数据读取失败，暂时无法比较。"); });
    return () => { active = false; };
  }, [needsMarket, marketRetry]);

  function resetResults() {
    setEvaluation(null);
    setComparison(null);
    setSnapshots([]);
    setMarketError("");
    setSelectedSnapshotId("");
  }

  const [savedGoal, setSavedGoal] = useState("");
  async function saveGoal() {
    if (!selectedScope) return;
    setSavedGoal("");
    setWorking(true);
    setError("");
    try {
      const created = await saveScopeGoal(selectedScope, goalKind, customLabel);
      setGoal(created);
      setSavedGoal(created.id);
      resetResults();
    } catch (cause) {
      setError(messageForError(cause));
    } finally {
      setWorking(false);
    }
  }

  async function evaluate() {
    if (!goal || !selectedScope || !canEvaluate) return;
    setWorking(true);
    setError("");
    setEvaluation(null);
    setComparison(null);
    try {
      const result = await createReadinessEvaluation({
        goal_selection_id: goal.id,
        learning_run_id: selectedScope.learning_run_id,
        market_snapshot_id: snapshot?.id ?? null,
      });
      if (result.goal_selection_id !== goal.id || result.learning_run_id !== selectedScope.learning_run_id ||
          result.market_snapshot_id !== (snapshot?.id ?? null)) {
        throw new Error("评估与当前目标或学习记录不一致。");
      }
      setEvaluation(result);
    } catch (cause) {
      setError(messageForError(cause));
    } finally {
      setWorking(false);
    }
  }

  async function compare() {
    if (!evaluation || !snapshot || evaluation.market_snapshot_id !== snapshot.id) return;
    setWorking(true);
    setError("");
    try {
      const result = await createPathComparison({ evaluation_id: evaluation.id });
      if (!result.synthetic || result.evaluation_id !== evaluation.id || result.market_snapshot_id !== snapshot.id) {
        throw new Error("比较记录与当前评估不一致。");
      }
      setComparison(result);
    } catch (cause) {
      setError(messageForError(cause));
    } finally {
      setWorking(false);
    }
  }

  async function decide(decision: "accepted" | "rejected" | "deferred") {
    if (!comparison) return;
    setWorking(true);
    setError("");
    try {
      const item = await decidePathComparison(comparison.id, {
        decision,
        reason: null,
      });
      setComparison((current) =>
        current
          ? { ...current, decisions: [...current.decisions, item] }
          : current,
      );
    } catch (cause) {
      setError(messageForError(cause));
    } finally {
      setWorking(false);
    }
  }

  if (loading) {
    return (
      <section className="readiness-shell" role="status" aria-live="polite" aria-busy="true">
        <p className="empty-state">正在对照学习记录和目标…</p>
      </section>
    );
  }

  if (!scopes.length && error) return <StatusMessage tone="error" title="学习范围读取失败">{error}</StatusMessage>;
  if (scopes.length === 0) {
    return (
      <section className="m7-empty-state">
        <h2>先开始一份学习计划</h2>
        <p>开始学习后，这里会显示可以核对的学习记录。完成课程不代表已掌握技能。</p>
        <Link href="/learning" className="primary-button">进入学习</Link>
      </section>
    );
  }

  return (
    <section className="readiness-shell" aria-label="目标与差距">
      {savedGoal && goal?.id === savedGoal && <SaveToast>学习目标已保存。</SaveToast>}
      {error ? (
        <StatusMessage tone="error">{error}</StatusMessage>
      ) : null}

      <SectionGroup persistent>
      <SectionChoice className="readiness-setup" label="选择学习目标">
      <div className="visually-hidden">
        <div>
          <h2 id="readiness-title">选择学习目标</h2>
        </div>
      </div>
      <div className="readiness-form-grid">
        <label>
          能力范围
          <select
            disabled={working}
            value={selectedRunId}
            onChange={(event) => {
              setSelectedRunId(event.target.value);
              setLoadedRunId("");
              setGoal(null);
              setGoalKind("learning");
              setCustomLabel("");
              resetResults();
              setError("");
            }}
          >
            {scopes.map((item) => (
              <option key={item.learning_run_id} value={item.learning_run_id}>
                {item.scope_statement} · {studyStatus(item.learning_run_status)} · {reviewTime(item.created_at)}
              </option>
            ))}
          </select>
        </label>

        <label>
          当前目标
          <select
            disabled={!loaded || working}
            value={goalKind}
            onChange={(event) => { setGoalKind(event.target.value as GoalKind); resetResults(); }}
          >
            {GOALS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label} — {item.description}
              </option>
            ))}
          </select>
        </label>

        {goalKind === "other" ? (
          <label>
            目标说明
            <input
              disabled={working}
              maxLength={200}
              value={customLabel}
              onChange={(event) => { setCustomLabel(event.target.value); resetResults(); }}
              placeholder="例如：完成一次校内课程考核"
            />
          </label>
        ) : null}

        <button
          className="text-button"
          hidden={Boolean(savedSelection)}
          disabled={!loaded || working || (goalKind === "other" && !customLabel.trim())}
          onClick={() => void saveGoal()}
          type="button"
        >
          保存目标
        </button>
      </div>

      {goal && savedSelection ? (
        <article className="goal-summary">
          <strong>已保存：{goal.custom_label || GOALS.find((item) => item.value === goal.goal_kind)?.label}</strong>
          <p>
            {goal.market_comparison_applicable
              ? "你主动选择了变现相关目标；系统仍只会使用合成数据进行本地比较。"
              : "这是非变现目标；系统不会强制生成就业、接单或产品化建议。"}
          </p>
        </article>
      ) : (
        <p className="empty-state">{goal ? "保存后会保留旧目标及评估，新目标需要单独评估。" : "请先保存当前目标。"}</p>
      )}

      {needsMarket ? (
        <div className="synthetic-selector">
          <label>
            模拟数据
            <select
              disabled={working || !snapshots.length}
              value={selectedSnapshotId}
              onChange={(event) => { setSelectedSnapshotId(event.target.value); setEvaluation(null); setComparison(null); }}
            >
              {snapshots.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} · {freshness[item.freshness_status]}
                </option>
              ))}
            </select>
          </label>
          {marketError ? <p role="alert">{marketError}
            <button type="button" className="text-button" onClick={() => { setMarketError(""); setMarketRetry(marketRetry + 1); }}>重试</button>
          </p> : <p>{snapshot ? "这里使用模拟数据，不代表实际市场需求。" : "正在读取模拟数据…"}</p>}
        </div>
      ) : null}

      <button
        className="primary-button"
        disabled={working || !canEvaluate}
        onClick={() => void evaluate()}
        type="button"
      >
        看看还差什么
      </button>

      </SectionChoice>
      {goal && savedSelection && evaluation && statusCopy ? (
        <SectionChoice label="能力差距" open={!comparison}>
        <section className="readiness-result" aria-live="polite">
          <div className={`readiness-status status-${evaluation.status}`}>
            <h3>{statusCopy.title} {snapshot && <small className="simulated-label">模拟数据</small>}</h3>
            <p>{statusCopy.description}</p>
          </div>

          <ReadinessResults key={evaluation.id} evaluation={evaluation} goal={goal} />

          {snapshot && <SectionChoice className="market-basis" label="查看模拟数据的来源和限制">
            <p>来源：云奕学本地模拟资料《{snapshot.label}》，共 {snapshot.source_count} 个模拟来源。
              数据日期为 {reviewTime(snapshot.as_of)}，{freshness[snapshot.freshness_status]}。</p>
            <ul>
              {evaluation.reason_codes.map(code => <li key={code}>{reasonCodeCopy(code)}</li>)}
              {Array.from(new Set([...snapshot.limitations, ...evaluation.limitations])).map(text =>
                <li key={text}>{limitationCopy(text)}</li>)}
            </ul>
          </SectionChoice>}
          {snapshot && evaluation.status === "comparison_ready" ? (
            <button
              className="primary-button"
              disabled={working}
              onClick={() => void compare()}
              type="button"
            >
              用模拟数据比较三种方向
            </button>
          ) : null}
        </section>
        </SectionChoice>
      ) : null}

      {savedSelection && snapshot && comparison ? (
        <SectionChoice label="方向比较" open>
        <section className="comparison-result" aria-labelledby="comparison-title">
          <div className="synthetic-warning">
            <strong id="comparison-title">模拟比较结果，仅供参考</strong>
            <p>不保证工作、订单、需求、价格或收入，也不会创建任何真实实验。</p>
          </div>
          <div className="comparison-grid">
            {paths.map((item) => (
              <article
                className={item.selected_goal ? "selected-path" : ""}
                key={item.path}
              >
                <h3>{PATH_LABELS[item.path] ?? "待确认方向"} <small className="simulated-label">模拟数据</small></h3>
                {item.selected_goal ? <span>你当前选择的方向</span> : null}
                <h4>还需要完成</h4>
                <ul>
                  {item.evidence_gaps.map((gap) => (
                    <li key={gap}>{gapLabel(gap)}</li>
                  ))}
                </ul>
                <h4>参考因素</h4>
                <ul>
                  {item.factors.map((factor, index) => (
                    <li key={`${item.path}-factor-${index}`}>
                      {factorLabel(factor)}
                    </li>
                  ))}
                </ul>
                <SectionChoice label="查看来源和限制">
                  <p>来源：{snapshot?.label} · 模拟来源编号：{item.source_ids.join("、") || "待补"}</p>
                  {comparison.limitations.map(text => <p key={text}>{limitationCopy(text)}</p>)}
                </SectionChoice>
                <h4>不确定性</h4>
                <ul>
                  {item.uncertainties.map((value) => (
                    <li key={value}>{value}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <div className="decision-actions" aria-label="比较决定">
            <button disabled={working} onClick={() => void decide("accepted")} type="button">
              接受本地比较
            </button>
            <button disabled={working} onClick={() => void decide("deferred")} type="button">
              延后
            </button>
            <button disabled={working} onClick={() => void decide("rejected")} type="button">
              拒绝
            </button>
          </div>
          {comparison.decisions.length > 0 ? (
            <p className="audit-note">
              已保留 {comparison.decisions.length} 条追加式决定记录；决定不会触发投递、发布或交易。
            </p>
          ) : null}
        </section>
        </SectionChoice>
      ) : null}

      </SectionGroup>
    </section>
  );
}
