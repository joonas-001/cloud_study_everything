"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { StatusMessage } from "@/components/status-message";
import type {
  DiagnosticAnswerResponse,
  DiagnosticSessionResponse,
  PrivacySettingsResponse,
} from "@/generated/api-schema";
import {
  correctDiagnosticAnswer,
  createDiagnosticSession,
  endDiagnosticSession,
  getActiveDiagnosticSession,
  getPrivacySettings,
  messageForError,
  submitDiagnosticAnswer,
  updatePrivacySettings,
} from "@/lib/api";

const SKILL_ID = "algorithm";
const SKILL_VERSION = "0.2.2";

type ResponseKind = "answered" | "skipped" | "uncertain";

function responseLabel(answer: DiagnosticAnswerResponse): string {
  if (answer.response_kind === "skipped") {
    return "已跳过";
  }
  if (answer.response_kind === "uncertain") {
    return "不确定";
  }
  const option = (
    answer.options as Array<{ value: string; label: string }>
  ).find((item) => item.value === answer.content);
  return option?.label ?? answer.content ?? "已回答";
}

function endReasonLabel(reason: string | null): string {
  switch (reason) {
    case "inactivity_timeout":
      return "连续无操作超时";
    case "diagnostic_time_limit":
      return "达到诊断时间上限";
    case "diagnostic_question_limit":
      return "达到诊断题量上限";
    case "diagnostic_complete":
      return "已了解你的基础情况";
    case "user_ended":
      return "由你主动结束";
    default:
      return reason ?? "测评已结束";
  }
}

export function DiagnosticInterview() {
  const [privacy, setPrivacy] = useState<PrivacySettingsResponse | null>(null);
  const [session, setSession] = useState<DiagnosticSessionResponse | null>(null);
  const [answer, setAnswer] = useState("");
  const [correction, setCorrection] = useState<DiagnosticAnswerResponse | null>(
    null,
  );
  const [correctionKind, setCorrectionKind] =
    useState<ResponseKind>("answered");
  const [correctionText, setCorrectionText] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getPrivacySettings(),
      getActiveDiagnosticSession(SKILL_ID, SKILL_VERSION),
    ])
      .then(([nextPrivacy, nextSession]) => {
        if (active) {
          setPrivacy(nextPrivacy);
          setSession(nextSession);
        }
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
  }, []);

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

  function startSession() {
    void run(async () => {
      const created = await createDiagnosticSession({
        skill_id: SKILL_ID,
        skill_version: SKILL_VERSION,
        preview: true,
        provider_id: "local-deterministic",
        model_id: "diagnostic-v1",
        credential_reference: null,
        external_ai_consent: false,
      });
      setSession(created);
    });
  }

  function toggleExternalAi(enabled: boolean) {
    void run(async () => {
      const updated = await updatePrivacySettings({
        external_ai_enabled: enabled,
      });
      setPrivacy(updated);
      setSession((current) =>
        current ? { ...current, external_ai_enabled: enabled } : current,
      );
    });
  }

  function submit(kind: ResponseKind) {
    if (!session?.current_question) {
      return;
    }
    void run(async () => {
      const updated = await submitDiagnosticAnswer(session.id, {
        question_id: session.current_question!.id,
        response_kind: kind,
        content: kind === "answered" ? answer : null,
      });
      setSession(updated);
      setAnswer("");
    });
  }

  function beginCorrection(item: DiagnosticAnswerResponse) {
    setCorrection(item);
    setCorrectionKind(item.response_kind);
    setCorrectionText(item.content ?? "");
  }

  function saveCorrection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !correction) {
      return;
    }
    void run(async () => {
      const updated = await correctDiagnosticAnswer(
        session.id,
        correction.question_id,
        {
          response_kind: correctionKind,
          content: correctionKind === "answered" ? correctionText : null,
        },
      );
      setSession(updated);
      setCorrection(null);
      setCorrectionText("");
    });
  }

  function endSession() {
    if (!session) {
      return;
    }
    void run(async () => {
      setSession(await endDiagnosticSession(session.id));
    });
  }

  if (busy && !privacy && !session) {
    return (
      <section className="panel loading-panel" role="status" aria-live="polite" aria-busy="true">
        <span className="loading-dot" aria-hidden="true" />
        正在加载题目…
      </section>
    );
  }

  return (
    <div className="diagnostic-layout">
      <aside className="control-rail" aria-label="诊断配置">
        <div className="eyebrow">算法</div>
        <h2>基础测评</h2>
        <p className="muted">
          先了解你的基础，已经熟悉的内容可以少学一点。
        </p>

        <dl className="facts">

          <div>
            <dt>超时规则</dt>
            <dd>{privacy?.inactivity_timeout_minutes ?? 120} 分钟无操作</dd>
          </div>
          {session?.limits ? (
            <>
              <div>
                <dt>诊断上限</dt>
                <dd>
                  {session.limits.question_max} 题 / {session.limits.minutes_max} 分钟
                </dd>
              </div>

            </>
          ) : null}
        </dl>

        <div className="privacy-setting">
          <div>
            <strong>允许外部 AI</strong>
            <p>此开关影响其他功能。本次测评不会把回答发给 AI。</p>
          </div>
          <button
            className="switch"
            type="button"
            role="switch"
            aria-checked={privacy?.external_ai_enabled ?? false}
            aria-label="允许外部 AI"
            disabled={busy || !privacy}
            onClick={() =>
              toggleExternalAi(!(privacy?.external_ai_enabled ?? false))
            }
          >
            <span />
          </button>
        </div>
      </aside>

      <section className="panel interview-panel" aria-live="polite">
        {error ? (
          <StatusMessage tone="error" title="暂时无法继续">
            {error}
          </StatusMessage>
        ) : null}

        {!session ? (
          <div className="empty-state">
            <span className="step-mark">01</span>
            <h2>从真实基础开始</h2>
            <p>
              系统会说明每个问题的原因，并根据回答选择后续问题。你可以跳过、标记不确定，也可以随时修正。
            </p>
            <button
              className="primary-button"
              type="button"
              disabled={busy}
              onClick={startSession}
            >
              开始测评
            </button>
          </div>
        ) : (
          <>
            <header className="session-header">
              <div>
                <span className="preview-badge">回答不会发送给 AI</span>
                <h2>
                  {session.status === "active" ? "基础诊断" : "本次诊断已结束"}
                </h2>
              </div>
              <span className="answer-count">
                已记录 {session.answers.filter((item) => item.on_current_path).length} 项
              </span>
            </header>

            {session.diagnostic_mode === "deterministic_adaptive" &&
            session.decision ? (
              <details className="lesson-fold"><summary>为什么问这些问题？</summary>


                <p>{session.decision.explanation}</p>
                <dl className="facts">
                  <div>
                    <dt>已用题量</dt>
                    <dd>
                      {session.decision.question_count} / {session.limits?.question_max ?? "—"}
                    </dd>
                  </div>
                  <div>
                    <dt>估算答题时间</dt>
                    <dd>{session.decision.estimated_minutes} 分钟</dd>
                  </div>
                  <div>
                    <dt>可继续</dt>
                    <dd>
                      {
                        session.capability_states.filter(
                          (item) => item.status === "ready",
                        ).length
                      }
                    </dd>
                  </div>
                  <div>
                    <dt>需要复习 / 暂不确定</dt>
                    <dd>
                      {
                        session.capability_states.filter(
                          (item) => item.status === "remediation_required",
                        ).length
                      }{" "}
                      /{" "}
                      {
                        session.capability_states.filter(
                          (item) => item.status === "inconclusive",
                        ).length
                      }
                    </dd>
                  </div>
                </dl>
                <p className="muted">
                  结果仅用于安排后续学习。
                </p>
              </details>
            ) : null}

            {session.status === "active" && session.current_question ? (
              <div className="question-block">
                <p className="question-reason">
                  <span>
                    {session.diagnostic_mode === "deterministic_adaptive"
                      ? "为什么现在问"
                      : "为什么问"}
                  </span>
                  {session.current_question.selection_explanation ??
                    session.current_question.reason}
                </p>
                {session.current_question.selection_explanation ? (
                  <p className="muted">能力范围：{session.current_question.reason}</p>
                ) : null}
                <h3>{session.current_question.prompt}</h3>
                {session.current_question.response_type === "code_text" ? (
                  <p className="code-warning">
                    代码只保存为文字，不会运行。
                  </p>
                ) : null}
                <label className="answer-label" htmlFor="diagnostic-answer">
                  你的回答
                </label>
                {session.current_question.response_type === "single_choice" ? (
                  <select
                    id="diagnostic-answer"
                    value={answer}
                    disabled={busy}
                    onChange={(event) => setAnswer(event.target.value)}
                  >
                    <option value="">请选择最接近实际情况的一项</option>
                    {(
                      session.current_question.options as Array<{
                        value: string;
                        label: string;
                      }>
                    ).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <textarea
                    id="diagnostic-answer"
                    value={answer}
                    disabled={busy}
                    placeholder="按你的实际情况回答即可；不知道时可以选择“不确定”。"
                    onChange={(event) => setAnswer(event.target.value)}
                  />
                )}
                <div className="answer-actions">
                  <button
                    className="primary-button"
                    type="button"
                    disabled={busy || answer.trim().length === 0}
                    onClick={() => submit("answered")}
                  >
                    保存并继续
                  </button>
                  <button
                    className="text-button"
                    type="button"
                    disabled={busy}
                    onClick={() => submit("uncertain")}
                  >
                    不确定
                  </button>
                  <button
                    className="text-button"
                    type="button"
                    disabled={busy}
                    onClick={() => submit("skipped")}
                  >
                    跳过
                  </button>
                </div>
              </div>
            ) : null}

            {session.status === "active" && session.ready_to_end ? (
              <div className="completion-card">
                <span className="step-mark">✓</span>
                <h3>已经答完了</h3>
                <p>
                  结束前可以修改答案。结束后只能查看。
                </p>
                <button
                  className="primary-button"
                  type="button"
                  disabled={busy}
                  onClick={endSession}
                >
                  结束基础测评
                </button>
              </div>
            ) : null}

            {session.status !== "active" ? (
              <div className="completion-card">
                <span className="step-mark">✓</span>
                <h3>回答已保存</h3>
                <p>
                  结束原因：{endReasonLabel(session.end_reason)}
                  。下一步可以根据回答制定学习计划。
                </p>
                <a className="primary-button" href="/learning">
                  进入我的学习
                </a>
              </div>
            ) : null}

            {session.answers.length > 0 ? (
              <section className="answer-history" aria-label="已记录回答">
                <h3>回答记录</h3>
                <ol>
                  {session.answers.map((item, index) => (
                    <li
                      className={item.on_current_path ? "" : "off-path"}
                      key={item.id}
                    >
                      <div>
                        <span>第 {index + 1} 条回答</span>
                        <p>{responseLabel(item)}</p>
                        {!item.on_current_path ? (
                          <small>修改答案后，这条回答已不再影响选题。</small>
                        ) : null}
                      </div>
                      {session.status === "active" ? (
                        <button
                          className="text-button"
                          type="button"
                          disabled={busy}
                          onClick={() => beginCorrection(item)}
                        >
                          修正
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}

            {correction && session.status === "active" ? (
              <form className="correction-form" onSubmit={saveCorrection}>
                <div>
                  <span className="eyebrow">修正回答</span>
                  <h3>{correction.question_id}</h3>
                </div>
                <label>
                  回答状态
                  <select
                    value={correctionKind}
                    disabled={busy}
                    onChange={(event) =>
                      setCorrectionKind(event.target.value as ResponseKind)
                    }
                  >
                    <option value="answered">已回答</option>
                    <option value="uncertain">不确定</option>
                    <option value="skipped">跳过</option>
                  </select>
                </label>
                {correctionKind === "answered" &&
                correction.response_type === "single_choice" ? (
                  <label>
                    新回答
                    <select
                      value={correctionText}
                      disabled={busy}
                      onChange={(event) =>
                        setCorrectionText(event.target.value)
                      }
                    >
                      <option value="">请选择</option>
                      {(
                        correction.options as Array<{
                          value: string;
                          label: string;
                        }>
                      ).map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : correctionKind === "answered" ? (
                  <label>
                    新回答
                    <textarea
                      value={correctionText}
                      disabled={busy}
                      onChange={(event) => setCorrectionText(event.target.value)}
                    />
                  </label>
                ) : null}
                <div className="answer-actions">
                  <button
                    className="primary-button"
                    type="submit"
                    disabled={
                      busy ||
                      (correctionKind === "answered" &&
                        correctionText.trim().length === 0)
                    }
                  >
                    保存修正
                  </button>
                  <button
                    className="text-button"
                    type="button"
                    disabled={busy}
                    onClick={() => setCorrection(null)}
                  >
                    取消
                  </button>
                </div>
              </form>
            ) : null}

            {session.status === "active" && !session.ready_to_end ? (
              <button
                className="end-link"
                type="button"
                disabled={busy}
                onClick={endSession}
              >
                提前结束测评
              </button>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}
