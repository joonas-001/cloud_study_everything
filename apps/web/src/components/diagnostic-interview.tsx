"use client";

import { SectionChoice, SectionGroup } from "./section-group";
import { ModalDialog } from "./modal-dialog";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { SaveToast, StatusMessage } from "@/components/status-message";
import type {
  DiagnosticAnswerResponse,
  DiagnosticSessionResponse,
} from "@/generated/api-schema";
import {
  correctDiagnosticAnswer,
  createDiagnosticSession,
  endDiagnosticSession,
  getLatestDiagnosticSession,
  messageForError,
  submitDiagnosticAnswer,
} from "@/lib/api";

const SKILL_ID = "algorithm";
const SKILL_VERSION = "0.2.2";

type ResponseKind = DiagnosticAnswerResponse["response_kind"];

function responseLabel(answer: DiagnosticAnswerResponse): string {
  if (answer.response_kind === "skipped") return "已跳过";
  if (answer.response_kind === "uncertain") return "不确定";
  const option = (answer.options as Array<{ value: string; label: string }>)
    .find((item) => item.value === answer.content);
  return option?.label ?? answer.content ?? "已回答";
}

function endReasonLabel(reason: string | null): string {
  switch (reason) {
    case "inactivity_timeout":
      return "连续无操作超时";
    case "diagnostic_time_limit":
      return "已到基础测评的时间上限";
    case "diagnostic_question_limit":
      return "已到基础测评的题量上限";
    case "diagnostic_complete":
      return "已完成本轮问题";
    case "user_ended":
      return "由你主动结束";
    default:
      return "暂无记录";
  }
}

function AnswerField({ item, value, onChange, disabled, id }: {
  item: Pick<DiagnosticAnswerResponse, "response_type" | "options">;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  id: string;
}) {
  return item.response_type === "single_choice" ? (
    <select id={id} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
      <option value="">请选择一项</option>
      {(item.options as Array<{ value: string; label: string }>).map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  ) : (
    <textarea id={id} value={value} disabled={disabled} rows={3}
      aria-describedby={item.response_type === "code_text" ? id + "-code" : undefined}
      spellCheck={item.response_type !== "code_text"}
      onChange={(event) => onChange(event.target.value)} />
  );
}

export function DiagnosticInterview() {
  const [session, setSession] = useState<DiagnosticSessionResponse | null>(null);
  const [answering, setAnswering] = useState(false);
  const [answer, setAnswer] = useState("");
  const [correction, setCorrection] = useState<DiagnosticAnswerResponse | null>(null);
  const [correctionKind, setCorrectionKind] = useState<ResponseKind>("answered");
  const [correctionText, setCorrectionText] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endDialog = useRef<HTMLDialogElement>(null);
  const answerControls = useRef<HTMLDivElement>(null);
  const questionTitle = useRef<HTMLHeadingElement>(null);
  const correctionTitle = useRef<HTMLHeadingElement>(null);
  const active = session?.status === "active";
  const question = active && answering ? session.current_question : null;
  const questionId = question?.id;

  useEffect(() => {
    const controller = new AbortController();
    getLatestDiagnosticSession(SKILL_ID, SKILL_VERSION, controller.signal)
      .then((latest) => {
        if (!controller.signal.aborted) setSession(latest);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        setError(messageForError(reason));
        setLoadFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [loadAttempt]);

  useEffect(() => {
    correctionTitle.current?.focus();
  }, [correction?.id]);

  useEffect(() => {
    if (!questionId) return;
    questionTitle.current?.focus();
    const controls = answerControls.current;
    const viewport = window.visualViewport;
    if (!controls || !viewport) return;

    let availableHeight = 0;
    let frame = 0;
    const updateViewport = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const keyboardOpen =
          window.matchMedia("(max-width: 760px)").matches &&
          document.activeElement instanceof HTMLTextAreaElement &&
          controls.contains(document.activeElement) &&
          Math.max(window.innerHeight, availableHeight) - viewport.height > 100;
        if (!keyboardOpen) {
          delete controls.dataset.keyboardOpen;
          return;
        }

        controls.dataset.keyboardOpen = "true";
        const bounds = controls.getBoundingClientRect();
        const top = viewport.offsetTop + 8;
        const bottom = viewport.offsetTop + viewport.height - 8;
        if (bounds.bottom > bottom) {
          window.scrollBy({ top: bounds.bottom - bottom, behavior: "instant" });
        } else if (bounds.top < top && bounds.height <= bottom - top) {
          window.scrollBy({ top: bounds.top - top, behavior: "instant" });
        }
      });
    };
    const rememberHeight = () => {
      availableHeight = window.innerHeight;
      updateViewport();
    };
    controls.addEventListener("focusin", rememberHeight);
    controls.addEventListener("focusout", updateViewport);
    viewport.addEventListener("resize", updateViewport);
    return () => {
      cancelAnimationFrame(frame);
      controls.removeEventListener("focusin", rememberHeight);
      controls.removeEventListener("focusout", updateViewport);
      viewport.removeEventListener("resize", updateViewport);
      delete controls.dataset.keyboardOpen;
    };
  }, [questionId]);

  async function run(action: () => Promise<void>) {
    if (busy) return;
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
      setAnswering(true);
    });
  }

  function submit(kind: ResponseKind) {
    if (!session || !question || (kind === "answered" && !answer.trim())) return;
    void run(async () => {
      setSession(await submitDiagnosticAnswer(session.id, {
        question_id: question.id,
        response_kind: kind,
        content: kind === "answered" ? answer : null,
      }));
      setAnswer("");
    });
  }

  const [corrected, setCorrected] = useState(false);
  function beginCorrection(item: DiagnosticAnswerResponse) {
    setError(null);
    setCorrected(false);
    setCorrection(item);
    setCorrectionKind(item.response_kind);
    setCorrectionText(item.content ?? "");
  }

  function saveCorrection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session || !correction) return;
    void run(async () => {
      const updated = await correctDiagnosticAnswer(session.id, correction.question_id, {
        response_kind: correctionKind,
        content: correctionKind === "answered" ? correctionText : null,
      });
      if (updated.current_question?.id !== session.current_question?.id) setAnswer("");
      setSession(updated);
      setCorrection(null);
      setCorrectionText("");
      setCorrected(updated.answers.some(item => item.question_id === correction.question_id &&
        item.response_kind === correctionKind && (correctionKind !== "answered" || item.content?.trim() === correctionText.trim())));
    });
  }

  function endSession() {
    if (!active || !session) return;
    void run(async () => {
      const updated = await endDiagnosticSession(session.id);
      endDialog.current?.close();
      setConfirmingEnd(false);
      setSession(updated);
      setAnswering(false);
      setAnswer("");
      setCorrection(null);
    });
  }

  function confirmEnd() {
    setError(null);
    setConfirmingEnd(true);
    endDialog.current?.showModal();
  }

  if (loading) {
    return (
      <section className="panel loading-panel" role="status" aria-busy="true">正在读取基础测评记录…</section>
    );
  }

  if (loadFailed) {
    return (
      <StatusMessage tone="error" title="无法读取基础测评记录">
        {error}
        <button type="button" className="primary-button" onClick={() => {
          setError(null);
          setLoadFailed(false);
          setLoading(true);
          setLoadAttempt((previous) => previous + 1);
        }}>重试</button>
      </StatusMessage>
    );
  }

  const answeredCount = session?.answers.filter(
    (item) => item.on_current_path && item.response_kind === "answered",
  ).length ?? 0;

  return (
    <section className="interview-panel diagnostic-interview" aria-label="基础测评流程">
      {error && !confirmingEnd ? (
        <StatusMessage tone="error" title="暂时无法继续">{error}</StatusMessage>
      ) : null}
      <SectionGroup persistent resetKey={session}>
        <SectionChoice className="diagnostic-current" label={session && !active ? "测评结果" : "基础测评"}>

      <p>回答不会发送给 AI</p>
      {corrected && <SaveToast>修正后的回答已保存。</SaveToast>}
      {session ? <p className="answer-count" role="status">已答 {answeredCount} 题</p> : null}

      {!session || (active && !answering) ? (
        <div className="diagnostic-entry">
          <p>{session
            ? "已保存的回答会保留，可以从上次停下的地方继续。"
            : "系统会根据你的回答选择后续问题。遇到不会的题可以标记不确定或跳过。"}</p>
          <button className="primary-button" type="button" disabled={busy}
            onClick={session ? () => setAnswering(true) : startSession}>
            {session ? "继续测评" : "开始测评"}
          </button>
        </div>
      ) : null}

      {question ? (
        <>
          <form className="question-block" onSubmit={(event) => {
            event.preventDefault();
            submit("answered");
          }}>
            <h2 ref={questionTitle} tabIndex={-1}>{question.prompt}</h2>
            {question.response_type === "code_text" ? (
              <p id="diagnostic-answer-code" className="code-warning">代码只保存为文字，不会运行。</p>
            ) : null}
            <div className="diagnostic-answer-controls" ref={answerControls}>
              <label className="answer-label" htmlFor="diagnostic-answer">你的回答</label>
              <AnswerField item={question} value={answer} onChange={setAnswer} disabled={busy} id="diagnostic-answer" />
              <button className="primary-button" type="submit" disabled={busy || !answer.trim()}>
                下一题
              </button>
            </div>
          </form>
          <div className="diagnostic-alternatives">
            <button className="text-button" type="button" disabled={busy} onClick={() => submit("uncertain")}>不确定</button>
            <button className="text-button" type="button" disabled={busy} onClick={() => submit("skipped")}>跳过</button>
          </div>
        </>
      ) : null}

      {active && answering && session.ready_to_end ? (
        <div className="completion-card">
          <h2>已经答完了</h2>
          <p>结束前可以修改答案。结束后只能查看。</p>
          <button className="primary-button" type="button" disabled={busy} onClick={confirmEnd}>结束测评</button>
        </div>
      ) : null}

      {session && !active ? (
        <div className="completion-card">
          <h2>{session.status === "failed" ? "基础测评未完成" : "基础测评已结束"}</h2>
          <p>结束原因：{endReasonLabel(session.end_reason)}。结束后只能查看。{session.status === "ended" ? "下一步可以根据回答制定学习计划。" : "请先核对基础测评记录。"}</p>
          <Link className="primary-button" href="/learning">进入学习</Link>
          <button className="text-button" type="button" disabled={busy} onClick={startSession}>重新测评</button>
        </div>
      ) : null}

      {active && answering ? (
        <>
          {!session.ready_to_end ? (
            <button className="end-link" type="button" disabled={busy} onClick={confirmEnd}>提前结束测评</button>
          ) : null}
          <ModalDialog className="home-popup" ref={endDialog} aria-labelledby="diagnostic-end-title"
            onClose={() => { setConfirmingEnd(false); setError(null); }}
            onCancel={(event) => { if (busy) event.preventDefault(); }}>
            <h2 id="diagnostic-end-title">结束测评？</h2>
            <p>结束后只能查看，不能继续作答或修改。已提交的回答会保留。</p>
            {error ? <StatusMessage tone="error" title="结束失败">{error}</StatusMessage> : null}
            <div className="answer-actions">
              <button className="text-button" type="button" disabled={busy}
                onClick={() => endDialog.current?.close()}>继续答题</button>
              <button className="primary-button" type="button" disabled={busy}
                onClick={endSession}>确认结束测评</button>
            </div>
          </ModalDialog>
        </>
      ) : null}
        </SectionChoice>
      {question && (
          <SectionChoice className="lesson-fold" key={question.id} label="为什么问这题">
            <p>{question.selection_explanation ?? question.reason}</p>
          </SectionChoice>
      )}
      {session && session.answers.length > 0 ? (
        <SectionChoice className="answer-history lesson-fold" onCollapse={() => setCorrection(null)} label="查看之前的回答">
          <ol>
            {session.answers.map((item, index) => (
              <li className={item.on_current_path ? "" : "off-path"} key={item.id}>
                <div>
                  <span>第 {index + 1} 条回答</span>
                  <p>{responseLabel(item)}</p>
                  {!item.on_current_path ? <small>修改答案后，这条回答已不再影响选题。</small> : null}
                </div>
                {active && answering ? (
                  <button className="text-button" type="button" disabled={busy}
                    onClick={() => beginCorrection(item)}>修正</button>
                ) : null}
              </li>
            ))}
          </ol>
          {correction && active ? (
            <form className="correction-form" onSubmit={saveCorrection}>
              <h3 ref={correctionTitle} tabIndex={-1}>
                修正第 {session.answers.findIndex((item) => item.id === correction.id) + 1} 条回答
              </h3>
              <p>保存修正后，后面的问题可能变化。如果当前题被替换，未提交的输入不会保留。</p>
              <label>
                回答状态
                <select value={correctionKind} disabled={busy} onChange={(event) =>
                  setCorrectionKind(event.target.value as ResponseKind)}>
                  <option value="answered">已回答</option>
                  <option value="uncertain">不确定</option>
                  <option value="skipped">跳过</option>
                </select>
              </label>
              {correctionKind === "answered" ? (
                <>
                  <label htmlFor="corrected-answer">新回答</label>
                  {correction.response_type === "code_text" ? (
                    <p id="corrected-answer-code" className="code-warning">代码只保存为文字，不会运行。</p>
                  ) : null}
                  <AnswerField item={correction} value={correctionText} onChange={setCorrectionText}
                    disabled={busy} id="corrected-answer" />
                </>
              ) : null}
              <div className="answer-actions">
                <button className="primary-button" type="submit"
                  disabled={busy || (correctionKind === "answered" && !correctionText.trim())}>保存修正</button>
                <button className="text-button" type="button" disabled={busy} onClick={() => setCorrection(null)}>取消</button>
              </div>
            </form>
          ) : null}
        </SectionChoice>
      ) : null}
      </SectionGroup>
    </section>
  );
}
