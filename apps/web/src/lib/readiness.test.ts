import type { CapabilityProfileEvidenceResponse, CapabilityProfileResponse, ReadinessEvaluationResponse } from "@/generated/api-schema";
import { describe, expect, it } from "vitest";

import {
  comparisonPaths,
  factorLabel,
  gapLabel,
  limitationCopy,
  readinessRows,
  evidenceDimensions,
  isMonetizationGoal,
  readinessStatusCopy,
  reasonCodeCopy,
} from "./readiness";

describe("readiness presentation rules", () => {
  it("does not force exams or learning goals into monetization", () => {
    expect(isMonetizationGoal("exam")).toBe(false);
    expect(isMonetizationGoal("learning")).toBe(false);
    expect(readinessStatusCopy("not_applicable").title).toContain("学习记录");
  });

  it("keeps stable reason codes understandable", () => {
    expect(reasonCodeCopy("evidence_dimension_missing:artifact")).toContain(
      "作品证据",
    );
    expect(reasonCodeCopy("experiment_threshold_unconfirmed")).toContain(
      "求职条件",
    );
  });

  it("defensively reads evidence and comparison payloads", () => {
    expect(evidenceDimensions(null)).toEqual([]);
    expect(comparisonPaths(null)).toEqual([]);
  });
});

describe("逐项核对可信记录", () => {
  const record: CapabilityProfileEvidenceResponse = {
    id: "check", activity_id: "activity", attempt_id: "attempt", criterion_id: "criterion",
    dimension: "operation", language: "python", runner: null, method: "runner", strength: "verified",
    result: "passed", superseded_at: null, expired: false, review_flags: [],
    created_at: "2026-11-01T15:00:00", expires_at: "2027-01-30T15:00:00Z",
  };
  function rows(evidence: CapabilityProfileEvidenceResponse[], flags: string[] = []) {
    const profile = { domains: [{ capabilities: [{ evidence }] }] } as CapabilityProfileResponse;
    const evaluation: ReadinessEvaluationResponse = {
      goal_selection_id: "g", id: "e", learning_run_id: "r", market_snapshot_id: null,
      input_sha256: "", policy_id: "", policy_version: "", schema_version: "1",
      status: "not_applicable", reason_codes: [], limitations: [],
      created_at: "2026-12-01T00:00:00Z",
      evidence_snapshot: { dimensions: [
        { dimension: "operation", evidence_count: evidence.length, review_flags: flags },
        { dimension: "retention", evidence_count: 0, review_flags: ["retention_due"] },
      ] },
    };
    return readinessRows(evaluation, profile);
  }

  it("采用最近一次通过的实际检查，排除自评、被替代的记录及评估之后的回答", () => {
    const data = rows([
      { ...record, id: "older", created_at: "2026-10-20T00:00:00Z" }, record,
      { ...record, id: "self", method: "self_review", strength: "limited", created_at: "2026-11-12T00:00:00Z" },
      { ...record, id: "old", created_at: "2026-11-20T00:00:00Z", superseded_at: "2026-11-21T00:00:00Z" },
      { ...record, id: "future", created_at: "2026-12-01T01:00:00" },
    ]);
    expect(data).toHaveLength(6);
    expect(data[1].recent?.id).toBe("check");
    expect(data[1].recent?.created_at).toBe("2026-11-01T15:00:00Z");
    expect(data[4]).toMatchObject({ state: "暂无记录", next: "隔一段时间再试一次" });
  });

  it("分开显示过期、待复核和缺失，无检查记录不声称通过", () => {
    expect(rows([{ ...record, expired: true }])[1].state).toBe("结果已过期");
    expect(rows([record], ["source_review_pending"])[1].state).toBe("需要复核");
    expect(rows([{ ...record, method: "self_review", strength: "limited" }])[1])
      .toMatchObject({ reliable: false, state: "需要复核" });
    expect(rows([])[1].state).toBe("暂无记录");
  });

  it("将比较和复核信息转换为中文", () => {
    expect(reasonCodeCopy("review_flag_blocking:retention_due")).toContain("复习");
    expect(gapLabel("independent_artifact_review_unavailable")).toContain("作品");
    expect(factorLabel({ dimension: "entry_cost", signal: "medium" })).toBe("起步成本：中");
    expect(limitationCopy("真实用户不会得到 experiment_ready。")).not.toContain("experiment_ready");
    expect(limitationCopy("4A 的文本、自评")).toBe("文本、自评");
  });
});
