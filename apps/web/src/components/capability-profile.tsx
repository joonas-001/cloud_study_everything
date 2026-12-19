"use client";

import { SectionChoice, SectionGroup } from "./section-group";
import { studyStatus } from "@/lib/evidence";

import { useState } from "react";

import type {
  CapabilityProfileItemResponse,
  CapabilityProfileResponse,
} from "@/generated/api-schema";
import { exportCapabilityProfile, messageForError } from "@/lib/api";
import {
  DIMENSION_COPY,
  checkDescription,
  EVIDENCE_STRENGTH_COPY,
  EVIDENCE_LEVEL_COPY,
  REVIEW_FLAG_COPY,
  type EvidenceDimensionId,
} from "@/lib/evidence";

function numeric(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function formatTime(value: string | null): string {
  if (!value) return "尚无";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "时间不可用";
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

function capabilityEvidenceCount(capability: CapabilityProfileItemResponse): number {
  return capability.dimensions.reduce((total, item) => total + item.evidence_count, 0);
}

function capabilityFlags(capability: CapabilityProfileItemResponse): string[] {
  return Array.from(new Set(capability.dimensions.flatMap((item) => item.review_flags)));
}

export function ProfileExport({
  profile,
}: Readonly<{ profile: CapabilityProfileResponse }>) {
  const [exporting, setExporting] = useState<"json" | "csv" | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  async function download(format: "json" | "csv") {
    setExporting(format);
    setExportError(null);
    try {
      const blob = await exportCapabilityProfile(profile.run_id, format);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `cloud-study-capability-profile-${profile.skill_id}-${profile.skill_version}.${format}`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (reason: unknown) {
      setExportError(messageForError(reason));
    } finally {
      setExporting(null);
    }
  }

  return (
    <>
      <p>仅导出本次学习的能力档案，不包含回答正文、密钥或金额。</p>
        <div className="capability-profile__actions no-print" aria-label="档案导出操作">
          <button
            className="secondary-button"
            disabled={exporting !== null}
            onClick={() => void download("json")}
            type="button"
          >
            {exporting === "json" ? "正在导出…" : "导出 JSON"}
          </button>
          <button
            className="secondary-button"
            disabled={exporting !== null}
            onClick={() => void download("csv")}
            type="button"
          >
            {exporting === "csv" ? "正在导出…" : "导出 CSV"}
          </button>
          <button className="secondary-button" onClick={() => window.print()} type="button">
            本地打印
          </button>
        </div>
      {exportError ? (
        <p className="error-banner" role="alert">
          {exportError}
        </p>
      ) : null}

    </>
  );
}

export function CapabilityProfile({
  profile,
}: Readonly<{ profile: CapabilityProfileResponse }>) {
  const summary = profile.summary;
  const alignment = profile.plan_alignment;
  const shadow = profile.shadow_evaluation;

  return (
    <section className="capability-profile print-surface" aria-labelledby="capability-profile-title">
      <header className="capability-profile__header">
        <div>
          <span className="eyebrow">能力档案</span>
          <h2 id="capability-profile-title">能力详情</h2>
          <p>
            档案只汇总当前执行与课程版本的结构化证据，不包含提交正文、密钥、金额，也不生成证书或公开链接。
          </p>
        </div>
      </header>

      <div className="capability-profile__scope" aria-label="档案精确范围">
        <div>
          <span>课程版本</span>
          <strong>{profile.skill_id}@{profile.skill_version}</strong>
          <small>{profile.skill_title}</small>
        </div>
        <div>
          <span>学习状态</span>
          <strong>{studyStatus(profile.run_status)}</strong>

        </div>
        <div>
          <span>统计方式</span>
          <strong>{profile.scope_status === "scoped" ? "按知识点统计" : "旧记录未区分知识点"}</strong>
          <small>生成于 {formatTime(profile.generated_at)}</small>
        </div>
      </div>

      <div className="capability-profile__metrics" aria-label="档案摘要">
        <article>
          <span>能力范围</span>
          <strong>{numeric(summary.capability_count)}</strong>
          <small>有记录 {numeric(summary.evidenced_capability_count)} 项</small>
        </article>
        <article>
          <span>尝试</span>
          <strong>{numeric(summary.attempt_count)}</strong>
          <small>仅统计已记录的练习</small>
        </article>
        <article>
          <span>当前证据</span>
          <strong>{numeric(summary.active_evidence_count)}</strong>
          <small>已排除被后续纠错取代的记录</small>
        </article>
        <article>
          <span>独立真人评审</span>
          <strong>{numeric(summary.independent_review_count)}</strong>
          <small>自评与 AI 自评不计入</small>
        </article>
      </div>

      <section className="capability-profile__analysis" aria-labelledby="learning-analysis-title">
        <div>
          <span className="eyebrow">学习效果</span>
          <h3 id="learning-analysis-title">计划偏差用于重排，不用于惩罚</h3>
        </div>
        <dl>
          <div>
            <dt>计划估算</dt>
            <dd>{numeric(alignment.scheduled_estimated_minutes)} 分钟</dd>
          </div>
          <div>
            <dt>已完成任务估算</dt>
            <dd>{numeric(alignment.completed_estimated_minutes)} 分钟</dd>
          </div>
          <div>
            <dt>待完成估算</dt>
            <dd>{numeric(alignment.unfinished_estimated_minutes)} 分钟</dd>
          </div>
        </dl>
        <p>{String(alignment.meaning ?? "不使用页面停留时长推断掌握。")}</p>
      </section>

      <div className="capability-domain-list">
        <SectionGroup>
        {profile.domains.map((domain) => {
          const evidenced = domain.capabilities.filter(capabilityEvidenceCount).length;
          return (
            <SectionChoice className="capability-domain" key={domain.id} open={evidenced > 0}
              label={domain.title}>
              <h3 className="domain-print-title">{domain.title}</h3>
              <p>{domain.id} · {domain.capabilities.length} 个范围 · {evidenced} 个已有记录</p>
              <div className="capability-domain__grid">
                {domain.capabilities.map((capability) => (
                  <article className="capability-card" key={capability.id}>
                    <header>
                      <div>
                        <span>{capability.id}</span>
                        <h4>{capability.title}</h4>
                      </div>
                      <strong>{capabilityEvidenceCount(capability)} 条</strong>
                    </header>
                    <div className="capability-card__levels" aria-label="六维范围证据">
                      {capability.dimensions
                        .filter((item) => item.evidence_level !== "none")
                        .map((item) => (
                          <span key={item.dimension}>
                            {DIMENSION_COPY[item.dimension as EvidenceDimensionId].title}：
                            {EVIDENCE_LEVEL_COPY[item.evidence_level].label}
                            {item.expired_count ? `（${item.expired_count} 条过期）` : ""}
                          </span>
                        ))}
                      {capabilityEvidenceCount(capability) === 0 ? (
                        <span>还没有相关练习记录。</span>
                      ) : null}
                      {capabilityFlags(capability).map((flag) => (
                        <span key={flag}>
                          待办：{REVIEW_FLAG_COPY[flag as keyof typeof REVIEW_FLAG_COPY] ?? "待核对"}
                        </span>
                      ))}
                    </div>
                    <dl className="capability-card__analytics">
                      <div><dt>尝试</dt><dd>{capability.analytics.attempt_count}</dd></div>
                      <div><dt>通过</dt><dd>{capability.analytics.passed_count}</dd></div>
                      <div><dt>失败</dt><dd>{capability.analytics.failed_count}</dd></div>
                      <div><dt>不确定</dt><dd>{capability.analytics.uncertain_count}</dd></div>
                      <div><dt>纠错</dt><dd>{capability.analytics.correction_count}</dd></div>
                      <div><dt>逾期复测</dt><dd>{capability.analytics.review_overdue_count}</dd></div>
                    </dl>
                    <p className="capability-card__proof"><strong>能证明：</strong>{capability.can_prove}</p>
                    <p className="capability-card__limit"><strong>不能证明：</strong>{capability.cannot_prove[0]}</p>
                    {capability.evidence.length ? (
                      <SectionChoice className="capability-card__records" label="查看练习和检查结果">
                        <ol>
                          {capability.evidence.map((item) => (
                            <li key={item.id}>
                              <strong>{DIMENSION_COPY[item.dimension as EvidenceDimensionId]?.title ?? "相关能力"} · {EVIDENCE_STRENGTH_COPY[item.strength as keyof typeof EVIDENCE_STRENGTH_COPY] ?? "暂无记录"}</strong>
                              <span>{checkDescription(item.method, item.result)}{item.language === "cpp" ? " · C++" : item.language === "python" ? " · Python" : ""}</span>
                              <small>
                                {formatTime(item.created_at)} · {item.expired ? "已过期" : `有效至 ${formatTime(item.expires_at)}`}
                              </small>
                              {item.runner ? (
                                <small>
                                  Runner {String(item.runner.runtime_profile_id ?? "未知运行时")}@
                                  {String(item.runner.runtime_profile_version ?? "未知版本")} ·
                                  协议 {String(item.runner.protocol_version ?? "未知")}
                                </small>
                              ) : null}
                            </li>
                          ))}
                        </ol>
                      </SectionChoice>
                    ) : null}
                  </article>
                ))}
              </div>
            </SectionChoice>
          );
        })}
        </SectionGroup>
      </div>

      <section className="shadow-evaluation" aria-labelledby="shadow-evaluation-title">
        <div>
          <span className="eyebrow">复习策略试算</span>
          <h3 id="shadow-evaluation-title">复习方案试算</h3>
        </div>
        <div>
          <strong>{shadow.status === "insufficient_data" ? "样本不足，不形成比较结论" : "已有离线候选比较样本"}</strong>
          <p>
            当前 {shadow.sample_count} 个最小化复习结果样本；候选预测和记忆概率均不向界面暴露。
            权威任务仍固定为 1、2、4、7、15 天。
          </p>
          <small>
            {shadow.model_id}@{shadow.model_version} · 模型锁 {shadow.model_sha256.slice(0, 16)}…
          </small>
        </div>
        <ul>
          <li>是否影响任务：{shadow.affects_tasks ? "是" : "否"}</li>
          <li>是否影响证据：{shadow.affects_evidence ? "是" : "否"}</li>
          <li>是否影响用户结论：{shadow.affects_user_conclusions ? "是" : "否"}</li>
        </ul>
      </section>

      <section className="capability-profile__limitations">
        <h3>档案边界</h3>
        <ul>{profile.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
    </section>
  );
}
