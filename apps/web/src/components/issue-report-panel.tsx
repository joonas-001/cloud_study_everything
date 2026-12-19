"use client";

import { useState } from "react";

import { StatusMessage } from "@/components/status-message";
import type {
  IssueReportPreviewRequest,
  IssueReportPreviewResponse,
} from "@/generated/api-schema";
import { messageForError, previewIssueReport } from "@/lib/api";

type OptionalField = IssueReportPreviewRequest["included_optional_fields"][number];

const OPTIONAL_FIELD_LABELS: Record<OptionalField, string> = {
  page_route: "页面路由",
  operation_type: "操作类型",
  skill_version: "精确技能版本",
  request_audit_id: "请求编号",
  reason_code: "错误编号",
  event_names: "相关操作",
  runner_details: "Runner 协议与运行时",
};
const DEFAULT_OPTIONAL_FIELDS: Array<OptionalField> = [
  "page_route",
  "operation_type",
  "runner_details",
];

export function IssueReportPanel() {
  const [reportType, setReportType] = useState<"bug" | "feature" | "content">("bug");
  const [pageRoute, setPageRoute] = useState("/settings");
  const [operationType, setOperationType] = useState("page_load");
  const [skillVersion, setSkillVersion] = useState("algorithm@0.3.0");
  const [auditId, setAuditId] = useState("");
  const [reasonCode, setReasonCode] = useState("");
  const [eventName, setEventName] = useState("");
  const [included, setIncluded] = useState<Array<OptionalField>>(DEFAULT_OPTIONAL_FIELDS);
  const [preview, setPreview] = useState<IssueReportPreviewResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const badAudit = !!auditId &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(auditId);
  const badReason = !!reasonCode &&
    !/^[a-z][a-z0-9_]{0,63}$/.test(reasonCode);

  const invalidAudit = included.includes("request_audit_id") && badAudit;
  const invalidReason = included.includes("reason_code") && badReason;

  function payloadFor(nextIncluded: Array<OptionalField>): IssueReportPreviewRequest {
    const has = (field: OptionalField) => nextIncluded.includes(field);
    return {
      report_type: reportType,
      included_optional_fields: nextIncluded,
      page_route: has("page_route") ? pageRoute : null,
      operation_type: has("operation_type") ? operationType : null,
      skill_version: has("skill_version") ? skillVersion : null,
      request_audit_id: has("request_audit_id") && auditId ? auditId : null,
      reason_code: has("reason_code") && reasonCode ? reasonCode : null,
      event_names: has("event_names") && eventName ? [eventName] : [],
    };
  }

  async function generate(nextIncluded = included) {
    if ((nextIncluded.includes("request_audit_id") && badAudit) || (nextIncluded.includes("reason_code") && badReason)) {
      setPreview(null);
      return;
    }
    setBusy(true);
    setError(null);
    setStatus(null);
    setCopied(false);
    try {
      setPreview(await previewIssueReport(payloadFor(nextIncluded)));
    } catch (reason: unknown) {
      setPreview(null);
      setError(messageForError(reason));
    } finally {
      setBusy(false);
    }
  }

  function invalidate() {
    setPreview(null);
    setError(null);
    setCopied(false);
    setStatus(null);
  }

  function toggleOptional(field: OptionalField, checked: boolean) {
    const next = checked
      ? [...included, field]
      : included.filter((item) => item !== field);
    setIncluded(next);
    if (preview) {
      void generate(next);
    } else {
      setCopied(false);
    }
  }

  async function copyPreview() {
    if (!preview) {
      return;
    }
    setError(null);
    setStatus(null);
    try {
      setBusy(true);
      await navigator.clipboard.writeText(preview.rendered_text);
      setCopied(true);
      setStatus("脱敏报告已复制。打开 GitHub 前请再检查一次剪贴板内容。");
    } catch {
      setCopied(false);
      setError("浏览器未允许写入剪贴板。报告仍保留在本地预览中，可手动选择复制。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel settings-section issue-report-panel">
      <header>
        <span className="eyebrow">问题反馈</span>
        <h2>报告问题</h2>
        <p>
          先预览将要复制的内容，可取消勾选不想公开的字段。系统不会自动提交、评论或上传附件。
        </p>
      </header>

      {error ? (
        <StatusMessage tone="error" title="未能生成或复制报告">
          {error}
          <button type="button" disabled={busy} className="text-button" onClick={() => void (preview ? copyPreview() : generate())}>重试</button>
        </StatusMessage>
      ) : null}
      {status ? <StatusMessage tone="success">{status}</StatusMessage> : null}

      <div className="issue-report-boundary" role="note">
        <strong>公开 Issue 禁止敏感正文</strong>
        <p>
          不得包含答案、代码、证据正文、凭据、身份、邮箱、私有地址、本地路径、完整日志、数据库、AI
          或市场正文、收入和账单。安全问题请勿发到公开页面。
        </p>
        <p>发现安全问题？请通过
          <a href="https://github.com/joonas-001/cloud_study_everything/security/advisories/new" target="_blank" rel="noreferrer">私下报告安全问题</a>。
          需你在 GitHub 亲自提交。如果私密入口未启用，请停止提交。
        </p>
      </div>

      <div className="settings-form issue-report-form" aria-busy={busy}>
        <div className="form-grid">
          <label>
            报告类型
            <select
              value={reportType}
              disabled={busy}
              onChange={(event) => {
                setReportType(event.target.value as typeof reportType);
                invalidate();
              }}
            >
              <option value="bug">缺陷报告</option>
              <option value="feature">功能或改进</option>
              <option value="content">内容或证据问题</option>
            </select>
          </label>
          <label>
            页面路由
            <select
              value={pageRoute}
              disabled={busy || !included.includes("page_route")}
              onChange={(event) => {
                setPageRoute(event.target.value);
                invalidate();
              }}
            >
              {["/", "/diagnostic", "/learning", "/evidence", "/goals", "/inbox", "/settings"].map(
                (route) => (
                  <option key={route} value={route}>
                    {route}
                  </option>
                ),
              )}
            </select>
          </label>
          <label>
            操作类型
            <select
              value={operationType}
              disabled={busy || !included.includes("operation_type")}
              onChange={(event) => {
                setOperationType(event.target.value);
                invalidate();
              }}
            >
              <option value="page_load">页面加载</option>
              <option value="save_settings">保存设置</option>
              <option value="diagnostic">基础测评</option>
              <option value="planning">学习计划</option>
              <option value="learning">学习任务</option>
              <option value="evidence">证据</option>
              <option value="runner">Runner</option>
              <option value="export">导出</option>
              <option value="notification">通知</option>
              <option value="managed_other">其他受管操作</option>
            </select>
          </label>
          <label>
            精确技能版本
            <select
              value={skillVersion}
              disabled={busy || !included.includes("skill_version")}
              onChange={(event) => {
                setSkillVersion(event.target.value);
                invalidate();
              }}
            >
              {["algorithm@0.3.0", "algorithm@0.2.2", "algorithm@0.2.1", "algorithm@0.2.0", "algorithm@0.1.0"].map(
                (version) => (
                  <option key={version} value={version}>
                    {version}
                  </option>
                ),
              )}
            </select>
          </label>
          <label>
            请求编号（选填）
            <input
              aria-invalid={invalidAudit} aria-describedby={invalidAudit ? "audit-error" : undefined}
              value={auditId}
              maxLength={36}
              disabled={busy || !included.includes("request_audit_id")}
              placeholder="xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx"
              onChange={(event) => {
                setAuditId(event.target.value.trim());
                invalidate();
              }}
            />
            {invalidAudit && <small id="audit-error" className="field-error" role="alert">错误 · 请粘贴完整的请求编号，或清空此项。</small>}
          </label>
          <label>
            错误编号（选填）
            <input
              aria-invalid={invalidReason} aria-describedby={invalidReason ? "reason-error" : undefined}
              value={reasonCode}
              maxLength={64}
              pattern="[a-z][a-z0-9_]{0,63}"
              disabled={busy || !included.includes("reason_code")}
              placeholder="粘贴已复制的错误编号"
              onChange={(event) => {
                setReasonCode(event.target.value.trim());
                invalidate();
              }}
            />
            {invalidReason && <small id="reason-error" className="field-error" role="alert">错误 · 请粘贴提示中的错误编号，或清空此项。</small>}
          </label>
          <label>
            相关操作（选填）
            <select
              value={eventName}
              disabled={busy || !included.includes("event_names")}
              onChange={(event) => {
                setEventName(event.target.value);
                invalidate();
              }}
            >
              <option value="">不加入事件</option>
              <option value="api_request_failed">接口请求失败</option>
              <option value="contract_validation_failed">返回内容不符合要求</option>
              <option value="database_revision_mismatch">数据库版本不匹配</option>
              <option value="learning_action_failed">学习操作未完成</option>
              <option value="runner_protocol_invalid">代码运行结果未通过检查</option>
              <option value="runner_unavailable">运行环境不可用</option>
              <option value="source_review_pending">资料待核对</option>
            </select>
          </label>
        </div>

        <fieldset className="issue-field-selector">
          <legend>可选字段：取消勾选即可从下一份预览删除</legend>
          {Object.entries(OPTIONAL_FIELD_LABELS).map(([key, label]) => (
            <label className="checkbox-row" key={key}>
              <input
                type="checkbox"
                checked={included.includes(key as OptionalField)}
                disabled={busy}
                onChange={(event) =>
                  toggleOptional(key as OptionalField, event.target.checked)
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>

        <button
          className={preview ? "text-button" : "primary-button"}
          type="button"
          disabled={busy || invalidAudit || invalidReason}
          onClick={() => void generate()}
        >
          {busy && !preview ? "正在生成…" : "预览脱敏报告"}
        </button>
      </div>

      {preview ? (
        <div className="issue-report-preview">
          <div className="section-heading-row">
            <div>
              <span className="eyebrow">仅预览</span>
              <h3>将复制的报告全文</h3>
            </div>
            <span className="status-chip status-chip--neutral">
              {preview.fields.length} 个允许列表字段
            </span>
          </div>
          <textarea
            aria-label="脱敏报告完整预览"
            readOnly
            rows={Math.min(18, preview.rendered_text.split("\n").length + 1)}
            value={preview.rendered_text}
          />
          <p className="field-hint">{preview.privacy_notice}</p>
          <p>打开 GitHub 只会进入公开反馈表单。请再次检查、粘贴内容并亲自提交。</p>
          <div className="answer-actions">
            <button
              className="primary-button"
              type="button"
              disabled={busy}
              onClick={() => void copyPreview()}
            >
              复制脱敏报告
            </button>
            {copied ? (
              <a
                className="secondary-link"
                href={preview.submission_url}
                target="_blank"
                rel="noreferrer"
              >
                由我打开 GitHub 并检查
              </a>
            ) : (
              <button className="text-button" type="button" disabled>
                由我打开 GitHub 并检查
              </button>
            )}
          </div>
          {!copied ? <small>先复制并检查报告，GitHub 入口才会启用。</small> : null}
        </div>
      ) : null}
    </section>
  );
}
