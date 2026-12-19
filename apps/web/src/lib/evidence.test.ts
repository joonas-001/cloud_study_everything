import { describe, expect, it } from "vitest";

import type {
  LearningActivityResponse,
  MasteryDimensionResponse,
  MasteryEvidenceItemResponse,
} from "@/generated/api-schema";

import {
  practiceHistory,
  dimensionEvidence,
  evidenceActivityTitle,
  evidenceUpdatedAt,
} from "./evidence";

function evidence(overrides: Partial<MasteryEvidenceItemResponse> = {}): MasteryEvidenceItemResponse {
  return {
    activity_id: "activity-1",
    attempt_id: "attempt-1",
    capability_ids: ["p-control-flow"],
    created_at: "2026-08-12T08:00:00Z",
    criterion_id: "criterion-1",
    dimension: "understanding",
    id: "evidence-1",
    language: "none",
    method: "deterministic",
    result: "passed",
    review_flags: [],
    strength: "supported",
    superseded_at: null,
    ...overrides,
  };
}

describe("evidence center projections", () => {
  it("keeps dimensions scoped and excludes superseded records", () => {
    const current = evidence();
    const older = evidence({ id: "evidence-2", created_at: "2026-08-11T08:00:00Z" });
    const superseded = evidence({ id: "evidence-3", superseded_at: "2026-08-13T08:00:00Z" });
    const other = evidence({ id: "evidence-4", dimension: "operation" });

    expect(dimensionEvidence("understanding", [older, other, superseded, current])).toEqual([
      current,
      older,
    ]);
  });

  it("uses activity titles only when the current response contains them", () => {
    const activity = { id: "activity-1", title: "边界处理检查" } as LearningActivityResponse;
    expect(evidenceActivityTitle(evidence(), [activity])).toBe("边界处理检查");
    expect(evidenceActivityTitle(evidence({ activity_id: "missing" }), [activity])).toContain(
      "历史活动",
    );
  });

  it("reports the newest dimension update without inventing an aggregate", () => {
    const dimensions = [
      { updated_at: "2026-08-11T08:00:00Z" },
      { updated_at: "2026-08-12T08:00:00Z" },
    ] as MasteryDimensionResponse[];
    expect(evidenceUpdatedAt(dimensions)).toBe("2026-08-12T08:00:00Z");
    expect(evidenceUpdatedAt([])).toBeNull();
  });
});

describe("练习记录", () => {
  const makeTask = (id: string, dates: string[]): LearningActivityResponse => ({
    activity_roles: [], available_at: null, capability_ids: [], completed_at: null,
    completion_rule: "runner_pass", estimated_minutes: 10, evidence_ceiling: "verified",
    language: "python", overdue: false, prompt: "", reason: "", required: true,
    runner_task_id: null, sequence: 1, source_ids: [], status: "available",
    submission_fields: [], template_activity_id: id, title: id,
    id, type: "code_text", attempts: dates.map((created_at, index) => ({
      id: id + "-" + index, created_at, revision: index + 1, evaluations: [],
      corrects_attempt_id: null, submission: {}, runner_invocations: [],
    })),
  });

  it("按当次提交匹配证据，按实际时间倒序，不把新结果算到旧版本上", () => {
    const first = makeTask("a", ["2026-09-01T10:00:00+08:00", "2026-09-01T07:00:00Z"]);
    const second = makeTask("b", ["2026-09-01T06:00:00Z"]);
    const rows = practiceHistory([first, second], [
      evidence({ activity_id: "a", attempt_id: "a-1", strength: "verified" }),
      evidence({ activity_id: "b", attempt_id: "b-0", strength: "retained" }),
      evidence({ activity_id: "other", attempt_id: "a-0", strength: "retained" }),
    ]);
    expect(rows.map(row => [row.attempt.id, row.result])).toEqual([
      ["a-1", "代码测试通过"], ["b-0", "复习测试通过"], ["a-0", "已提交"],
    ]);
  });

  it("阅读确认不算练习，参加复习不等同于复习测试通过", () => {
    const task = makeTask("a", ["2026-09-01T06:00:00Z"]);
    expect(practiceHistory([{ ...task, type: "study" }], [])).toEqual([]);
    expect(practiceHistory([task], [evidence({
      activity_id: "a", attempt_id: "a-0", strength: "retained_limited",
    })])[0].result).toBe("已参加复习");
  });
});
