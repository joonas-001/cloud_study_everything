import type {
  ActivityAttemptResponse,
  LearningActivityResponse,
  MasteryDimensionResponse,
  MasteryEvidenceItemResponse,
} from "@/generated/api-schema";

export const EVIDENCE_DIMENSIONS = [
  "understanding",
  "operation",
  "transfer",
  "artifact",
  "retention",
  "correction",
] as const;

export type EvidenceDimensionId = (typeof EVIDENCE_DIMENSIONS)[number];

export const DIMENSION_COPY: Record<
  EvidenceDimensionId,
  { title: string; question: string }
> = {
  understanding: { title: "知识理解", question: "能否解释概念、边界与联系？" },
  operation: { title: "操作能力", question: "能否独立完成代表性任务？" },
  transfer: { title: "迁移能力", question: "能否在陌生情境中应用？" },
  artifact: { title: "作品证据", question: "是否存在可检查的真实成果？" },
  retention: { title: "保持程度", question: "间隔后是否仍能完成任务？" },
  correction: { title: "纠错能力", question: "能否定位原因并完成修正？" },
};

export const EVIDENCE_LEVEL_COPY: Record<
  MasteryDimensionResponse["evidence_level"],
  { label: string; order: number; boundary: string }
> = {
  none: { label: "暂无记录", order: 0, boundary: "还没有相关练习记录。" },
  limited: { label: "有初步记录", order: 1, boundary: "还需要进一步检查回答是否正确。" },
  supported: { label: "通过基础检查", order: 2, boundary: "通过了本题的检查，还没有通过代码测试或复习测试。" },
  verified: { label: "代码测试通过", order: 3, boundary: "代码通过了这道题的测试。" },
  retained: { label: "复习测试通过", order: 4, boundary: "隔了一段时间，你仍能完成这项练习。" },
};

export const REVIEW_FLAG_COPY: Record<
  MasteryDimensionResponse["review_flags"][number],
  string
> = {
  manual_review_pending: "等待他人评价",
  retention_due: "等待复习",
  source_review_pending: "待确认参考资料",
  version_mismatch: "课程版本不同",
};

export const EVIDENCE_STRENGTH_COPY: Record<
  MasteryEvidenceItemResponse["strength"],
  string
> = {
  limited: "初步记录",
  supported: "通过基础检查",
  retained_limited: "已参加复习",
  verified: "代码测试通过",
  retained: "复习测试通过",
};

export function evidenceActivityTitle(
  evidence: MasteryEvidenceItemResponse,
  activities: readonly LearningActivityResponse[],
): string {
  return activities.find((activity) => activity.id === evidence.activity_id)?.title ??
    "历史活动（未记录标题）";
}

export function dimensionEvidence(
  dimension: EvidenceDimensionId,
  evidence: readonly MasteryEvidenceItemResponse[],
): MasteryEvidenceItemResponse[] {
  return evidence
    .filter((item) => item.dimension === dimension && item.superseded_at === null)
    .sort((left, right) => right.created_at.localeCompare(left.created_at));
}

export function evidenceUpdatedAt(dimensions: readonly MasteryDimensionResponse[]): string | null {
  const values = dimensions
    .map((dimension) => dimension.updated_at)
    .filter(Boolean)
    .sort((left, right) => right.localeCompare(left));
  return values[0] ?? null;
}

export function studyStatus(status: string) {
  const names: Record<string, string> = { active: "学习中", paused: "已暂停", retention_pending: "待复习", completed: "已完成", ended: "已结束" };
  return names[status] ?? "暂无状态";
}

export function attemptResult(attempt: ActivityAttemptResponse, records: readonly MasteryEvidenceItemResponse[]) {
  const strengths = new Set(records.filter(item => item.attempt_id === attempt.id).map(item => item.strength));
  if (strengths.has("retained")) return EVIDENCE_LEVEL_COPY.retained.label;
  if (strengths.has("verified")) return EVIDENCE_LEVEL_COPY.verified.label;
  const check = attempt.evaluations.at(-1);
  if (check?.method === "runner" && check.detail.status === "infrastructure_error") return "运行环境不可用";
  if (check?.result === "failed") return "未通过";
  if (check?.result === "uncertain") return "不确定";
  if (strengths.has("supported")) return EVIDENCE_LEVEL_COPY.supported.label;
  if (strengths.has("retained_limited")) return EVIDENCE_STRENGTH_COPY.retained_limited;
  return "已提交";
}

export function practiceHistory(activities: readonly LearningActivityResponse[], evidence: readonly MasteryEvidenceItemResponse[]) {
  const byTask = new Map<string, MasteryEvidenceItemResponse[]>();
  for (const item of evidence) {
    const records = byTask.get(item.activity_id) ?? [];
    records.push(item);
    byTask.set(item.activity_id, records);
  }
  return activities.filter(activity => activity.type !== "study").flatMap(activity => activity.attempts.map(attempt => ({
    activity, attempt, result: attemptResult(attempt, byTask.get(activity.id) ?? []),
  }))).sort((a, b) => Date.parse(b.attempt.created_at) - Date.parse(a.attempt.created_at) ||
    b.attempt.revision - a.attempt.revision);
}

const methods = {
  deterministic: "规则检查", self_review: "自我评价", review_pending: "等待检查",
  not_executable: "未执行代码", runner: "代码测试",
};
const results = {
  submitted: "已提交", failed: "未通过", passed: "通过", uncertain: "不确定",
  review_pending: "待检查", not_executable: "未执行",
};

export function checkDescription(method: string, result: string) {
  const label = methods[method as keyof typeof methods] ?? "检查方式待补";
  const outcome = results[result as keyof typeof results] ?? "暂无记录";
  return label === outcome ? label : label + " · " + outcome;
}
