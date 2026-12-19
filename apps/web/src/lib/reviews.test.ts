import { describe, expect, it } from "vitest";
import type { LearningActivityResponse, LearningRunResponse, ReviewTaskResponse } from "@/generated/api-schema";
import { reviewSchedule } from "./reviews";

function activity(id: string, extra: Partial<LearningActivityResponse> = {}) {
  return { id, title: id, type: "review", status: "available", activity_roles: [], ...extra } as LearningActivityResponse;
}

function review(id: string, due: string, status: ReviewTaskResponse["status"] = "available") {
  return { id, activity_id: id, due_at: due, status, overdue: false } as ReviewTaskResponse;
}

function run(activities: LearningActivityResponse[], reviews: ReviewTaskResponse[]) {
  return { activities, reviews, status: "retention_pending" } as LearningRunResponse;
}

const early = "2026-11-11T01:00:00Z";
const late = "2026-11-11T12:00:00+08:00";

describe("复习安排", () => {
  it("按到期时间合并普通复习和独立代码复测，不重复展示", () => {
    const replay = { activity_roles: ["runner_retention"], available_at: early };
    const result = reviewSchedule(run([activity("a", replay), activity("b", replay)], [review("a", late)]));
    expect(result.choices.map(item => item.id)).toEqual(["b", "a"]);
  });

  it("订正关联失败的复习，保留下次安排", () => {
    const fix = activity("fix", { type: "correction", template_activity_id: "review-correction:a" });
    const data = run([fix], [review("a", early, "failed"), review("b", late, "scheduled")]);
    expect(reviewSchedule(data)).toMatchObject({ choices: [{ id: "fix", correction: true }], next: late });
    fix.status = "completed";
    expect(reviewSchedule(data)).toMatchObject({ choices: [], next: late, missing: false });
  });

  it("暂停、结束和已完成的学习记录不能启动复习", () => {
    const data = run([activity("a")], [review("a", early)]);
    for (const status of ["paused", "ended", "completed"] as const) {
      expect(reviewSchedule({ ...data, status }).choices).toEqual([]);
    }
  });

  it("未到期不启动，缺少活动不虚构入口", () => {
    const data = run([], [review("a", late, "scheduled"), review("b", early)]);
    expect(reviewSchedule(data)).toEqual({ choices: [], next: late, missing: true });
    expect(reviewSchedule(null).choices).toEqual([]);
  });
});
