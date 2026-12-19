import { describe, expect, it } from "vitest";
import type { MarketResearchRunResponse } from "@/generated/api-schema";
import { paymentState, yuan } from "./market-payment";

const run = {
  id: "research", provider_id: "deepseek", model_id: "deepseek-v4-flash", status: "synthesis_pending",
} as MarketResearchRunResponse;
const costs = {
  run_id: run.id, currency: "CNY", interval_days: 30, monthly_limit_micros: 5000000,
  daily_limit_micros: 500000, daily_used_micros: 440000, monthly_used_micros: 1000000,
  run_limit_micros: 200000, maximum_call_micros: 60000,
  request_preview: { model: run.model_id, messages: [{ role: "user", content: "公开摘录" }] },
};

describe("市场研究付费确认", () => {
  it("显示剩余预算及本次预留上限，保留实际费用精度", () => {
    expect(paymentState(costs, run)).toMatchObject({ daily: 60000, monthly: 4000000, allowed: true });
    expect(yuan(60000)).toBe("¥0.0600");
    expect(yuan(3597)).toBe("¥0.003597");
    expect(yuan(null)).toBe("待核实");
  });
  it("任一上限不足、无法估价、间隔未到、预览失配时均不发送", () => {
    for (const change of [
      { daily_used_micros: 440001 }, { monthly_used_micros: 4940001 }, { run_limit_micros: 59999 },
      { maximum_call_micros: undefined }, { maximum_call_micros: NaN }, { maximum_call_micros: 0 },
      { retry_at: "2027-01-01T12:30:00Z" }, { run_id: "other" }, { request_preview: null },
      { charge_status: "unknown_conservative" },
    ]) expect(paymentState({ ...costs, ...change }, run).allowed).toBe(false);
  });
  it("扣费状态不明不能按免费处理", () => {
    expect(paymentState(costs, { ...run, status: "recovery_required" }).uncertain).toBe(true);
    expect(paymentState(costs, { ...run, status: "failed", accounted_cost_micros: 60000, actual_cost_micros: 0 }).uncertain).toBe(true);
  });
});
