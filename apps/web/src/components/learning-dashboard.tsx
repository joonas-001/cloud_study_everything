"use client";

import { SectionChoice, SectionGroup } from "./section-group";
import { useCourseRun } from "./use-course-run";
import { usePageRead } from "./page-read";
import { reviewSchedule } from "@/lib/reviews";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { LearningWorkspace } from "./learning-workspace";
import { hasMaxExample } from "./max-example";

import { CopyErrorNumber, SaveToast, StatusMessage } from "@/components/status-message";
import type {
  PlanningProposalResponse,
  PlanningUnitResponse,
  SourceChangeCandidateResponse,
  SourceCheckRunResponse,
} from "@/generated/api-schema";
import {
  createPlanningProposal,
  createSourceCheck,
  getLatestDiagnosticSession,
  getLatestPlanningProposal,
  getLearningPlanOptions,
  getSourceChangeCandidates,
  messageForError,
  resolveSourceChangeCandidate,
  updatePlanningStatus,
  updatePlanningUnit,
} from "@/lib/api";
import { LearningExecutionPanel } from "@/components/learning-execution-panel";

type EditableUnit = {
  unit: PlanningUnitResponse;
  title: string;
  objective: string;
  reason: string;
  estimatedMinutes: number;
  criteria: string;
};

type LearningDashboardProps = {
  localExample: boolean;
  skillId: string;
  skillVersion: string;
  resumeRunId?: string;
  resumeTaskId?: string;
  reviewRequest?: boolean;
};

export function LearningDashboard({
  localExample,
  skillId,
  skillVersion,
  resumeRunId,
  resumeTaskId,
  reviewRequest,
}: LearningDashboardProps) {
  const [unitSaved, setUnitSaved] = useState(false);
  const [showExample, setShowExample] = useState<boolean | null>(null);
  const [saved, setSaved] = useState(false);
  const scope = [skillId, skillVersion];
  const required = useCourseRun(skillId, skillVersion);
  const initialRun = required.data ?? null;
  const ongoing = initialRun && ["active", "paused", "retention_pending"].includes(initialRun.status);
  const options = usePageRead(["plans", ...scope], signal => getLearningPlanOptions(skillId, skillVersion, signal));
  const plans = options.data ?? [];
  const assessment = usePageRead(["diagnostic", ...scope], signal => getLatestDiagnosticSession(skillId, skillVersion, signal));
  const diagnostic = assessment.data;
  const preview = usePageRead(["proposal", ...scope], signal => getLatestPlanningProposal(skillId, skillVersion, signal));
  const changes = usePageRead(["sources", ...scope], signal => getSourceChangeCandidates(skillId, skillVersion, signal));
  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2600);
    return () => window.clearTimeout(timer);
  }, [saved]);
  const [editedProposal, setProposal] = useState<PlanningProposalResponse | null>();
  const proposal = editedProposal === undefined ? preview.data : editedProposal;
  const [openedDraftId, setOpenedDraftId] = useState<string | null>(null);
  const [resolved, setResolved] = useState<SourceChangeCandidateResponse[]>([]);
  const candidates = (changes.data ?? []).map(item => resolved.find(update => update.id === item.id) ?? item);
  const [sourceRun, setSourceRun] = useState<SourceCheckRunResponse | null>(
    null,
  );
  const [editing, setEditing] = useState<EditableUnit | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sourceError = changes.error;

  const writing = useRef(false);
  async function run(action: () => Promise<void>) {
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

  function generateProposal() {
    if (!diagnostic) {
      return;
    }
    void run(async () => {
      const nextProposal = await createPlanningProposal({
          diagnostic_session_id: diagnostic.id,
          preview: true,
          provider_id: "local-deterministic",
          model_id: "planner-sim-v1",
      });
      setProposal(nextProposal);
      setOpenedDraftId(nextProposal.status === "draft" ? nextProposal.id : null);
    });
  }

  function checkSources(manual: boolean) {

    void run(async () => {
      setSourceRun(
        await createSourceCheck({
          skill_id: skillId,
          skill_version: skillVersion,
          manual,
        }),
      );
      changes.retry();
    });
  }

  function beginEdit(unit: PlanningUnitResponse) {
    setUnitSaved(false);
    setEditing({
      unit,
      title: unit.title,
      objective: unit.objective,
      reason: unit.reason,
      estimatedMinutes: unit.estimated_minutes,
      criteria: unit.completion_criteria.join("\n"),
    });
  }

  function saveUnit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!proposal || !editing) {
      return;
    }
    const completionCriteria = editing.criteria
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
    void run(async () => {
      setUnitSaved(false);
      setProposal(
        await updatePlanningUnit(proposal.id, editing.unit.id, {
          title: editing.title,
          objective: editing.objective,
          reason: editing.reason,
          estimated_minutes: editing.estimatedMinutes,
          completion_criteria: completionCriteria,
        }),
      );
      setEditing(null);
      setUnitSaved(true);
    });
  }

  function setStatus(status: "saved_preview" | "rejected") {
    if (!proposal) {
      return;
    }
    void run(async () => {
      const updated = await updatePlanningStatus(proposal.id, { status });
      if (updated.id !== proposal.id || updated.status !== status) {
        setError("未能确认学习计划的状态。请刷新后核对，避免重复提交。");
        return;
      }
      setOpenedDraftId(null);
      setProposal(updated.status === "rejected" ? null : updated);
      if (updated.status === "saved_preview") {
        setSaved(true);
        options.retry();
      }
    });
  }

  function handleCandidate(
    candidateId: string,
    decision: "accepted" | "dismissed",
  ) {
    void run(async () => {
      const updated = await resolveSourceChangeCandidate(candidateId, {
        decision,
      });
      setResolved(current => [updated, ...current]);
    });
  }

  // An active run needs no planning metadata. Without one, keep the
  // saved plan → draft → assessment order, including on read failures.
  function requiredRead() {
    if (required.loading || required.error) return required;
    if (ongoing || editedProposal?.status === "saved_preview") return null;
    if (options.loading || options.error) return options;
    if (initialRun || plans.length) return null;
    if (preview.loading || preview.error) return preview;
    if (proposal?.status === "draft" || proposal?.status === "saved_preview") return null;
    return assessment;
  }
  const blocker = requiredRead();
  const allowExample = localExample && hasMaxExample(skillId, skillVersion);
  const empty = !blocker?.loading && !initialRun && !plans.length && !proposal && !diagnostic;
  function workspace(course: ReactNode) {
    return (
      <LearningWorkspace
        allowExample={allowExample}
        practicing={allowExample && (showExample ?? (empty || !!blocker?.error))}
        onPracticeChange={setShowExample}
        courseError={!!blocker?.error}
      >
        {course}
      </LearningWorkspace>
    );
  }
  if (blocker?.loading) {
    return workspace(
      <section className="panel loading-panel" role="status" aria-live="polite" aria-busy="true">
        <span className="loading-dot" aria-hidden="true" />
        正在加载学习计划…
      </section>
    );
  }

  if (blocker?.error) {
    return workspace(
      <StatusMessage tone="error" title="学习入口加载失败">
        {blocker.error}
        <button className="primary-button" type="button" onClick={blocker.retry}>重试</button>
      </StatusMessage>
    );
  }

  if (reviewRequest && (initialRun?.id !== resumeRunId || initialRun?.skill_id !== skillId ||
      initialRun?.skill_version !== skillVersion ||
      !reviewSchedule(initialRun).choices.some(item => item.id === resumeTaskId))) {
    return workspace(
      <section role="status">
        <p>这项复习已完成或已失效。已重新读取学习记录，请点击顶部的“复习”。</p>
        <Link href="/learning">返回学习</Link>
      </section>
    );
  }

  const showPlanStart = plans.length > 0;
  const hasDraft = proposal?.status === "draft";
  const waitingForSavedPlan = !showPlanStart && proposal?.status === "saved_preview";
  const needsDiagnostic = !initialRun && !showPlanStart && !hasDraft && !waitingForSavedPlan;
  const canPlanFromNewDiagnostic =
    !needsDiagnostic && !preview.loading && !preview.error && diagnostic?.status === "ended" && proposal?.diagnostic_session_id !== diagnostic.id;
  const planSections = <>
        {canPlanFromNewDiagnostic ? (
          <SectionChoice className="lesson-fold" label="按最近一次基础测评制定学习计划">
            <p>新计划会先保存为草稿。已有计划和学习记录会保留。</p>
            <button className="text-button" type="button" disabled={busy} onClick={generateProposal}>
              生成学习计划
            </button>
          </SectionChoice>
        ) : null}
        {proposal && (!options.loading || saved) ? (
          <SectionChoice className="lesson-fold plan-preview" key={`${proposal.id}:${proposal.status}`}
            open={saved || (proposal.status === "draft" && (openedDraftId === proposal.id || (!initialRun && !showPlanStart)))} label={<>{proposal.status === "draft" ? "调整学习计划" : "查看学习计划"} · {proposal.units.length} 个单元 · 预计 {proposal.units.reduce((total, unit) => total + unit.estimated_minutes, 0)} 分钟</>}>
            <ol className="plan-units">
              {proposal.units.map((unit) => (
                <li className="plan-unit" key={unit.id}>
                  <div className="plan-sequence">
                    {String(unit.sequence).padStart(2, "0")}
                  </div>
                  <div className="plan-unit-content">
                    <header>
                      <div>
                        <span>{unit.estimated_minutes} 分钟</span>
                        <h3>{unit.title === "入口阶段综合证据检查" ? "综合练习与复习" : unit.title}</h3>
                      </div>
                      {proposal.status === "draft" ? (
                        <button
                          className="text-button"
                          type="button"
                          disabled={busy}
                          onClick={() => beginEdit(unit)}
                        >
                          修改安排
                        </button>
                      ) : null}
                    </header>
                    <p>{unit.objective.startsWith("汇总解释、双语言代码文本") ? "用两种语言完成练习，解释你的选择，再按计划复习。" : unit.objective}</p>
                    <SectionChoice className="lesson-fold" label="学习要求与参考资料">
                    <dl>
                      <div>
                        <dt>为什么安排</dt>
                        <dd>{unit.reason}</dd>
                      </div>
                      <div>
                        <dt>完成标准</dt>
                        <dd>
                          <ul>
                            {unit.completion_criteria.map((criterion) => (
                              <li key={criterion}>{criterion}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                    </dl>
                    <div className="source-links">
                      <strong>来源</strong>
                      {unit.sources.map((source) => (
                        <a
                          href={source.url}
                          key={source.id}
                          rel="noreferrer"
                          target="_blank"
                        >
                          {source.publisher} · {source.title}
                        </a>
                      ))}
                    </div>
                    </SectionChoice>
                  </div>
                </li>
              ))}
            </ol>

            {proposal.status === "draft" ? (
              <div className="plan-actions">
                <button
                  className="primary-button"
                  type="button"
                  disabled={busy}
                  onClick={() => setStatus("saved_preview")}
                >
                  保存学习计划
                </button>
                <button
                  className="end-link"
                  type="button"
                  disabled={busy}
                  onClick={() => { if (window.confirm("放弃这份学习计划草稿？放弃后不能继续编辑或保存这份草稿，已有学习记录会保留。")) setStatus("rejected"); }}
                >
                  放弃学习计划草稿
                </button>
              </div>
            ) : null}
          </SectionChoice>
        ) : null}
        <SectionChoice className="lesson-fold" label="检查资料更新">
        {sourceError ? <StatusMessage tone="error" title="无法读取资料更新">{sourceError}<button type="button" className="text-button" onClick={changes.retry}>重试</button></StatusMessage> : null}
        <section className="panel learning-control" aria-labelledby="learning-basis-title">
          <div>
            <span className="preview-badge">学习资料</span>
            <h2 id="learning-basis-title">检查学习资料</h2>
            <p>
              检查参考资料是否有变化，不影响学习进度。
            </p>
          </div>
          <div className="learning-control-actions">
            <button
              className="primary-button"
              type="button"
              disabled={busy}
              onClick={() => { if (window.confirm("检查学习资料更新？需要更新时会访问参考资料网站，并保存检查记录。")) checkSources(false); }}
            >
              检查更新
            </button>
            <button
              className="text-button"
              type="button"
              disabled={busy}
              onClick={() => { if (window.confirm("重新检查学习资料？将请求访问参考资料网站，并保存检查记录。")) checkSources(true); }}
            >
              重新检查
            </button>
          </div>
        </section>

        {sourceRun ? (
          <section
            className={`source-run ${sourceRun.failed_count ? "has-warning" : ""}`}
            aria-live="polite"
          >
            <div>
              <strong>
                {sourceRun.reused ? "已使用今日检查记录" : "来源检查已完成"}
              </strong>
              <span>
                检查 {sourceRun.checked_count} 项 · 变化 {sourceRun.changed_count} 项 ·
                待复核{" "}
                {
                  sourceRun.results.filter(
                    (item) =>
                      item.status === "manual" ||
                      item.status === "indeterminate",
                  ).length
                }{" "}
                项 · 失败 {sourceRun.failed_count} 项
              </span>
            </div>
            {sourceRun.results
              .filter(
                (item) =>
                  item.status === "failed" ||
                  item.status === "manual" ||
                  item.status === "indeterminate",
              )
              .map((item) => (
                <p key={item.source_id}>
                  {item.source_title}：{item.error_message ?? "详情待补"}
                  <CopyErrorNumber text={item.error_message ?? ""} /> 上次检查成功时间：
                  {item.last_success_at ?? "尚无成功记录"}
                </p>
              ))}
          </section>
        ) : null}

        </SectionChoice>
      {candidates.some((item) => item.status === "pending") ? (
        <SectionChoice className="lesson-fold" label="有资料更新待确认">
          <section className="panel candidate-list">
            <span className="eyebrow">待确认</span>
            <h2>资料更新</h2>
            {candidates
              .filter((item) => item.status === "pending")
              .map((candidate) => (
                <article key={candidate.id}>
                  <strong>{candidate.source_title}</strong>
                  <p>{candidate.summary}</p>
                  <div className="answer-actions">
                    <button
                      className="text-button"
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleCandidate(candidate.id, "accepted")
                      }
                    >
                      确认更新
                    </button>
                    <button
                      className="text-button"
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleCandidate(candidate.id, "dismissed")
                      }
                    >
                      忽略
                    </button>
                  </div>
                </article>
              ))}
          </section>
        </SectionChoice>
      ) : null}
  </>;
  return workspace(
    <div className="learning-layout">
      <section className="learning-main">
        {unitSaved && !editing && <SaveToast>学习单元已保存。</SaveToast>}
        {saved && <div role="status" className="plan-toast">学习计划已保存</div>}
        {error ? (
          <StatusMessage tone="error" title="暂时无法完成操作">
            {error}
          </StatusMessage>
        ) : null}

        {initialRun || showPlanStart ? (
          <LearningExecutionPanel
            onReviewSelected={() => setShowExample(false)}
            initialRun={initialRun}
            plans={plans}
            latestDiagnosticAt={diagnostic?.created_at}
            resumeRunId={resumeRunId}
            resumeTaskId={resumeTaskId}
            planSections={planSections}
          />
        ) : null}
        {!initialRun && !showPlanStart && <SectionGroup persistent>
          {!proposal && <SectionChoice label="开始学习">
        {needsDiagnostic && !diagnostic ? (
          <section className="panel empty-state learning-empty">
            <h2>先完成基础测评</h2>
            <p>先回答几道题。完成基础测评后，就能根据你的起点安排学习计划。</p>
            <Link className="primary-button" href="/diagnostic">
              开始测评
            </Link>
          </section>
        ) : needsDiagnostic && diagnostic?.status === "active" ? (
          <section className="panel empty-state learning-empty">
            <h2>基础测评尚未结束</h2>
            <p>请先结束本次基础测评，再生成学习计划。</p>
            <Link className="primary-button" href="/diagnostic">
              继续测评
            </Link>
          </section>
        ) : null}

        {needsDiagnostic && diagnostic?.status === "ended" ? (
          <section className="panel empty-state learning-empty">
            <h2>制定学习计划</h2>
            <p>
              系统会根据基础测评结果生成学习计划。文字回答只用于安排练习，不能证明你已掌握。
            </p>
            <button
              className="primary-button"
              type="button"
              disabled={busy}
              onClick={generateProposal}
            >
              生成学习计划
            </button>
          </section>
        ) : null}
        {needsDiagnostic && diagnostic && !["active", "ended"].includes(diagnostic.status) ? (
          <section className="panel empty-state learning-empty">
            <h2>查看基础测评记录</h2>
            <p>当前没有可用的学习计划。可以查看基础测评记录，或重新测评。</p>
            <Link className="primary-button" href="/diagnostic">查看基础测评记录</Link>
          </section>
        ) : null}

          </SectionChoice>}
          {planSections}
        </SectionGroup>}
        {waitingForSavedPlan && !options.loading && !options.error ? (
          <button className="primary-button" type="button" disabled={busy} onClick={options.retry}>读取已保存的学习计划</button>
        ) : null}
        {[options, preview, assessment].map((item, index) => item.error &&
          <p role="alert" key={index}>{["学习计划", "计划草稿", "基础测评"][index]}读取失败。{item.error}
            <button className="text-button" type="button" onClick={item.retry}>重试</button>
          </p>)}

        {editing ? (
          <form className="panel plan-editor" onSubmit={saveUnit}>
            <div>
              <span className="eyebrow">修改学习安排</span>
              <h2>{editing.unit.title}</h2>
            </div>
            <label>
              标题
              <input
                value={editing.title}
                disabled={busy}
                onChange={(event) =>
                  setEditing({ ...editing, title: event.target.value })
                }
              />
            </label>
            <label>
              学习目标
              <textarea
                value={editing.objective}
                disabled={busy}
                onChange={(event) =>
                  setEditing({ ...editing, objective: event.target.value })
                }
              />
            </label>
            <label>
              安排原因
              <textarea
                value={editing.reason}
                disabled={busy}
                onChange={(event) =>
                  setEditing({ ...editing, reason: event.target.value })
                }
              />
            </label>
            <label>
              预计分钟
              <input
                type="number"
                min={15}
                max={180}
                value={editing.estimatedMinutes}
                disabled={busy}
                onChange={(event) =>
                  setEditing({
                    ...editing,
                    estimatedMinutes: Number(event.target.value),
                  })
                }
              />
            </label>
            <label>
              完成标准（每行一项）
              <textarea
                value={editing.criteria}
                disabled={busy}
                onChange={(event) =>
                  setEditing({ ...editing, criteria: event.target.value })
                }
              />
            </label>
            <div className="answer-actions">
              <button className="primary-button" type="submit" disabled={busy}>
                保存修改
              </button>
              <button
                className="text-button"
                type="button"
                disabled={busy}
                onClick={() => setEditing(null)}
              >
                取消
              </button>
            </div>
          </form>
        ) : null}
      </section>

    </div>
  );
}
