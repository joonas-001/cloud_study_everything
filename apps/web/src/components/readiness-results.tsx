"use client";

import { SectionChoice } from "./section-group";
import { useContext, useEffect, useState } from "react";
import type {
  CapabilityProfileResponse, LearningRunResponse, ReadinessEvaluationResponse, UserGoalResponse,
} from "@/generated/api-schema";
import { getCapabilityProfile, getLearningRun } from "@/lib/api";
import { checkDescription, EVIDENCE_LEVEL_COPY, EVIDENCE_STRENGTH_COPY } from "@/lib/evidence";
import { readinessRows, reviewLabel } from "@/lib/readiness";
import { reviewTime } from "@/lib/reviews";
import { ReviewActionContext, useReviewScope } from "./review-progress";

export function ReadinessResults({ evaluation, goal }: {
  evaluation: ReadinessEvaluationResponse; goal: UserGoalResponse;
}) {
  const [profile, setProfile] = useState<CapabilityProfileResponse | null>(null);
  const [run, setRun] = useState<LearningRunResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const openReview = useContext(ReviewActionContext);
  useReviewScope(run);

  useEffect(() => {
    const id = evaluation.learning_run_id;
    if (!id) return;
    const controller = new AbortController();
    const { signal } = controller;
    Promise.allSettled([getLearningRun(id, signal), getCapabilityProfile(id, signal)])
      .then(([learning, details]) => {
        if (signal.aborted) return;
        const matches = (item: LearningRunResponse | CapabilityProfileResponse) =>
          item.skill_id === goal.skill_id && item.skill_version === goal.skill_version;
        setRun(learning.status === "fulfilled" && learning.value.id === id && matches(learning.value)
          ? learning.value : null);
        setProfile(details.status === "fulfilled" && details.value.run_id === id && matches(details.value)
          ? details.value : null);
        setLoading(false);
      });
    return () => controller.abort();
  }, [evaluation.learning_run_id, goal, retry]);

  if (!evaluation.learning_run_id) return <p>本次评估缺少学习记录。</p>;
  if (loading) return <p role="status">正在核对练习和有效期…</p>;
  const rows = readinessRows(evaluation, profile);
  return <section className="readiness-questions" aria-label="六项能力">
    {(!run || !profile) && <p role="alert">
      部分记录读取失败，暂时无法核对全部题目或日期。
      <button className="text-button" onClick={() => { setLoading(true); setRetry(retry + 1); }}>重试</button>
    </p>}
    {rows.map(row => {
      const { recent, dimension } = row;
      const activity = run?.activities.find(task => task.id === recent?.activity_id);
      const level = dimension && EVIDENCE_LEVEL_COPY[dimension.evidence_level as keyof typeof EVIDENCE_LEVEL_COPY];
      const strength = recent && EVIDENCE_STRENGTH_COPY[recent.strength as keyof typeof EVIDENCE_STRENGTH_COPY];
      return <article key={row.id}>
        <header><h3>{row.question}</h3><strong>{row.state}</strong></header>
        {recent ? (
          <p>{row.reliable ? (row.expired ? "上次检查（已过期）" : "最近一次可信记录") : "最近一次提交（待核实）"} · <time dateTime={recent.created_at}>{reviewTime(recent.created_at)}</time>
            <br />{activity?.title ?? "题目名称待补"} · {strength ?? "检查结果待补"}
          </p>
        ) : <p>{row.state === "暂无记录" ? "还没有练习日期。" : "最近一次可信记录和日期待补。"}</p>}
        <p>下一步：{row.next}
          {row.id === "retention" && run && openReview &&
            <button className="text-button" type="button" aria-haspopup="dialog" aria-controls="review-progress"
              onClick={() => openReview()}>查看复习安排</button>}
        </p>
        <SectionChoice label="为什么这样判断">
          {recent && <p>{checkDescription(recent.method, recent.result)} ·
            {row.expired ? "已于" : "有效至"} {reviewTime(recent.expires_at)}
            {row.expired ? "过期，需重新检查。" : "。"}
          </p>}
          {dimension && <p>本次评估汇总了 {dimension.evidence_count} 条记录。{!row.expired && level?.boundary}</p>}
          {!row.reliable && recent && <p>这次提交不能单独证明你已独立做对。</p>}
          {!recent && dimension && dimension.evidence_count > 0 && <p>本次评估有汇总记录，但缺少可核对的练习明细。</p>}
          {row.flags.length > 0 && <p>待确认：{row.flags.map(reviewLabel).join("、")}。</p>}
          {!recent && !dimension && <p>本次评估缺少这项能力的明细。</p>}
        </SectionChoice>
      </article>;
    })}
  </section>;
}
