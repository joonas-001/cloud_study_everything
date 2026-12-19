"use client";

import { SectionChoice, SectionGroup } from "./section-group";
import { jobResult } from "@/lib/display-copy";
import { useReviewScope } from "./review-progress";

import { studyStatus } from "@/lib/evidence";

import Link from "next/link";
import { useMemo } from "react";
import { useCourseRun } from "./use-course-run";
import { usePageRead } from "./page-read";

import { PracticeHistory, type Citation } from "./practice-history";
import { CapabilityProfile, ProfileExport } from "@/components/capability-profile";
import { StatusMessage } from "@/components/status-message";
import {
  getCapabilityProfile,
  getLearningEvidence,
  listExperiments,
} from "@/lib/api";
import {
  DIMENSION_COPY,
  checkDescription,
  dimensionEvidence,
  EVIDENCE_DIMENSIONS,
  EVIDENCE_LEVEL_COPY,
  EVIDENCE_STRENGTH_COPY,
  evidenceActivityTitle,
  evidenceUpdatedAt,
  REVIEW_FLAG_COPY,
} from "@/lib/evidence";

function formatTime(value: string | null): string {
  if (!value) {
    return "暂无记录";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "时间不可用";
  }
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function EvidenceCenter({
  skillId,
  skillVersion,
  sources,
}: Readonly<{ skillId: string; skillVersion: string; sources: Citation[] }>) {
  const scope = [skillId, skillVersion];
  const latest = useCourseRun(skillId, skillVersion, true);
  const { data: run, loading, error } = latest;
  useReviewScope(run ?? null);
  const record = [...scope, run?.id];
  const checks = usePageRead(["evidence", ...record], async signal => {
    const item = await getLearningEvidence(run!.id, signal);
    if (item.run_id !== run!.id) throw new Error();
    return item;
  }, !!run);
  const details = usePageRead(["profile", ...record], async signal => {
    const item = await getCapabilityProfile(run!.id, signal);
    if (item.run_id !== run!.id) throw new Error();
    return item;
  }, !!run);
  const history = usePageRead(["experiments", ...scope], async signal =>
    (await listExperiments(undefined, signal)).filter(item =>
      item.skill_id === skillId && item.skill_version === skillVersion), !!run);
  const { data: evidence } = checks;
  const { data: profile, error: profileFailed } = details;
  const { data: experiments, error: jobsFailed } = history;

  const externalReviews = useMemo(
    () =>
      (experiments ?? []).flatMap((experiment) =>
        experiment.reviews.map((review) => ({ experiment, review })),
      ),
    [experiments],
  );
  const evaluations = new Map(profile?.domains.flatMap(domain => domain.capabilities.flatMap(capability =>
    capability.independent_reviews.map(review => [review.id, review] as const))));
  const jobs = (experiments ?? []).filter(item => item.path === "employment")
    .flatMap(item => item.actions).sort((a,b) => Date.parse(b.occurred_at) - Date.parse(a.occurred_at));
  const dimensions = evidence?.dimensions ?? run?.dimensions ?? [];
  const currentEvidence = useMemo(() => evidence?.evidence ?? [], [evidence]);


  if (loading) {
    return (
      <section className="panel loading-panel" role="status" aria-live="polite" aria-busy="true">
        <span className="loading-dot" aria-hidden="true" />
        正在加载学习记录…
      </section>
    );
  }

  if (error) {
    return (
      <StatusMessage tone="error" title="学习记录加载失败">
        {error}<button className="text-button" type="button" onClick={latest.retry}>重试</button>
      </StatusMessage>
    );
  }

  if (!run) {
    return (
      <div className="evidence-center">
        <SectionGroup persistent>
          <SectionChoice label="练习记录">
            <section className="m7-empty-state evidence-empty-state">
              <h2>暂无记录</h2>
              <p>完成练习后，这里会显示结果和复习安排。</p>
              <Link className="primary-button" href="/learning">进入学习</Link>
            </section>
          </SectionChoice>
          <SectionChoice label="按能力查看"><p>暂无记录</p></SectionChoice>
          <SectionChoice label="他人评价"><p>暂无记录</p></SectionChoice>
          <SectionChoice label="求职记录"><p>暂无记录</p></SectionChoice>
          <SectionChoice label="导出"><p>暂无可导出的学习记录。</p></SectionChoice>
        </SectionGroup>
      </div>
    );
  }

  return (
    <div className="evidence-center">
      <SectionGroup persistent>
      <SectionChoice className="history-fold practice-fold" label="练习记录">
        <PracticeHistory run={run} records={currentEvidence} sources={sources} pending={!evidence} failed={!!checks.error} />
      </SectionChoice>
      <SectionChoice className="history-fold profile-fold" label="按能力查看">
      <section className="evidence-scope-bar" aria-label="证据适用范围">
        <div>
          <span>当前视图</span>
          <strong>最近一次学习</strong>

        </div>
        <div>
          <span>课程版本</span>
          <strong>
            {run.skill_id}@{run.skill_version}
          </strong>

        </div>
        <div>
          <span>学习状态</span>
          <strong>{studyStatus(run.status)}</strong>
          <small>更新于 {formatTime(evidenceUpdatedAt(dimensions))}</small>
        </div>
      </section>

      {evidence ? <>
      <section className="evidence-board" aria-labelledby="six-dimension-title">
        <header className="evidence-board__header">
          <div>

            <h2 id="six-dimension-title">六项能力记录</h2>
          </div>
          <p>每项结果只代表对应练习的表现。</p>
        </header>
        <div className="evidence-dimension-board">
          {EVIDENCE_DIMENSIONS.map((dimensionId) => {
            const dimension = dimensions.find(
              (item) => item.dimension === dimensionId,
            ) ?? {
                dimension: dimensionId,
                evidence_count: 0,
                evidence_level: "none" as const,
                review_flags: [],
                updated_at: "",
              };
            const records = dimensionEvidence(dimensionId, currentEvidence);
            const level = EVIDENCE_LEVEL_COPY[dimension.evidence_level];
            return (
              <article
                className={`evidence-dimension evidence-level--${dimension.evidence_level}`}
                key={dimensionId}
              >
                <header>
                  <div>
                    <span>{DIMENSION_COPY[dimensionId].title}</span>
                    <h3>{level.label}</h3>
                  </div>
                  <strong aria-label={`${level.order} / 4`}>
                    {level.order}
                    <small>/4</small>
                  </strong>
                </header>
                <p>{DIMENSION_COPY[dimensionId].question}</p>
                <div className="evidence-meter" aria-hidden="true">
                  <span style={{ width: `${level.order * 25}%` }} />
                </div>
                <dl>
                  <div>
                    <dt>当前记录</dt>
                    <dd>{dimension.evidence_count} 条</dd>
                  </div>
                  <div>
                    <dt>最近更新</dt>
                    <dd>{formatTime(dimension.updated_at)}</dd>
                  </div>
                </dl>
                <p className="evidence-boundary">{level.boundary}</p>
                {dimension.review_flags.length ? (
                  <ul className="evidence-flags">
                    {dimension.review_flags.map((flag) => (
                      <li key={flag}>{REVIEW_FLAG_COPY[flag]}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="evidence-no-flag">当前无附加待办</span>
                )}
                {records.length ? (
                  <SectionChoice label="查看该维度记录">
                    <ol>
                      {records.map((item) => (
                        <li key={item.id}>
                          <strong>
                            {evidenceActivityTitle(item, run.activities)}
                          </strong>
                          <span>
                            {EVIDENCE_STRENGTH_COPY[item.strength]} · {checkDescription(item.method, item.result)}
                          </span>
                          <small>
                            {formatTime(item.created_at)} · 标准 {item.criterion_id}
                          </small>
                        </li>
                      ))}
                    </ol>
                  </SectionChoice>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>

      <section
        className="evidence-limitations"
        aria-labelledby="evidence-limitations-title"
      >
        <div>
          <span className="eyebrow">适用范围</span>
          <h2 id="evidence-limitations-title">当前不能证明什么</h2>
        </div>
        <ul>
          {evidence.limitations.map((item) => (
            <li key={item}>{item}</li>
          ))}
          <li>
            学习记录不会自动解锁进阶课程或求职实践。
          </li>
          <li>他人的评审意见单独显示，不会自动改变能力等级。</li>
        </ul>
      </section>

      </> : <p>{checks.error ? "检查结果读取失败。" : "正在读取检查结果…"}</p>}
      {profile ? <CapabilityProfile profile={profile} /> : <p>{profileFailed ? "能力详情加载失败。" : "正在读取能力详情…"}</p>}
      </SectionChoice>
      <SectionChoice className="history-fold" label="他人评价">
        {Array.from(evaluations.values()).map(review => (
          <div className="history-line" key={review.id}>
            <span>{DIMENSION_COPY[review.dimension as keyof typeof DIMENSION_COPY]?.title ?? "练习"} · {review.reviewer_relationship}
              <small>{formatTime(review.reviewed_at)} · {review.expired ? "已过期" : "有效至 " + formatTime(review.expires_at)}</small>
            </span>
            <strong>{{ meets: "符合要求", needs_work: "需改进", uncertain: "不确定" }[review.conclusion]}</strong>
          </div>
        ))}
        {externalReviews.map(({ review }) => (
          <div className="history-line" key={review.id}>
            <span>{review.dimension === "transfer" ? "迁移" : "作品"} · {review.review_scope}
              <small>{formatTime(review.reviewed_at)} · {review.rubric_id}@{review.rubric_version}</small>
            </span>
            <strong>{review.conclusion === "passed" ? "通过" : "需改进"}</strong>
          </div>
        ))}
        {profileFailed || jobsFailed ? <p>部分评价加载失败。</p> : !profile || !experiments ?
          <p>正在读取评价…</p> : !evaluations.size && !externalReviews.length && <p>暂无记录</p>}
      </SectionChoice>
      <SectionChoice className="history-fold" label="求职记录">
        {jobsFailed ? <p>求职记录加载失败。</p> : !experiments ? <p>正在读取求职记录…</p> :
          jobs.length ? jobs.map(job => <div className="history-line" key={job.id}>
            <span>{job.description}<small>{formatTime(job.occurred_at)} · {jobResult(job.result)}</small></span>
          </div>) : <p>暂无记录</p>}
        <Link href="/experiments">查看求职计划</Link>
      </SectionChoice>
      <SectionChoice className="history-fold" label="导出">
        {profile ? <ProfileExport profile={profile} /> : <p>{profileFailed ? "能力档案加载失败，暂时无法导出。" : "正在读取能力档案…"}</p>}
      </SectionChoice>
      </SectionGroup>
      {[checks, details, history].map((item, index) => item.error && <p role="alert" key={index}>
        {["练习检查结果", "能力详情", "求职记录"][index]}读取失败。{item.error}
        <button className="text-button" type="button" onClick={item.retry}>重试</button></p>)}
    </div>
  );
}
