"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { StatusMessage } from "@/components/status-message";
import type {
  DiagnosticSessionResponse,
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
  getSourceChangeCandidates,
  messageForError,
  resolveSourceChangeCandidate,
  updatePlanningStatus,
  updatePlanningUnit,
} from "@/lib/api";
import { isCurrentDiagnosticProposal } from "@/lib/planning";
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
  skillId: string;
  skillVersion: string;
};

export function LearningDashboard({
  skillId,
  skillVersion,
}: LearningDashboardProps) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2600);
    return () => window.clearTimeout(timer);
  }, [saved]);
  const [diagnostic, setDiagnostic] =
    useState<DiagnosticSessionResponse | null>(null);
  const [proposal, setProposal] = useState<PlanningProposalResponse | null>(
    null,
  );
  const [candidates, setCandidates] = useState<
    Array<SourceChangeCandidateResponse>
  >([]);
  const [sourceRun, setSourceRun] = useState<SourceCheckRunResponse | null>(
    null,
  );
  const [editing, setEditing] = useState<EditableUnit | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getLatestDiagnosticSession(skillId, skillVersion),
      getLatestPlanningProposal(skillId, skillVersion),
      getSourceChangeCandidates(skillId, skillVersion),
    ])
      .then(([nextDiagnostic, nextProposal, nextCandidates]) => {
        if (!active) {
          return;
        }
        setDiagnostic(nextDiagnostic);
        setProposal(
          isCurrentDiagnosticProposal(nextProposal, nextDiagnostic?.id)
            ? nextProposal
            : null,
        );
        setCandidates(nextCandidates);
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

  async function run(action: () => Promise<void>) {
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

  function generateProposal() {
    if (!diagnostic) {
      return;
    }
    void run(async () => {
      setProposal(
        await createPlanningProposal({
          diagnostic_session_id: diagnostic.id,
          preview: true,
          provider_id: "local-deterministic",
          model_id: "planner-sim-v1",
        }),
      );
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
      setCandidates(await getSourceChangeCandidates(skillId, skillVersion));
    });
  }

  function beginEdit(unit: PlanningUnitResponse) {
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
    });
  }

  function setStatus(status: "saved_preview" | "rejected") {
    if (!proposal) {
      return;
    }
    void run(async () => {
      const updated = await updatePlanningStatus(proposal.id, { status });
      if (updated.status === "saved_preview") setSaved(true);
      setProposal(updated.status === "rejected" ? null : updated);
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
      setCandidates((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    });
  }

  if (busy && !diagnostic && !proposal) {
    return (
        <section className="panel loading-panel" role="status" aria-live="polite" aria-busy="true">
        <span className="loading-dot" aria-hidden="true" />
        正在加载学习计划…
      </section>
    );
  }

  return (
    <div className="learning-layout">
      <section className="learning-main">
        {saved && <div role="status" className="plan-toast">✓ 学习计划已保存</div>}
        {error ? (
          <StatusMessage tone="error" title="暂时无法完成操作">
            {error}
          </StatusMessage>
        ) : null}

        {!diagnostic ? (
          <section className="panel empty-state learning-empty">
            <span className="step-mark">01</span>
            <h2>先测一测基础</h2>
            <p>先回答几道题。完成诊断后，就能根据你的起点安排学习计划。</p>
            <Link className="primary-button" href="/diagnostic">
              开始诊断
            </Link>
          </section>
        ) : diagnostic.status === "active" ? (
          <section className="panel empty-state learning-empty">
            <span className="step-mark">02</span>
            <h2>诊断仍在进行</h2>
            <p>请先结束本次诊断，再生成学习计划。</p>
            <Link className="primary-button" href="/diagnostic">
              继续诊断
            </Link>
          </section>
        ) : null}

        {diagnostic?.status === "ended" && !proposal ? (
          <section className="panel empty-state learning-empty">
            <span className="step-mark">03</span>
            <h2>制定学习计划</h2>
            <p>
              计划会根据诊断结果在本机生成。系统无法判断文字回答是否正确，也不会据此认定你已掌握。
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

        <LearningExecutionPanel
          key={`${proposal?.id ?? "no-plan"}:${proposal?.updated_at ?? "none"}`}
          skillId={skillId}
          skillVersion={skillVersion}
        />

        <details className="lesson-fold"><summary>检查资料更新</summary>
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
              onClick={() => checkSources(false)}
            >
              检查更新
            </button>
            <button
              className="text-button"
              type="button"
              disabled={busy}
              onClick={() => checkSources(true)}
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
                  {item.source_title}：{item.error_message}。最近成功：
                  {item.last_success_at ?? "尚无成功记录"}
                </p>
              ))}
          </section>
        ) : null}

        </details>
        {proposal ? (
          <details className="lesson-fold plan-preview" key={proposal.status} open={proposal.status === "draft"}>
            <summary>{proposal.status === "draft" ? "调整学习计划" : "查看学习计划"} · {proposal.units.length} 个单元</summary>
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
                    <details className="lesson-fold"><summary>学习要求与参考资料</summary>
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
                    </details>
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
                  保存计划
                </button>
                <button
                  className="end-link"
                  type="button"
                  disabled={busy}
                  onClick={() => setStatus("rejected")}
                >
                  放弃计划
                </button>
              </div>
            ) : null}
          </details>
        ) : null}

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

      {candidates.some((item) => item.status === "pending") ? (
        <details className="lesson-fold"><summary>有资料更新待确认</summary>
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
        </details>
      ) : null}
    </div>
  );
}
