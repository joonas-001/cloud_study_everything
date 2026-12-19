import type { MarketResearchRunResponse } from "@/generated/api-schema";

export const unknownCharge = "暂时无法确认是否扣费，请先查看费用记录";

export function yuan(value: unknown) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) return "待核实";
  return "¥" + (value / 1_000_000).toFixed(value % 100 ? 6 : 4);
}

function remaining(limit: unknown, used: unknown) {
  if (typeof limit !== "number" || typeof used !== "number" ||
    !Number.isSafeInteger(limit) || !Number.isSafeInteger(used) || limit <= 0 || used < 0) return null;
  return Math.max(0, limit - used);
}

function retryTime(value: unknown) {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
    ? new Date(value).toLocaleString("zh-CN", { hour12: false }) : null;
}

export function paymentState(budget: Record<string, unknown>, run: MarketResearchRunResponse | null) {
  const daily = remaining(budget.daily_limit_micros, budget.daily_used_micros);
  const monthly = remaining(budget.monthly_limit_micros, budget.monthly_used_micros);
  const cap = remaining(budget.run_limit_micros, 0);
  const maximum = budget.maximum_call_micros;
  const request = budget.request_preview as Record<string, unknown> | undefined;
  const pending = run?.status === "synthesis_pending";
  const retry = retryTime(budget.retry_at);
  const reasons: string[] = [];
  if (budget.retry_at != null) reasons.push(retry
    ? `付费调用间隔未到。最早可于 ${retry} 重新读取并确认。`
    : "无法确认付费间隔，请先核对费用记录。");
  if (pending) {
    if (budget.run_id !== run.id || budget.currency !== "CNY" || budget.interval_days !== 30 ||
      run.provider_id !== "deepseek" || run.model_id !== "deepseek-v4-flash" ||
      request?.model !== run.model_id || !Array.isArray(request.messages) || !request.messages.length) {
      reasons.push("无法核对本次发送内容或锁定的模型，核实后才能发送。");
    }
    if (typeof maximum !== "number" || !Number.isSafeInteger(maximum) || maximum <= 0 ||
        daily === null || monthly === null || cap === null) {
      reasons.push("无法估价或核实剩余预算。请先检查材料长度和费用设置，核实后再试。");
    } else {
      if (maximum > cap) reasons.push("预留费用超过单次上限，当前不能发送。");
      for (const [label, left, reset] of [
        ["今日", daily, budget.day_reset_at], ["本月", monthly, budget.month_reset_at],
      ] as const) {
        if (maximum > left) reasons.push(label + "剩余预算不足。" +
          (retryTime(reset) ? "可于 " + retryTime(reset) + " 后重新核对。" : "预算恢复后再试。"));
      }
    }
  }
  const uncertain = run?.status === "recovery_required" ||
    (run && budget.run_id === run.id && ["unknown", "unknown_conservative"].includes(String(budget.charge_status))) ||
    (run?.status === "failed" && run.accounted_cost_micros > run.actual_cost_micros);
  return { maximum, daily, monthly, reasons, uncertain, request, allowed: pending && !reasons.length && !uncertain };
}
