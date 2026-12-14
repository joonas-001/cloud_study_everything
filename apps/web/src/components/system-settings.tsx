"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { testEmailFeedback } from "@/lib/inbox";
import { IssueReportPanel } from "@/components/issue-report-panel";
import { StatusMessage } from "@/components/status-message";
import type {
  AiProviderProfileResponse,
  AiProviderResponse,
  DeploymentStatusResponse,
  NotificationPreferenceResponse,
} from "@/generated/api-schema";
import {
  createAiProviderProfile,
  getAiProviderProfiles,
  getAiProviders,
  getDeploymentStatus,
  getNotificationPreferences,
  messageForError,
  sendTestEmail,
  updateNotificationPreferences,
} from "@/lib/api";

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

const emptyEmailForm: EmailForm = {
  emailEnabled: false,
  emailActionRequired: false,
  emailWarning: false,
  emailDelayMinutes: 10,
  recipientEmail: "",
  senderEmail: "",
  smtpHost: "",
  smtpPort: 587,
  smtpUsername: "",
  smtpSecurity: "starttls",
  smtpPassword: "",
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

export function SystemSettings() {
  const [deployment, setDeployment] =
    useState<DeploymentStatusResponse | null>(null);
  const [preferences, setPreferences] =
    useState<NotificationPreferenceResponse | null>(null);
  const [providers, setProviders] = useState<Array<AiProviderResponse>>([]);
  const [profiles, setProfiles] = useState<
    Array<AiProviderProfileResponse>
  >([]);
  const [emailChanged, setEmailChanged] = useState(false);
  const [emailForm, setEmailForm] = useState<EmailForm>(emptyEmailForm);
  const [providerId, setProviderId] = useState("local-deterministic");
  const [modelId, setModelId] = useState("");
  const [profileName, setProfileName] = useState("本地规划预览");
  const [baseUrl, setBaseUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [action, setAction] = useState<"load" | "email" | "test" | "model">("load");
  const [tone, setTone] = useState<"success" | "info" | "warning" | "error">("success");
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getDeploymentStatus(),
      getNotificationPreferences(),
      getAiProviders(),
      getAiProviderProfiles(),
    ])
      .then(([nextDeployment, nextPreferences, nextProviders, nextProfiles]) => {
        if (!active) {
          return;
        }
        setDeployment(nextDeployment);
        setPreferences(nextPreferences);
        setProviders(nextProviders);
        setProfiles(nextProfiles);
        setEmailForm(emailFields(nextPreferences));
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

  async function run(kind: "email" | "test" | "model", action: () => Promise<void>) {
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
      setBusy(false);
    }
  }

  function saveEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run("email", async () => {
      const fields = !emailForm.emailEnabled && preferences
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
      setPreferences(updated);
      setEmailChanged(false);
      setEmailForm(emailFields(updated));
      setStatus("邮件设置已保存。");
    });
  }

  function testEmail() {
    void run("test", async () => {
      const notification = await sendTestEmail();
      const feedback = testEmailFeedback(notification.email_status);
      setTone(feedback.tone);
      setStatus(feedback.text);
    });
  }

  function changeProvider(nextProviderId: string) {
    setProviderId(nextProviderId);
    const provider = providers.find((item) => item.id === nextProviderId);
    setBaseUrl(provider?.default_base_url ?? "");
    setProfileName(provider?.display_name ?? "");
    setModelId(provider?.models[0] ?? "");
    setApiKey("");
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
      setProfiles((current) => [...current, created]);
      setApiKey("");
      setStatus(
        created.executable
          ? created.provider_id === "deepseek"
            ? "DeepSeek 设置已保存。"
            : "本地模型设置已保存。"
          : "设置已保存。该服务暂不可用，不会发送请求。",
      );
    });
  }

  return (
    <div className="settings-layout">
      {error && action === "load" && (
        <StatusMessage tone="error" title="设置加载失败">{error} 请刷新页面。</StatusMessage>
      )}

      <section className="panel settings-section" id="email">
        <header>
          <h2>邮件提醒</h2>
          <p>
            关闭邮件提醒后，你仍能在“通知”里查看所有消息。
          </p>
        </header>
        <form className="settings-form" aria-busy={busy} onChange={() => { setEmailChanged(true); setStatus(null); }} onSubmit={saveEmail}>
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
                  <input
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
                  <input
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
                  <input
                    value={emailForm.smtpHost}
                    disabled={busy}
                    onChange={(event) =>
                      setEmailForm({ ...emailForm, smtpHost: event.target.value })
                    }
                  />
                </label>
                <label>
                  SMTP 端口
                  <input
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
                  <input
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
                  <input
                    type="password"
                    value={emailForm.smtpPassword}
                    disabled={busy}
                    aria-describedby="smtp-password-hint"
                    placeholder={
                      preferences?.credential_reference
                        ? "留空保留原密码"
                        : deployment?.mode === "private_preview"
                          ? "由服务器管理"
                          : "保存在 Windows 凭据管理器"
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
                      : deployment?.mode === "private_preview"
                        ? "密码由服务器管理，页面不会显示密码。"
                        : "密码保存在本机的 Windows 凭据管理器中。"}
                  </small>
                </label>
                <label>
                  未读多久后发邮件（分钟）
                  <input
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
              {busy && action === "email" ? "保存中…" : "保存邮件设置"}
            </button>
            {emailForm.emailEnabled && <button
              className="text-button"
              type="button"
              disabled={busy || emailChanged || !preferences?.email_enabled}
              onClick={testEmail}
            >
              {busy && action === "test" ? "发送中…" : "发送测试邮件"}
            </button>}
          </div>
          {emailForm.emailEnabled && emailChanged && <small>请先保存设置，再发送测试邮件。</small>}
          {(action === "email" || action === "test") && (error || status) && (
            <StatusMessage tone={error ? "error" : tone}
              title={error ? (action === "test" ? "测试邮件发送失败" : "邮件设置未保存") : undefined}>
              {error || status}
            </StatusMessage>
          )}
        </form>
      </section>

      <section className="panel settings-section">
        <header>
          <h2>AI 服务</h2>
          <p>
            目前仅支持调用 DeepSeek 的 deepseek-v4-flash。每次调用前都会检查费用并征求你的确认。
          </p>
        </header>

        <div className="provider-cards">
          {providers.map((provider) => (
            <article key={provider.id}>
              <div>
                <strong>{provider.display_name}</strong>
                <span>{provider.executable ? "可用" : "暂不可用"}</span>
              </div>
              <p>{provider.status_note}</p>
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
              <input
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
              <input
                type="password"
                value={apiKey}
                disabled={busy || providerId === "local-deterministic"}
                required={providerId === "deepseek"}
                aria-describedby="provider-api-key-hint"
                placeholder={
                  deployment?.mode === "private_preview"
                    ? "由服务器管理"
                    : "输入 API 密钥"
                }
                onChange={(event) => setApiKey(event.target.value)}
              />
              <small className="field-hint" id="provider-api-key-hint">
                {providerId === "deepseek"
                  ? "请填写 DeepSeek API 密钥。保存后不会显示密钥原文。"
                  : "本地模式无需密钥。"}
              </small>
            </label>
          </div>
          <button className="primary-button" type="submit" disabled={busy}>
            保存 AI 设置
          </button>
        </form>

        {action === "model" && (error || status) && (
          <StatusMessage tone={error ? "error" : tone} title={error ? "AI 设置未保存" : undefined}>
            {error || status}
          </StatusMessage>
        )}
        {profiles.length ? (
          <div className="saved-profiles">
            <h3>已保存的配置</h3>
            {profiles.map((profile) => (
              <article key={profile.id}>
                <div>
                  <strong>{profile.display_name}</strong>
                  <span>{profile.provider_id}</span>
                </div>
                <p>{profile.status_note}</p>
                <small>
                  {profile.model_id ? `模型：${profile.model_id} · ` : ""}
                  密钥：
                  {profile.credential_reference ? "已保存" : "无"}
                </small>
              </article>
            ))}
          </div>
        ) : null}
      </section>
      <section className="panel settings-section">
        <header>
          <h2>运行环境</h2>
          <p>
            {deployment?.mode === "private_preview"
              ? "新加坡单实例私有预发布：仅 Microsoft 所有者白名单可访问，注册关闭。"
              : "网站在本机运行，无需登录。"}
          </p>
        </header>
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
                区域：{deployment.region ?? "本机"} · 数据：SQLite · 每月费用上限：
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
        ) : null}
      </section>



      <IssueReportPanel />

    </div>
  );
}
