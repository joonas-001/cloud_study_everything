"use client";

import { PillBar } from "./pill-bar";
import { SectionChoice } from "./section-group";
import { ModalDialog } from "./modal-dialog";
import { SectionVisible, usePageRead } from "./page-read";
import Link from "next/link";
import { useId, useEffect, useRef, useState } from "react";
import type { FormEvent, ComponentProps } from "react";

import { testEmailFeedback } from "@/lib/inbox";
import { IssueReportPanel } from "@/components/issue-report-panel";
import { SaveToast, StatusMessage } from "@/components/status-message";
import type {
  AiProviderProfileResponse,
  AiProviderResponse,
  NotificationPreferenceResponse,
} from "@/generated/api-schema";
import {
  createAiProviderProfile,
  getAiProviderProfiles,
  getAiProviders,
  getDeploymentStatus,
  getRunnerAvailability,
  getNotificationPreferences,
  getPrivacySettings,
  messageForError,
  sendTestEmail,
  updateNotificationPreferences,
  updatePrivacySettings,
} from "@/lib/api";

function ExternalAiSetting() {
  const source = usePageRead(["external-ai"], getPrivacySettings);
  const [override, setEnabled] = useState<boolean>();
  const enabled = override ?? source.data?.external_ai_enabled ?? null;
  const [saving, setBusy] = useState(false);
  const busy = saving || source.loading;
  const [failure, setError] = useState<string | null>(null);
  const error = failure ?? source.error;

  async function toggle() {
    if (busy || enabled === null) return;
    setBusy(true);
    setError(null);
    try {
      const settings = await updatePrivacySettings({ external_ai_enabled: !enabled });
      if (settings.external_ai_enabled !== !enabled) throw new Error();
      setEnabled(settings.external_ai_enabled);
    } catch (reason: unknown) {
      setError(messageForError(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="privacy-setting" aria-busy={busy}>
        <div>
          <strong>允许外部 AI</strong>
          {enabled !== null && <span> · {enabled ? "已开启" : "已关闭"}</span>}
          <p id="external-ai-effect">关闭后停止向外部 AI 发送新请求，基础测评和本地练习仍可使用。开启只允许后续申请调用，不会立即发送资料或扣费。</p>
        </div>
        {enabled !== null ? (
          <button className="switch" type="button" role="switch" aria-checked={enabled}
            aria-label="允许外部 AI" aria-describedby="external-ai-effect" disabled={busy}
            onClick={() => void toggle()}><span /></button>
        ) : busy ? <span role="status">正在读取设置…</span> : (
          <button className="text-button" type="button" onClick={() => {
            setError(null);
            source.retry();
          }}>重试</button>
        )}
      </div>
      {error ? <StatusMessage tone="error" title={enabled === null ? "无法读取外部 AI 设置" : "外部 AI 设置未保存"}>{error}</StatusMessage> : null}
    </>
  );
}

type EmailForm = {
  emailEnabled: boolean;
  emailActionRequired: boolean;
  emailWarning: boolean;
  emailDelayMinutes: number;
  recipientEmail: string;
  senderEmail: string;
  smtpHost: string;
  smtpPort: number;
  smtpUsername: string;
  smtpSecurity: "starttls" | "ssl";
  smtpPassword: string;
};


function emailFields(nextPreferences: Awaited<ReturnType<typeof getNotificationPreferences>>): EmailForm {
  return {
    emailEnabled: nextPreferences.email_enabled,
    emailActionRequired: nextPreferences.email_action_required,
    emailWarning: nextPreferences.email_warning,
    emailDelayMinutes: nextPreferences.email_delay_minutes,
    recipientEmail: nextPreferences.recipient_email ?? "",
    senderEmail: nextPreferences.sender_email ?? "",
    smtpHost: nextPreferences.smtp_host ?? "",
    smtpPort: nextPreferences.smtp_port ?? 587,
    smtpUsername: nextPreferences.smtp_username ?? "",
    smtpSecurity: nextPreferences.smtp_security,
    smtpPassword: "",
  };
}


function LoadState({ error, retry }: { error: string | null | undefined; retry: () => void }) {
  return error ? (
    <StatusMessage tone="error" title="设置加载失败">
      {error} <button type="button" className="text-button" onClick={retry}>重试</button>
    </StatusMessage>
  ) : <p role="status">正在读取设置…</p>;
}

function useSave() {
  const writing = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [action, setAction] = useState<"load" | "email" | "test" | "model">("load");
  const [tone, setTone] = useState<"success" | "info" | "warning" | "error">("success");
  const [status, setStatus] = useState<string | null>(null);

  async function run(kind: "email" | "test" | "model", action: () => Promise<void>) {
    if (writing.current) return;
    writing.current = true;
    setAction(kind);
    setTone("success");
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      await action();
    } catch (reason: unknown) {
      setError(messageForError(reason));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  return { busy, action, error, setError, tone, setTone, status, setStatus, run };
}

function EmailSettings() {
  const source = usePageRead(["getNotificationPreferences"], getNotificationPreferences);
  if (!source.data) return <LoadState {...source} />;
  return <EmailFormView initial={source.data} />;
}

function EmailFormView({ initial }: { initial: NotificationPreferenceResponse }) {
  const [preferences, setPreferences] = useState(initial);
  const [emailForm, setEmailForm] = useState(() => emailFields(initial));
  const [emailChanged, setEmailChanged] = useState(false);
  const { run, busy, status, setStatus, error, setError, tone, setTone, action } = useSave();

  const mailDialog = useRef<HTMLDialogElement>(null);
  function saveEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run("email", async () => {
      const fields = !emailForm.emailEnabled
        ? { ...emailFields(preferences), emailEnabled: false }
        : emailForm;
      const updated = await updateNotificationPreferences({
        email_enabled: fields.emailEnabled,
        email_action_required: fields.emailActionRequired,
        email_warning: fields.emailWarning,
        email_delay_minutes: fields.emailDelayMinutes,
        recipient_email: fields.recipientEmail || null,
        sender_email: fields.senderEmail || null,
        smtp_host: fields.smtpHost || null,
        smtp_port: fields.smtpPort || null,
        smtp_username: fields.smtpUsername || null,
        smtp_security: fields.smtpSecurity,
        smtp_password: fields.smtpPassword || null,
      });
      if (updated.email_enabled !== fields.emailEnabled || (fields.emailEnabled &&
        (updated.recipient_email !== fields.recipientEmail || updated.sender_email !== fields.senderEmail ||
          updated.smtp_host !== fields.smtpHost || updated.smtp_port !== fields.smtpPort ||
          updated.smtp_username !== fields.smtpUsername || updated.smtp_security !== fields.smtpSecurity ||
          updated.email_delay_minutes !== fields.emailDelayMinutes || updated.email_warning !== fields.emailWarning ||
          updated.email_action_required !== fields.emailActionRequired || !updated.credential_reference))) throw new Error();
      setPreferences(updated);
      setEmailChanged(false);
      if (fields.emailEnabled) setEmailForm(emailFields(updated));
      setStatus(fields.emailEnabled ? "邮件设置已保存。" : "邮件提醒已关闭，已保存的邮箱配置未更改。");
    });
  }

  function testEmail() {
    if (busy || emailChanged || !emailForm.emailEnabled || !preferences.email_enabled) return;
    void run("test", async () => {
      const notification = await sendTestEmail();
      const feedback = testEmailFeedback(notification.email_status);
      setTone(feedback.tone);
      setStatus(feedback.text);
    });
  }

  return (
      <section className="panel settings-section">
        <header>
          <h2>邮件提醒</h2>
          <p>
            保存设置不会发送测试邮件。测试邮件只发给已保存的收件邮箱。关闭提醒时只保存关闭状态，仍可查看站内通知。
          </p>
        </header>
        <form className="settings-form" aria-busy={busy} onChange={() => { setEmailChanged(true); setStatus(null); setError(null); }} onSubmit={saveEmail}>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={emailForm.emailEnabled}
              disabled={busy}
              onChange={(event) =>
                setEmailForm({
                  ...emailForm,
                  emailEnabled: event.target.checked,
                })
              }
            />
            <span>
              <strong>开启邮件提醒</strong>
              <small>仅在网站运行时发送邮件。</small>
            </span>
          </label>
          {emailForm.emailEnabled && (
            <>
              <p className="field-hint">重要通知立即发送。其他提醒会延迟发送，期间已读的消息不再发邮件。</p>
              <div className="form-grid">
                <label>
                  收件邮箱
                  <SettingsInput required
                    type="email"
                    value={emailForm.recipientEmail}
                    disabled={busy}
                    onChange={(event) =>
                      setEmailForm({
                        ...emailForm,
                        recipientEmail: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  发件邮箱
                  <SettingsInput required
                    type="email"
                    value={emailForm.senderEmail}
                    disabled={busy}
                    onChange={(event) =>
                      setEmailForm({
                        ...emailForm,
                        senderEmail: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  发件服务器（SMTP）
                  <SettingsInput required
                    value={emailForm.smtpHost}
                    disabled={busy}
                    onChange={(event) =>
                      setEmailForm({ ...emailForm, smtpHost: event.target.value })
                    }
                  />
                </label>
                <label>
                  SMTP 端口
                  <SettingsInput required
                    type="number"
                    min={1}
                    max={65535}
                    value={emailForm.smtpPort}
                    disabled={busy}
                    onChange={(event) =>
                      setEmailForm({
                        ...emailForm,
                        smtpPort: Number(event.target.value),
                      })
                    }
                  />
                </label>
                <label>
                  SMTP 用户名
                  <SettingsInput required
                    value={emailForm.smtpUsername}
                    disabled={busy}
                    onChange={(event) =>
                      setEmailForm({
                        ...emailForm,
                        smtpUsername: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  加密方式
                  <select
                    value={emailForm.smtpSecurity}
                    disabled={busy}
                    onChange={(event) =>
                      setEmailForm({
                        ...emailForm,
                        smtpSecurity: event.target.value as "starttls" | "ssl",
                      })
                    }
                  >
                    <option value="starttls">STARTTLS</option>
                    <option value="ssl">SSL/TLS</option>
                  </select>
                </label>
                <label>
                  SMTP 密码或应用专用密码
                  <SettingsInput required={!preferences.credential_reference}
                    type="password"
                    autoComplete="new-password"
                    value={emailForm.smtpPassword}
                    disabled={busy}
                    aria-label="SMTP 密码或应用专用密码"
                    aria-describedby="smtp-password-hint"
                    placeholder={
                      preferences?.credential_reference
                        ? "留空保留原密码"
                        : "输入新密码"
                    }
                    onChange={(event) =>
                      setEmailForm({
                        ...emailForm,
                        smtpPassword: event.target.value,
                      })
                    }
                  />
                  <small className="field-hint" id="smtp-password-hint">
                    {preferences?.credential_reference
                      ? "已保存密码。仅在更换密码时填写。"
                      : "密码未保存。保存后只显示保存状态。"}
                  </small>
                </label>
                <label>
                  未读多久后发邮件（分钟）
                  <SettingsInput required
                    type="number"
                    min={0}
                    max={1440}
                    value={emailForm.emailDelayMinutes}
                    disabled={busy}
                    onChange={(event) =>
                      setEmailForm({
                        ...emailForm,
                        emailDelayMinutes: Number(event.target.value),
                      })
                    }
                  />
                </label>
              </div>
              <div className="preference-options">
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={emailForm.emailActionRequired}
                    disabled={busy}
                    onChange={(event) =>
                      setEmailForm({
                        ...emailForm,
                        emailActionRequired: event.target.checked,
                      })
                    }
                  />
                  提醒我处理待办事项
                </label>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={emailForm.emailWarning}
                    disabled={busy}
                    onChange={(event) =>
                      setEmailForm({
                        ...emailForm,
                        emailWarning: event.target.checked,
                      })
                    }
                  />
                  系统异常时提醒我
                </label>
              </div>
            </>
          )}
          <div className="answer-actions">
            <button className="primary-button" type="submit" disabled={busy || !preferences}>
              {busy && action === "email" ? "保存中…" : "保存设置"}
            </button>
            <button
              className="text-button"
              type="button"
              disabled={busy || emailChanged || !emailForm.emailEnabled || !preferences.email_enabled}
              aria-haspopup="dialog" onClick={() => mailDialog.current?.showModal()}
            >
              {busy && action === "test" ? "发送中…" : "发测试邮件"}
            </button>
          </div>
          <ModalDialog className="home-popup" ref={mailDialog} aria-labelledby="test-mail-title">
            <h2 id="test-mail-title">发送测试邮件？</h2>
            <p>将通过已保存的发件服务器向 {preferences.recipient_email} 发送一封测试邮件。发出后无法撤回。</p>
            <div className="answer-actions">
              <button type="button" className="text-button" onClick={() => mailDialog.current?.close()}>取消</button>
              <button type="button" className="primary-button" onClick={() => {
                mailDialog.current?.close();
                testEmail();
              }}>确认发送测试邮件</button>
            </div>
          </ModalDialog>
          {emailChanged && <small role="status">先保存新邮箱，再发测试邮件</small>}
          {action === "email" && status && !error ? <SaveToast>{status}</SaveToast> : (action === "email" || action === "test") && (error || status) && (
            <StatusMessage tone={error ? "error" : tone}
              title={error ? (action === "test" ? "测试邮件发送失败" : "邮件设置未保存") : undefined}>
              {error || status}
              {error && <p>{action === "test" ? "请先核对通知记录，避免重复发送。" : "输入已保留，请检查后再次点击“保存设置”重试。"}</p>}
            </StatusMessage>
          )}
        </form>
      </section>

  );
}

function AiSettings() {
  return (
      <section className="panel settings-section">
        <header>
          <h2>AI 服务</h2>
          <p>
            市场分析只向 DeepSeek 官方的 deepseek-v4-flash 发送所选市场范围、公开资料摘录和分析要求，不发送学习回答或邮箱。付费前会展示实际内容和费用上限，需单独确认。
          </p>
        </header>

        <ExternalAiSetting />
        <p>保存配置不会启用外部 AI。实际调用还受部署权限和费用限制。</p>
        <ProviderSettings />
      </section>
  );
}

function ProviderSettings() {
  const source = usePageRead(["providers"], getAiProviders);
  const history = usePageRead(["profiles"], getAiProviderProfiles);
  return <>
    {source.data ? <ProviderForm providers={source.data} history={history} /> : <LoadState {...source} />}
    {!source.data && history.data && <SavedProfiles profiles={history.data} />}
    {!history.data && <LoadState {...history} />}
  </>;
}

function ProviderForm({ providers, history }: {
  providers: AiProviderResponse[]; history: { data?: AiProviderProfileResponse[] };
}) {
  const [createdProfiles, setProfiles] = useState<AiProviderProfileResponse[]>([]);
  const profiles = [...(history.data ?? []).filter(item => !createdProfiles.some(saved => saved.id === item.id)), ...createdProfiles];
  const first = providers.find(item => item.id === "local-deterministic") ?? providers[0];
  const [providerId, setProviderId] = useState(first?.id ?? "");
  const [modelId, setModelId] = useState(first?.models[0] ?? "");
  const [profileName, setProfileName] = useState(first?.display_name ?? "");
  const [baseUrl, setBaseUrl] = useState(first?.default_base_url ?? "");
  const drafts = useRef(new Map<string, {
    baseUrl: string; profileName: string; modelId: string; apiKey: string;
  }>());
  const [apiKey, setApiKey] = useState("");
  const { run, busy, status, setStatus, error, setError, tone, action } = useSave();

  function changeProvider(nextProviderId: string) {
    drafts.current.set(providerId, { baseUrl, profileName, modelId, apiKey });
    const draft = drafts.current.get(nextProviderId);
    drafts.current.delete(nextProviderId);
    setStatus(null);
    setProviderId(nextProviderId);
    const provider = providers.find((item) => item.id === nextProviderId);
    setBaseUrl(draft?.baseUrl ?? provider?.default_base_url ?? "");
    setProfileName(draft?.profileName ?? provider?.display_name ?? "");
    setModelId(draft?.modelId ?? provider?.models[0] ?? "");
    setApiKey(draft?.apiKey ?? "");
  }

  function saveProviderProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run("model", async () => {
      const created = await createAiProviderProfile({
        provider_id: providerId,
        display_name: profileName,
        model_id: modelId || null,
        base_url: baseUrl || null,
        api_key: apiKey || null,
        enabled: true,
      });
      if (!created.id || created.provider_id !== providerId || created.model_id !== (modelId || null) ||
        created.display_name !== profileName.trim() || (apiKey && !created.credential_reference)) throw new Error();
      setProfiles((current) => [...current, created]);
      setApiKey("");
      setStatus(
        created.executable
          ? "AI 配置已保存。"
          : "设置已保存。该服务暂不可用，不会发送请求。",
      );
    });
  }

  return (
    <>
        {!providers.length && <p>暂无可选 AI 服务。</p>}
        <div className="provider-cards">
          {providers.map((provider) => (
            <article key={provider.id}>
              <div>
                <strong>{provider.display_name}</strong>
                <span>{!provider.executable ? "暂不可用" : provider.is_external ? "需授权后调用" : "本地可用"}</span>
              </div>
              <p>{provider.is_external ? (provider.executable ? "调用前需核对权限和费用。" : "仅可保存配置。") : "基础测评和学习计划使用本地规则，不向外部发送回答。"}</p>
              <small>
                {provider.models.length
                  ? `模型：${provider.models.join("、")}`
                  : "暂无可用模型"}
              </small>
            </article>
          ))}
        </div>

        <form
          className="settings-form provider-form"
          aria-busy={busy}
          onChange={() => { setStatus(null); setError(null); }}
          onSubmit={saveProviderProfile}
        >
          <div className="form-grid">
            <label>
              供应商
              <select
                value={providerId}
                disabled={busy}
                onChange={(event) => changeProvider(event.target.value)}
              >
                {providers.map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.display_name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              配置名称
              <SettingsInput required
                value={profileName}
                disabled={busy}
                onChange={(event) => setProfileName(event.target.value)}
              />
            </label>
            <label>
              模型
              <select
                value={modelId}
                disabled={
                  busy ||
                  !providers.find((provider) => provider.id === providerId)
                    ?.models.length
                }
                onChange={(event) => setModelId(event.target.value)}
              >
                <option value="">不指定模型</option>
                {(
                  providers.find((provider) => provider.id === providerId)
                    ?.models ?? []
                ).map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Base URL
              <input
                value={baseUrl}
                disabled={busy || providerId === "deepseek"}
                onChange={(event) => setBaseUrl(event.target.value)}
              />
            </label>
            <label>
              API 密钥
              <SettingsInput
                type="password"
                autoComplete="new-password"
                value={apiKey}
                disabled={busy || providerId === "local-deterministic"}
                required={providerId === "deepseek"}
                aria-label="API 密钥"
                aria-describedby="provider-api-key-hint"
                placeholder="输入新密钥"
                onChange={(event) => setApiKey(event.target.value)}
              />
              <small className="field-hint" id="provider-api-key-hint">
                {providerId === "deepseek"
                  ? "请填写 DeepSeek API 密钥。保存后不会显示密钥原文。"
                  : providerId === "local-deterministic" ? "本地模式无需密钥。" : "如需配置密钥，保存后仅显示保存状态。"}
              </small>
            </label>
          </div>
          <button className="primary-button" type="submit" disabled={busy || !providers.some(item => item.id === providerId)}>
            保存 AI 设置
          </button>
        </form>

        {action === "model" && status && !error && tone === "success" ? <SaveToast>{status}</SaveToast> : action === "model" && (error || status) && (
          <StatusMessage tone={error ? "error" : tone} title={error ? "AI 设置未保存" : undefined}>
            {error || status}
            {error && <p>输入已保留。请核对已保存的配置后再重试。</p>}
          </StatusMessage>
        )}
        <SavedProfiles profiles={profiles} />
    </>
  );
}

const repairs: Record<string, string> = {
  docker_unavailable: "未检测到 Docker Desktop。请检查本机是否已安装并配置 Docker Desktop。",
  docker_daemon_unavailable: "Docker 服务尚未就绪。请启动 Docker Desktop，等待引擎运行后重新检查。",
  runner_disk_budget_unavailable: "D 盘可用空间不足。请先检查磁盘空间，再重新检查。",
  runner_disk_budget_exceeded: "运行数据超过 6 GB 上限。请联系维护者检查占用，不要删除学习记录。",
  image_unavailable: "缺少指定版本的运行镜像。请联系维护者核对镜像版本。",
  remote_runner_disabled: "当前部署未开放代码运行。请联系维护者确认权限。",
};

function RuntimeSettings() {
  const runner = usePageRead(["getRunnerAvailability"], getRunnerAvailability);
  const details = usePageRead(["getDeploymentStatus"], getDeploymentStatus);
  const deployment = details.data;
  return (
      <section className="panel settings-section">
        <header><h2>运行环境</h2></header>
        {runner.data ? (
          <>
            <h3>{runner.data.available ? "可以进行代码练习" : "暂时不能运行代码"}</h3>
            <p>阅读和文字练习不依赖代码运行环境。具体任务仍需满足课程要求。</p>
            {!runner.data.available && <SectionChoice open label="查看修复方法">
              <p>{repairs[runner.data.reason_code ?? ""] ?? "请检查运行服务是否可用。如果问题持续，可在问题反馈中生成脱敏预览。"}</p>
              <a href="#feedback">反馈运行问题</a>
            </SectionChoice>}
            <div className="answer-actions">
              <Link href="/learning">进入学习</Link>
              <button type="button" className="text-button" onClick={runner.retry}>重新检查</button>
            </div>
          </>
        ) : <LoadState {...runner} />}
        <h3>部署信息</h3>
        {deployment ? (
          <div className="provider-cards">
            <article>
              <div>
                <strong>
                  {deployment.mode === "private_preview" ? "私有预发布" : "本地验证"}
                </strong>
                <span>
                  {deployment.authentication_required ? "需要登录" : "无需登录"}
                </span>
              </div>
              <p>
                区域：{deployment.region ?? (deployment.mode === "local" ? "本机" : "待补")} · 数据：{deployment.data_store || "待补"} · 每月费用上限：
                {deployment.monthly_budget_cny
                  ? `¥${deployment.monthly_budget_cny}`
                  : "不适用"}
              </p>
              <small>
                远程 Runner：{deployment.remote_runner_enabled ? "启用" : "禁用"} ·
                外部调用：{deployment.external_calls_enabled ? "启用" : "禁用"}
              </small>
            </article>
          </div>
        ) : <LoadState {...details} />}
      </section>

  );
}

const sections = [
  { id: "email", label: "邮件提醒", Form: EmailSettings },
  { id: "external-ai", label: "AI 服务", Form: AiSettings },
  { id: "runtime", label: "运行环境", Form: RuntimeSettings },
  { id: "feedback", label: "问题反馈", Form: IssueReportPanel },
];

export function SystemSettings() {
  const [active, setActive] = useState("");
  const [visited, setVisited] = useState<string[]>([]);

  useEffect(() => {

    function select() {
      const requested = window.location.hash.slice(1);
      if (requested === "main-content") return;
      const id = sections.find(item => item.id === requested)?.id ?? "email";
      setActive(id);
      if (id) setVisited(previous => previous.includes(id) ? previous : [...previous, id]);
    }
    select();
    window.addEventListener("hashchange", select);
    window.addEventListener("popstate", select);
    return () => {
      window.removeEventListener("hashchange", select);
      window.removeEventListener("popstate", select);
    };
  }, []);

  return (
    <div className="settings-layout">
      <nav id="settings-directory" aria-label="设置分区" className="page-pills">
        <PillBar label="设置分区" selected={active || "email"}
          items={sections.map(({ id, label }) => ({ id, title: label }))}
          onSelect={id => {
            if (active === id) return;
            window.history.pushState(null, "", "#" + id);
            setActive(id);
            setVisited(previous => previous.includes(id) ? previous : [...previous, id]);
          }} />
      </nav>
      <div className="settings-content">
        {sections.map(({ id, Form, label }) => visited.includes(id) && (
          <div className="settings-pane" id={id} key={id} hidden={active !== id}
            role="region" aria-label={label} tabIndex={-1}>
            <SectionVisible.Provider value={active === id}><Form /></SectionVisible.Provider>
          </div>
        ))}
      </div>
    </div>
  );
}

function SettingsInput(props: ComponentProps<"input">) {
  const id = useId();
  const [error, setError] = useState("");
  function validate(input: HTMLInputElement) {
    const validity = input.validity;
    setError(validity.valid ? "" : validity.valueMissing ? "请填写此项。" :
      validity.typeMismatch ? "请输入完整的邮箱地址。" :
      "请输入 " + input.min + " 到 " + input.max + " 之间的整数。");
  }
  return <>
    <input {...props} aria-invalid={!!error}
      aria-describedby={[props["aria-describedby"], error && id].filter(Boolean).join(" ") || undefined}
      onInvalid={event => validate(event.currentTarget)}
      onBlur={event => validate(event.currentTarget)}
      onChange={event => {
        if (error) validate(event.currentTarget);
        props.onChange?.(event);
      }} />
    {error && <small id={id} className="field-error" role="alert">错误 · {error}</small>}
  </>;
}

function SavedProfiles({ profiles }: { profiles: AiProviderProfileResponse[] }) {
  return <>
        {profiles.length ? (
          <div className="saved-profiles">
            <h3>已保存的配置</h3>
            {profiles.map((profile) => (
              <article key={profile.id}>
                <div>
                  <strong>{profile.display_name}</strong>
                  <span>{profile.provider_id}</span>
                </div>
                <p>{profile.enabled && profile.executable ? "配置已启用，实际调用仍需检查权限。" : "当前配置不能调用。"}</p>
                <small>
                  {profile.model_id ? `模型：${profile.model_id} · ` : ""}
                  密钥：
                  {profile.credential_reference ? "已保存" : "未保存"}
                </small>
              </article>
            ))}
          </div>
        ) : null}
  </>;
}
