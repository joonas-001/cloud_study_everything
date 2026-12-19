import { describe, expect, it } from "vitest";

import {
  currentStage, gapLink,
  availableExperimentActions,
  experimentGateCopy,
  experimentReasonCopy,
} from "./experiments";

describe("experiment presentation", () => {
  it("keeps local readiness distinct from real action readiness", () => {
    expect(experimentGateCopy("local_ready").title).toContain("本地");
    expect(experimentGateCopy("action_ready").description).toContain("不会");
  });

  it("explains scoped evidence and review gaps", () => {
    expect(experimentReasonCopy("operation_verified_required")).toContain("代码测试");
    expect(
      experimentReasonCopy("review_flag_blocking:artifact:source_review_pending"),
    ).toContain("作品证据：待确认参考资料");
  });

  it("does not expose transitions from terminal states", () => {
    expect(availableExperimentActions("completed")).toEqual([]);
    expect(availableExperimentActions("active")).toContain("paused");
  });
});

describe("求职步骤", () => {
  const plan = {
    status: "active", ended_at: null, actions: [], outcomes: [], gate_reason_codes: [],
  } as unknown as NonNullable<Parameters<typeof currentStage>[0]>;

  it("区分草稿、缺评价、可记录和历史", () => {
    expect(currentStage(null, false, false)).toBe(0);
    expect(currentStage({ ...plan, gate_reason_codes: ["independent_transfer_review_required"] }, false, false)).toBe(1);
    expect(currentStage(plan, true, false)).toBe(2);
    expect(currentStage(plan, false, true)).toBe(3);
    expect(currentStage({ ...plan, status: "ended" }, false, false)).toBe(3);
    expect(currentStage({ ...plan, status: "paused" }, false, false)).toBe(0);
  });

  it("提供对应补齐入口，不显示接口代码", () => {
    expect(gapLink("market_research_expired", "a/b")[0]).toBe("/market-research?goal=a%2Fb");
    expect(gapLink("independent_review_expired:artifact", "g")[0]).toBe("#job-review");
    expect(experimentReasonCopy("independent_review_expired:artifact")).toContain("90 天");
    expect(experimentReasonCopy("evidence_expired:operation")).toContain("过期");
  });
});
