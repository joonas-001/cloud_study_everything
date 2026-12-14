import type {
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
