"use client";

import { PillBar } from "./pill-bar";
import { SectionChoice } from "./section-group";
import { labelFor, failureLabel, errorNumber } from "@/lib/display-copy";

import { paymentState, unknownCharge, yuan } from "@/lib/market-payment";
import { MarketResults } from "./market-results";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { CopyErrorNumber, StatusMessage } from "@/components/status-message";
import type {
  AiProviderProfileResponse,
  MarketResearchHistoryResponse,
  MarketResearchOverviewResponse,
  MarketResearchRunResponse,
} from "@/generated/api-schema";
import {
  ApiError,
  completeMarketResearchMetadataOnly,
  createMarketResearchRun,
  getAiProviderProfiles,
  getMarketResearchOverview,
  getMarketResearchHistory,
  getPrivacySettings,
  messageForError,
  redactMarketResearchSource,
  recoverPreDispatchMarketResearch,
  reconcileMarketResearchRecovery,
  reviewMarketResearch,
  synthesizeMarketResearch,
} from "@/lib/api";

const statusLabels: Record<MarketResearchRunResponse["status"], string> = {
  source_pending: "正在检查官方来源",
  synthesis_pending: "官网检查已结束，请选择是否付费分析",
  synthesis_in_progress: "DeepSeek 正在分析，请勿重复提交",
  recovery_required: "付费调用状态未知，等待你确认对账结束",
  review_pending: "请核对 AI 的分析结果",
  completed: "本次研究已结束",
  blocked: "暂时无法分析，请核对来源和条件",
  failed: "本次研究已停止",
};

const dataCategoryLabels: Record<string, string> = {
  locked_skill_and_goal_context: "锁定的技能、能力范围与当前目标",
  approved_market_scope: "已批准的市场范围",
  official_source_metadata: "官方来源 ID、所有者、适用路径与限制",
  sanitized_short_excerpts: "最多 2000 字符的净化短摘录",
  api_credentials: "API 密钥或凭据引用",
  raw_source_documents: "官方来源原始全文",
  learning_records: "学习记录与作答内容",
  local_file_paths: "本地文件路径",
  unrelated_personal_data: "与研究无关的个人数据",
};

const invalidSynthesisFailureCodes = new Set([
  "deepseek_content_missing",
  "deepseek_content_not_json",
  "deepseek_limited_protocol_invalid",
  "deepseek_canonical_synthesis_invalid",
]);

const pathNames: Record<string, string> = { employment: "就业", freelancing: "接单", productization: "产品化" };

function strings(value: unknown): Array<string> {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function localTime(value: string | null): string {
  return value ? new Date(value).toLocaleString("zh-CN", { hour12: false }) : "尚无";
}

function remainingTime(seconds: number): string {
  if (seconds <= 0) {
    return "现在";
  }
  const hours = Math.ceil(seconds / 3600);
  return hours < 48 ? `约 ${hours} 小时` : `约 ${Math.ceil(hours / 24)} 天`;
}

export function MarketResearchPanel() {
  const [view, setView] = useState("sources");
  const [overview, setOverview] = useState<MarketResearchOverviewResponse | null>(
    null,
  );
  const [profiles, setProfiles] = useState<Array<AiProviderProfileResponse>>([]);
  const [history, setHistory] = useState<MarketResearchHistoryResponse>({
    runs: [],
    events: [],
  });
  const [externalAiEnabled, setExternalAiEnabled] = useState(false);
  const [profileId, setProfileId] = useState("");
  const [goalSelectionId, setGoalSelectionId] = useState("");
  const [confirmSources, setConfirmSources] = useState(false);
  const [confirmAi, setConfirmAi] = useState(false);
  const [confirmPreDispatchRecovery, setConfirmPreDispatchRecovery] =
    useState(false);
  const [redactionSourceId, setRedactionSourceId] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [paymentStopped, setPaymentStopped] = useState(false);
  const [stale, setStale] = useState(false);
  const [unclear, setUnclear] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const approvedProfiles = useMemo(
    () =>
      profiles.filter(
        (profile) =>
          profile.enabled &&
          profile.executable &&
          profile.provider_id === "deepseek" &&
          profile.model_id === "deepseek-v4-flash" &&
          profile.base_url === "https://api.deepseek.com" &&
          profile.credential_reference,
      ),
    [profiles],
  );
  const run = overview?.latest_run?.goal_selection_id === goalSelectionId ? overview.latest_run : null;
  const budget = overview?.budget ?? {};
  const sourceAccessPolicy = overview?.source_access_policy ?? null;
  const sourceAccessById = new Map(
    (sourceAccessPolicy?.sources ?? []).map((source) => [source.source_id, source]),
  );
  const warningRatios = Array.isArray(budget.warning_ratios_reached)
    ? budget.warning_ratios_reached.filter(
        (item): item is number => typeof item === "number",
      )
    : [];
  const catalog = overview?.catalog ?? {};
  const contexts = (overview?.available_contexts ?? []) as Array<
    Record<string, unknown>
  >;
  const selectedContext =
    contexts.find(
      (item) => String(item.goal_selection_id) === goalSelectionId,
    ) ?? null;
  const scope =
    typeof catalog.scope === "object" && catalog.scope !== null
      ? (catalog.scope as Record<string, unknown>)
      : {};
  const evidenceCapabilities =
    typeof catalog.path_evidence_capabilities === "object" &&
    catalog.path_evidence_capabilities !== null
      ? (catalog.path_evidence_capabilities as Record<
          string,
          Record<string, unknown>
        >)
      : {};
  const catalogSources = Array.isArray(catalog.sources)
    ? (catalog.sources as Array<Record<string, unknown>>)
    : [];
  const outboundPreview =
    run &&
    typeof run.outbound_material_preview === "object" &&
    run.outbound_material_preview !== null
      ? (run.outbound_material_preview as Record<string, unknown>)
      : {};
  const outboundMaterials = Array.isArray(outboundPreview.materials)
    ? (outboundPreview.materials as Array<Record<string, unknown>>)
    : [];
  const sentDataCategories = strings(outboundPreview.sent_data_categories);
  const excludedDataCategories = strings(outboundPreview.excluded_data_categories);

  useEffect(() => {
    let active = true;
    const requested = new URLSearchParams(window.location.search).get("goal");
    Promise.all([
      getMarketResearchOverview(requested || undefined),
      getMarketResearchHistory(),
      getAiProviderProfiles(),
      getPrivacySettings(),
    ])
      .then(([nextOverview, nextHistory, nextProfiles, privacy]) => {
        if (!active) {
          return;
        }
        setOverview(nextOverview);
        setHistory(nextHistory);
        setProfiles(nextProfiles);
        setExternalAiEnabled(privacy.external_ai_enabled);
        const firstContext = (requested ? nextOverview.available_contexts.find(item => item.goal_selection_id === requested)
          : nextOverview.available_contexts[0]) as
          | Record<string, unknown>
          | undefined;
        setGoalSelectionId(firstContext ? String(firstContext.goal_selection_id) : "");
        const first = nextProfiles.find(
          (profile) =>
            profile.enabled && profile.executable && profile.base_url === "https://api.deepseek.com" &&
            profile.provider_id === "deepseek" &&
            profile.model_id === "deepseek-v4-flash" &&
            profile.credential_reference,
        );
        setProfileId(first?.id ?? "");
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

  useEffect(() => {
    if (!goalSelectionId) {
      return;
    }
    let active = true;
    getMarketResearchOverview(goalSelectionId)
      .then((nextOverview) => {
        if (active) {
          setOverview(nextOverview);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setStale(true);
          setError(messageForError(reason));
        }
      }).finally(() => { if (active) setBusy(false); });
    return () => {
      active = false;
    };
  }, [goalSelectionId]);

  async function runAction(action: () => Promise<MarketResearchRunResponse>, paid = false) {
    if (busy || stale) return;
    setConfirmAi(false);
    setConfirmSources(false);
    setBusy(true);
    setError(null);
    try {
      const latest = await action();
      try {
        const [nextOverview, nextHistory] = await Promise.all([
          getMarketResearchOverview(goalSelectionId || undefined),
          getMarketResearchHistory(),
        ]);
        setOverview({ ...nextOverview, latest_run: latest });
        setHistory(nextHistory);
      } catch {
        setOverview(previous => previous ? { ...previous, latest_run: latest } : previous);
        setStale(true);
        setError("已收到本次结果，但预算或历史记录刷新失败。请刷新页面核对，请勿重复提交。");
      }
    } catch (reason: unknown) {
      const originalError = messageForError(reason);
      if (paid) setPaymentStopped(true);
      if (paid && (!(reason instanceof ApiError) || reason.status >= 500)) setUnclear(true);
      if (reason instanceof ApiError) {
        try {
          const [nextOverview, nextHistory] = await Promise.all([
            getMarketResearchOverview(goalSelectionId || undefined),
            getMarketResearchHistory(),
          ]);
          setOverview(nextOverview);
          setHistory(nextHistory);
          if (paid && nextOverview.budget.charge_status === "actual") setUnclear(false);
        } catch {
          setStale(true);
        }
      }
      if (!(reason instanceof ApiError)) setStale(true);
      setError(originalError);
    } finally {
      setBusy(false);
    }
  }

  function startSourceCheck() {
    if (busy || sourceAccessBlocked || !confirmSources || !canOfferStart) return;
    void runAction(async () => {
      const created = await createMarketResearchRun({
        provider_profile_id: profileId,
        goal_selection_id: String(selectedContext?.goal_selection_id ?? ""),
        catalog_id: String(selectedContext?.catalog_id ?? ""),
        catalog_version: String(selectedContext?.catalog_version ?? ""),
        readiness_evaluation_id:
          selectedContext?.readiness_evaluation_id == null
            ? null
            : String(selectedContext.readiness_evaluation_id),
        confirm_external_sources: confirmSources,
      });
      setConfirmSources(false);
      setView(created.status === "synthesis_pending" ? "payment" : "results");
      return created;
    });
  }

  function synthesize() {
    if (!run || !canPay || busy || !confirmAi) {
      return;
    }
    void runAction(async () => {
      const synthesized = await synthesizeMarketResearch(run.id, {
        confirm_external_ai: confirmAi,
      });
      setConfirmAi(false);
      setView("results");
      return synthesized;
    }, true);
  }

  function recoverPreDispatch() {
    if (!run) {
      return;
    }
    void runAction(async () => {
      const recovered = await recoverPreDispatchMarketResearch(run.id, {
        confirm_recovery: confirmPreDispatchRecovery,
      });
      setConfirmPreDispatchRecovery(false);
      setConfirmAi(false);
      return recovered;
    });
  }

  function review(decision: "accepted" | "rejected") {
    if (!run) {
      return;
    }
    void runAction(() =>
      reviewMarketResearch(run.id, {
        decision,
        note: reviewNote || null,
      }),
    );
  }

  function redactSource(sourceId: string) {
    if (!run || redactionSourceId !== sourceId) {
      return;
    }
    void runAction(async () => {
      const redacted = await redactMarketResearchSource(run.id, sourceId, {
        confirm_redaction: true,
        reason: "用户从本地市场研究界面明确删除已保存摘录。",
      });
      setRedactionSourceId("");
      setConfirmAi(false);
      return redacted;
    });
  }

  const canRecoverPreDispatch =
    run?.status === "failed" &&
    run.failure_code === "pricing_changed_or_unverifiable" &&
    run.actual_cost_micros === 0 &&
    run.accounted_cost_micros === 0;
  const canOfferStart =
    Boolean(selectedContext) &&
    (!run ||
      ["completed", "blocked", "failed"].includes(run.status)) &&
    !canRecoverPreDispatch;
  const sourceAccessBlocked = stale || !sourceAccessPolicy || sourceAccessPolicy.blocked ||
    !sourceAccessPolicy.eligible_source_ids.length || !approvedProfiles.some(profile => profile.id === profileId);
  const payment = paymentState(budget, run);
  const profileAvailable = approvedProfiles.some(profile => profile.id === run?.provider_profile_id);
  const canPay = payment.allowed && externalAiEnabled && !stale && !paymentStopped &&
    !!selectedContext && outboundMaterials.length > 0 && profileAvailable;

  const materialList = run && outboundMaterials.length ? (
          <SectionChoice
            className="research-audit outbound-materials"
            open={run.status === "synthesis_pending"}
           label="逐项检查或删除已保存的净化摘录">
            <div className="source-allowlist">
              {outboundMaterials.map((material) => {
                const sourceId = String(material.source_id);
                return (
                  <article key={sourceId}>
                    <strong>{String(material.owner)} · {sourceId}</strong>
                    <small>
                      适用路径：{strings(material.relevant_paths).map(path => pathNames[path] ?? "其他方向").join("、") || "仅背景"}
                    </small>
                    <p>{String(material.excerpt ?? "")}</p>
                    <small>
                      限制：{strings(material.limitations).join("；") || "未声明"}
                    </small>
                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={redactionSourceId === sourceId}
                        disabled={busy || run.status === "synthesis_in_progress"}
                        onChange={(event) =>
                          setRedactionSourceId(event.target.checked ? sourceId : "")
                        }
                      />
                      <span>确认删除 {sourceId} 的已保存摘录。删除后无法恢复原摘录。</span>
                    </label>
                    <button
                      className="text-button"
                      type="button"
                      disabled={busy || redactionSourceId !== sourceId}
                      onClick={() => redactSource(sourceId)}
                    >
                      删除这项摘录
                    </button>
                    {redactionSourceId === sourceId && <button type="button" className="text-button" disabled={busy} onClick={() => setRedactionSourceId("")}>取消删除</button>}
                  </article>
                );
              })}
            </div>
          </SectionChoice>
        ) : null;

  function selectView(id: string) {
    if (id === view) return;
    setConfirmSources(false);
    setConfirmAi(false);
    setConfirmPreDispatchRecovery(false);
    setRedactionSourceId("");
    setView(id);
  }

  return (
    <div className="market-research-layout" aria-busy={busy}>
      <div className="page-pills">
        <PillBar label="市场研究分区" selected={view} onSelect={selectView} items={[
          { id: "sources", title: "官网检查" }, { id: "payment", title: "付费分析" },
          { id: "results", title: "研究结果" }, { id: "costs", title: "费用与历史" },
        ]} />
      </div>
      {(unclear || payment.uncertain) && <StatusMessage tone="warning" priority="assertive">
        {unknownCharge} <button type="button" className="text-button" onClick={() => selectView("costs")}>查看费用记录</button>
      </StatusMessage>}
      {stale && <button type="button" className="text-button" onClick={() => window.location.reload()}>重新读取研究状态</button>}
      {error ? (
        <StatusMessage tone="error" title="研究未继续">
          {error}
        </StatusMessage>
      ) : null}

      <section hidden={view !== "sources"} className="panel research-sources">
        <div className="section-heading">
          <div>

            <h2>第一步 · 确认要访问的官网</h2>
          </div>
          <span>{catalogSources.length} 个来源</span>
        </div>
        <p>只检查下方标为“本次访问”的官网。不会调用付费模型，可以只保存免费检查结果。</p>
        <div className="research-action">
            <label>
              当前目标与能力范围
              <select
                value={goalSelectionId}
                disabled={busy || stale}
                onChange={(event) => {
                  setConfirmSources(false);
                  setConfirmAi(false);
                  setRedactionSourceId("");
                  setConfirmPreDispatchRecovery(false);
                  setPaymentStopped(false);
                  setUnclear(false);
                  setReviewNote("");
                  setError(null);
                  setBusy(true);
                  setGoalSelectionId(event.target.value);
                }}
              >
                <option disabled value="">请选择就业、接单或产品化目标</option>
                {contexts.map((context) => (
                  <option
                    key={String(context.goal_selection_id)}
                    value={String(context.goal_selection_id)}
                  >
                    {pathNames[String(context.goal_kind)] ?? "其他目标"} · {String(context.skill_id)}@
                    {String(context.skill_version)}
                  </option>
                ))}
              </select>
            </label>

        </div>
        <div className="source-allowlist">
          {catalogSources.map((source) => {
            const access = sourceAccessById.get(String(source.id));
            return (
              <article key={String(source.id)}>
                <strong>{String(source.owner)}</strong>
                <span>{sourceAccessPolicy?.eligible_source_ids.includes(String(source.id))
                  ? "本次访问" : access?.cooling_down ? "冷却中，本次不访问" : "访问条件待核实"}</span>
                <span>{String(source.url)}</span>
                <small>{strings(source.paths).map(path => pathNames[path] ?? "相关方向").join("、")}</small>
                <small>
                  最近访问：
                  {access?.latest_attempt_status === "succeeded"
                    ? "成功"
                    : access?.latest_attempt_status === "failed"
                      ? `未能访问，请核对来源。错误编号 ${errorNumber(access.latest_attempt_error_code)}`
                      : "尚无"}
                  {" · "}
                  {localTime(access?.latest_attempt_at ?? null)}
                </small>
                <small>
                  上次成功更新：{localTime(access?.latest_success_at ?? null)}
                  {access?.cooling_down
                    ? ` · 下次可访问 ${localTime(access.next_allowed_at)}`
                    : access ? " · 当前可访问" : ""}
                </small>
              </article>
            );
          })}
        </div>
        <p className="audit-note">
          成功来源 7 天后才可再次访问；访问失败后冷却 24
          小时。首版不提供人工绕过，重建研究也不能跳过该规则。
        </p>
        {sourceAccessPolicy?.blocked ? (
          <StatusMessage tone="warning">
            当前所有来源仍在冷却中，最早可于{" "}
            {localTime(sourceAccessPolicy?.next_allowed_at ?? null)}
            再次检查（{remainingTime(sourceAccessPolicy?.remaining_seconds ?? 0)}
            ）。仍可查看失败原因和以往记录。
          </StatusMessage>
        ) : sourceAccessPolicy?.blocked_source_ids.length ? (
          <StatusMessage tone="warning">
            {sourceAccessPolicy.blocked_source_ids.length} 个来源仍在冷却中；本次只访问已到期来源，
            其他资料沿用上次的结果。
          </StatusMessage>
        ) : null}

        {canOfferStart ? (
          <div className="research-action">
            <label>
              DeepSeek 档案
              <select
                value={profileId}
                disabled={busy}
                onChange={(event) => { setProfileId(event.target.value); setConfirmSources(false); }}
              >
                <option value="">请选择本次使用的配置</option>
                {approvedProfiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.display_name} · {profile.model_id}
                  </option>
                ))}
              </select>
            </label>
            {!approvedProfiles.length ? (
              <p className="audit-note">
                尚无可用档案。请先到“设置”保存 DeepSeek 官方
                deepseek-v4-flash 档案与 API 密钥。
              </p>
            ) : null}
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={confirmSources}
                disabled={busy || sourceAccessBlocked}
                onChange={(event) => setConfirmSources(event.target.checked)}
              />
              <span>
                <strong>确认访问标为“本次访问”的官网</strong>
                <small>只保存哈希、元数据和最多 2000 字符的净化摘录。</small>
              </span>
            </label>
            <button
              className="primary-button"
              type="button"
              disabled={busy || !profileId || !confirmSources || sourceAccessBlocked}
              onClick={startSourceCheck}
            >
              检查官方市场来源
            </button>
            {confirmSources && <button type="button" className="text-button" disabled={busy} onClick={() => setConfirmSources(false)}>取消访问</button>}
          </div>
        ) : null}

        {!contexts.length ? (
          <StatusMessage tone="warning">
            如需研究市场，请先在“目标与差距”中选择就业、接单或产品化。
          </StatusMessage>
        ) : null}


        {run?.status === "synthesis_pending" && <div className="research-action">
          <p>免费检查已完成。仅保存后，本次研究结束，不会再发送给模型。</p>
            <button
              className="text-button"
              type="button"
              disabled={busy || stale}
              onClick={() =>
                void runAction(() => completeMarketResearchMetadataOnly(run.id))
              }
            >
              只保存免费检查结果
            </button>

        </div>}
      </section>

      <section hidden={view !== "payment"} className="panel research-governance">
        <div className="section-heading">
          <div>

            <h2>第二步 · 单独确认付费分析</h2>
          </div>
          <span className="status">仅 DeepSeek V4 Flash</span>
        </div>
        <div className="research-metrics">
          <article>
            <span>月累计 / 上限</span>
            <strong>
              {yuan(budget.monthly_used_micros)} /{" "}
              {yuan(budget.monthly_limit_micros)}
            </strong>
          </article>
          <article>
            <span>日累计 / 上限</span>
            <strong>
              {yuan(budget.daily_used_micros)} / {yuan(budget.daily_limit_micros)}
            </strong>
          </article>
          <article>
            <span>单次研究上限</span>
            <strong>{yuan(budget.run_limit_micros)}</strong>
          </article>
        </div>
        <div className="research-scope">
          <p>
            <strong>研究上下文：</strong>
            {selectedContext
              ? `${String(selectedContext.skill_id)}@${String(
                  selectedContext.skill_version,
                )} · ${String(selectedContext.capability_scope_id)}`
              : "尚未选择可用于市场研究的当前目标"}
          </p>
          <p>
            <strong>就业：</strong>
            {strings(scope.employment).join("、") || "加载中"}
          </p>
          <p>
            <strong>接单：</strong>
            {strings(scope.freelancing).join("、") || "加载中"}
          </p>
          <p>
            <strong>产品化：</strong>
            {strings(scope.productization).join("、") || "加载中"}
          </p>
        </div>
        {warningRatios.length ? (
          <StatusMessage tone="warning">
            本月预算已达到{" "}
            {Math.round(Math.max(...warningRatios) * 100)}
            % 告警线；达到 100% 后系统会硬停止。
          </StatusMessage>
        ) : null}
        <p className="audit-note">
          不自动充值；达到费用上限、官方价格改变或无法核验、余额不足、网络超时、模型异常时立即停止，不重试、不换模型。
        </p>

        {payment.reasons.map(reason => <p role="status" key={reason}>{reason}</p>)}
        {(budget.retry_at != null || paymentStopped) && <button type="button" className="text-button" disabled={busy}
          onClick={() => window.location.reload()}>重新读取费用和时间</button>}
        {run?.status === "synthesis_pending" ? (
          <div className="research-action">
            <p>接收方：DeepSeek 官方 API（api.deepseek.com） · 模型：{run.model_id}</p>
            <p>本次费用上限：<strong>{yuan(payment.maximum)}</strong>。今日剩余 {yuan(payment.daily)}，本月剩余 {yuan(payment.monthly)}。实际费用按返回用量计算。</p>
            <p>确认后会访问 DeepSeek 官方价格页，并用锁定的密钥向 DeepSeek 查询人民币余额。无法估价、价格变化或余额不足时不发送研究材料。</p>
            {!profileAvailable && <p role="alert">锁定的 DeepSeek 档案不可用，恢复该档案后再试。不会改用其他模型。</p>}
            {!outboundMaterials.length && <p role="alert">没有可发送的摘录，只能保存免费检查结果。</p>}
            {!externalAiEnabled ? (
              <StatusMessage tone="warning">
                外部 AI 总开关当前关闭。请先在<Link href="/settings#external-ai">设置的 AI 服务</Link>中开启“允许外部 AI”。
              </StatusMessage>
            ) : null}
            <div className="outbound-preview" aria-label="本次外发材料预览">
              <strong>发送内容</strong>
              {payment.request && <SectionChoice label="查看完整请求正文和模型参数">
                <pre>{JSON.stringify(payment.request, null, 2)}</pre></SectionChoice>}
              <p>
                AI 只会整理背景信息和局限，不会替你判断就业、接单或产品化前景，也不会修改学习内容。
              </p>
              <p>将发送：</p>
              <ul>
                {sentDataCategories.map((category) => (
                  <li key={category}>{dataCategoryLabels[category] ?? "资料类型待核对"}</li>
                ))}
              </ul>
              <p>不会放入模型请求正文：</p>
              <ul>
                {excludedDataCategories.map((category) => (
                  <li key={category}>{dataCategoryLabels[category] ?? "资料类型待核对"}</li>
                ))}
              </ul>
              <p>
                以下 {outboundMaterials.length} 项材料与后端实际构造综合请求时使用同一净化列表。
              </p>
            </div>
            {materialList}
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={confirmAi}
                disabled={busy || !canPay}
                onChange={(event) => setConfirmAi(event.target.checked)}
              />
              <span>
                <strong>确认向 DeepSeek 发送上述内容并支付本次费用</strong>
                <small>
                  请求正文不含密钥、官网全文、学习回答或本地路径。30
                  天内最多一次付费综合。
                </small>
              </span>
            </label>
            <button
              className="primary-button"
              type="button"
              disabled={busy || !confirmAi || !canPay}
              onClick={synthesize}
            >
              确认付费并发送
            </button>
            {confirmAi && <button type="button" className="text-button" disabled={busy} onClick={() => setConfirmAi(false)}>取消付费发送</button>}
          </div>
        ) : null}

        {canRecoverPreDispatch ? (
          <div className="research-action">
            <StatusMessage tone="warning" priority="assertive">
              上一次操作在 DeepSeek 请求发出前因官方价格表无法解析而停止，发送、响应、token
              和费用记录均为 0。恢复只会重新进入“等待确认付费分析”，不会在此步骤调用模型。
            </StatusMessage>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={confirmPreDispatchRecovery}
                disabled={busy}
                onChange={(event) =>
                  setConfirmPreDispatchRecovery(event.target.checked)
                }
              />
              <span>
                <strong>确认恢复尚未发送且费用为 0 的价格预检失败</strong>
                <small>原失败审计会保留；恢复后仍需单独确认 DeepSeek 调用。</small>
              </span>
            </label>
            <button
              className="primary-button"
              type="button"
              disabled={busy || !confirmPreDispatchRecovery}
              onClick={recoverPreDispatch}
            >
              恢复到等待综合
            </button>
          </div>
        ) : null}


        {run?.status !== "synthesis_pending" && materialList}
      </section>

      <section hidden={view !== "results"} className="panel research-control">
        <h2>第三步 · 查看结论和来源</h2>
        {run && <p role="status">{statusLabels[run.status]}</p>}
        {run && <MarketResults run={run} generatedAt={history.events.find(event =>
          event.run_id === run.id && event.event_type === "deepseek_synthesis_completed")?.occurred_at} />}
        {!run && <p>尚未检查官网，暂无结论。</p>}
        {!run && selectedContext && <div className="research-scope">
          {(["employment", "freelancing", "productization"] as const).map(
            (path) => (
              <p key={path}>
                <strong>{{ employment: "就业", freelancing: "接单", productization: "产品化" }[path as "employment" | "freelancing" | "productization"]}：</strong>
                {evidenceCapabilities[path]?.coverage ===
                "conclusive_supported"
                  ? "已有相关数据，核实后可供参考"
                  : `资料不足，暂时无法判断：${String(
                      evidenceCapabilities[path]?.reason ?? "未声明原因",
                    )}`}
              </p>
            ),
          )}

        </div>}

        {run?.status === "review_pending" ? (
          <div className="research-action">
            <p>请核对以上摘要及引用的来源。采纳只保存为研究记录，不修改学习计划。</p>
            <label>
              复核备注
              <textarea
                rows={4}
                maxLength={2000}
                value={reviewNote}
                disabled={busy}
                onChange={(event) => setReviewNote(event.target.value)}
              />
            </label>
            <div className="decision-actions">
              <button
                className="primary-button"
                type="button"
                disabled={busy}
                onClick={() => review("accepted")}
              >
                采纳研究结果
              </button>
              <button
                className="text-button"
                type="button"
                disabled={busy}
                onClick={() => review("rejected")}
              >
                不采纳研究结果
              </button>
            </div>
            <p className="audit-note">
              采纳只会保存你的决定，不会自动修改课程、学习计划或目标差距评估。
            </p>
          </div>
        ) : null}

        {run?.status === "recovery_required" ? (
          <div className="research-action">
            <StatusMessage tone="warning" priority="assertive">
              上一次付费调用的租约已过期。系统没有自动重试；若请求是否收费无法确认，预算已按最坏费用保守计入。
            </StatusMessage>
            <button
              className="primary-button"
              type="button"
              disabled={busy}
              onClick={() =>
                window.confirm("结束这次付费调用的对账？系统将保留保守记账，不会再次发送请求。") && void runAction(() =>
                  reconcileMarketResearchRecovery(run.id, {
                    confirm_end: true,
                    note: "用户在本地界面确认结束遗留调用，不发起第二次模型请求。",
                  }),
                )
              }
            >
              确认结束并保留保守记账
            </button>
          </div>
        ) : null}

        {run?.status === "failed" &&
        run.failure_code &&
        invalidSynthesisFailureCodes.has(run.failure_code) ? (
          <StatusMessage tone="warning" priority="assertive">
            DeepSeek 已响应，但内容没有通过受限协议校验，因此未生成、保存或开放任何可采纳的市场结论。
            审计只保留失败阶段、结构摘要、token 与费用，不保存无效响应原文。
          </StatusMessage>
        ) : null}

        {run ? (
          <SectionChoice className="research-audit" label="查看本次研究详情">
            <dl>
              <div>
                <dt>研究 ID</dt>
                <dd>{run.id}</dd>
              </div>
              <div>
                <dt>请求 / 响应模型</dt>
                <dd>
                  {run.model_id} / {run.response_model_id ?? "尚未收到可验证响应"}
                </dd>
              </div>
              <div>
                <dt>技能与能力范围</dt>
                <dd>
                  {run.skill_id}@{run.skill_version} · {run.capability_scope_id}
                </dd>
              </div>
              <div>
                <dt>当前目标</dt>
                <dd>{pathNames[run.goal_kind] ?? "目标待核对"}</dd>
              </div>
              <div>
                <dt>实际费用</dt>
                <dd>{payment.uncertain || unclear ? "待核实" : yuan(run.actual_cost_micros)}</dd>
              </div>
              <div>
                <dt>预算计入</dt>
                <dd>{yuan(run.accounted_cost_micros)}</dd>
              </div>
              <div>
                <dt>Token 用量</dt>
                <dd>
                  输入 {run.input_tokens} / 缓存输入 {run.cached_input_tokens} /
                  输出 {run.output_tokens}
                </dd>
              </div>
              <div>
                <dt>复核状态</dt>
                <dd>{labelFor(run.review_status)}</dd>
              </div>
              <div>
                <dt>失败原因</dt>
                <dd>{run.failure_code ? <>
                  {failureLabel(run.failure_code) ?? "请先核对费用和来源，避免重复发送。"}
                  错误编号 {errorNumber(run.failure_code)}
                  <CopyErrorNumber text={"错误编号 " + errorNumber(run.failure_code)} />
                </> : "无"}</dd>
              </div>
            </dl>
          </SectionChoice>
        ) : null}

        {run?.synthesis && !run.synthesis_valid ? (
          <StatusMessage tone="warning" priority="assertive">
            该分析结果所依赖的来源已撤回，只保留审计记录，不能继续采纳。
          </StatusMessage>
        ) : null}

      </section>
      <section hidden={view !== "costs"} className="panel research-control">
        <section id="market-costs">
          <h3>费用记录</h3>
          {history.runs.length ? history.runs.map(item => <p key={item.id}>
            {localTime(item.created_at)} · {item.model_id} ·
            {(item.id === run?.id && (unclear || payment.uncertain)) || item.accounted_cost_micros > item.actual_cost_micros || item.status === "recovery_required"
              ? " 扣费待核实" : item.status === "synthesis_in_progress" ? " 处理中" : " 使用费用 " + yuan(item.actual_cost_micros)}
            {" · 预算计入 "}{yuan(item.accounted_cost_micros)}
          </p>) : <p>暂无记录</p>}
        </section>
        <SectionChoice className="research-audit" label="查看历史研究和操作记录">
          <p>最近 {history.runs.length} 次研究，{history.events.length} 条事件。</p>
          <ul>
            {history.events.slice(0, 20).map((event) => (
              <li key={event.id}>
                {new Date(event.occurred_at).toLocaleString("zh-CN")} ·{" "}
                {labelFor(event.event_type, "其他研究操作")} · 研究编号 {event.run_id}
                {typeof event.payload.actual_cost_micros === "number" && <p>实际费用 {yuan(event.payload.actual_cost_micros)}</p>}
                {typeof event.payload.usable_count === "number" && <p>可用来源 {event.payload.usable_count} 个</p>}
                {typeof event.payload.reason === "string" && <p>{failureLabel(event.payload.reason) ?? "请核对费用和访问条件。"}</p>}
                {typeof event.payload.decision === "string" && <p>复核决定：{labelFor(event.payload.decision)}</p>}
              </li>
            ))}
          </ul>
        </SectionChoice>
      </section>
    </div>
  );
}
