import { describe, expect, it } from "vitest";
import type {
  CapabilityScopeResponse, ExperimentResponse, ReadinessHistoryResponse, UserGoalResponse,
} from "@/generated/api-schema";
import { canRecordJob, GOALS, latestGoalEvaluation } from "./goals";

const identity = { skill_id: "skill", skill_version: "2", capability_scope_id: "scope" };
const scope: CapabilityScopeResponse = {
  ...identity, learning_run_id: "run", learning_run_status: "active", created_at: "2026-01-01",
  scope_statement: "当前课程", dimensions: [],
};
const goal: UserGoalResponse = {
  ...identity, id: "goal", created_at: "2026-01-02", goal_kind: "employment",
  market_comparison_applicable: true, custom_label: null, schema_version: "1", superseded_at: null,
};
const job = {
  ...identity, learning_run_id: "run", goal_selection_id: "goal", path: "employment",
  status: "active", gate_level: "action_ready", ended_at: null, external_action_mode: "manual_record_only",
} as ExperimentResponse;

describe("目标主页", () => {
  it("提供六种目标", () => {
    expect(GOALS.map(item => item.value)).toEqual([
      "learning", "exam", "employment", "freelancing", "productization", "other",
    ]);
  });

  it("同一能力范围也不能复用上一目标或另一份学习记录的评估", () => {
    const entry = {
      id: "current", goal_selection_id: "goal", learning_run_id: "run", created_at: "2026-01-03",
      evidence_snapshot: {}, input_sha256: "", limitations: [], market_snapshot_id: null,
      policy_id: "p", policy_version: "1", reason_codes: [], schema_version: "1", status: "not_ready" as const,
    };
    const history: ReadinessHistoryResponse = {
      goal, comparisons: [], events: [], evaluations: [
        { ...entry, id: "other", learning_run_id: "another", created_at: "2026-01-05" },
        { ...entry, id: "old", goal_selection_id: "previous", created_at: "2026-01-04" },
      ],
    };
    expect(latestGoalEvaluation(scope, goal, history)).toBeNull();
    history.evaluations.push(entry);
    expect(latestGoalEvaluation(scope, goal, history)?.id).toBe("current");
    expect(latestGoalEvaluation(scope, { ...goal, id: "new" }, history)).toBeNull();
    expect(latestGoalEvaluation(scope, goal, { ...history, goal: { ...goal, superseded_at: "2026-01-06" } })).toBeNull();
  });

  it("仅当前就业目标下同一记录的进行中计划可进入求职操作", () => {
    expect(canRecordJob(scope, goal, job)).toBe(true);
    const blocked: Partial<ExperimentResponse>[] = [
      { external_action_mode: "other" }, { status: "paused" }, { status: "draft" }, { gate_level: "local_ready" }, { gate_level: "blocked" },
      { path: "freelancing" }, { learning_run_id: "other" }, { goal_selection_id: "previous" },
      { capability_scope_id: "other" }, { skill_version: "1" }, { skill_id: "other" },
    ];
    for (const value of blocked) expect(canRecordJob(scope, goal, { ...job, ...value })).toBe(false);
    for (const item of GOALS) {
      expect(canRecordJob(scope, { ...goal, goal_kind: item.value }, job)).toBe(item.value === "employment");
    }
    expect(canRecordJob(scope, { ...goal, superseded_at: "2026-01-06" }, job)).toBe(false);
  });
});
