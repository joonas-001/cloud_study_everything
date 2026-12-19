// Only use these labels for service enums, never for free text or course material.
const labels: Record<string, string> = {
  normal: "正常服务", read_only: "只读", stopped: "已停服",
  open: "待处理", waiting_user: "等待你回复", resolved: "已解决", closed: "已关闭",
  requested: "等待确认", active: "授权有效", denied: "已拒绝", revoked: "已撤销", expired: "已过期",
  ticket_metadata: "请求基本信息", case_content: "请求正文",
  diagnose_user_report: "排查反馈问题", inspect_case_state: "核对请求状态",
  suspected_account_takeover: "疑似账号被盗",
  owner_reviewed_candidate_professional_review_pending: "所有者已核对，待专业审核",
  technical_candidate: "技术草案",
  pending: "等待复核", accepted: "已采纳", rejected: "已拒绝", not_ready: "尚未就绪",
  not_requested: "未申请复核",
  research_created: "已创建市场研究", official_sources_checked: "官网检查已结束",
  ai_synthesis_skipped: "已选择只保存免费检查结果", pre_dispatch_failure_recovered: "已恢复发送前的检查",
  source_excerpt_redacted: "已清除资料摘录", deepseek_synthesis_completed: "已收到并核对分析结果",
  deepseek_pricing_verified: "已核对价格", synthesis_attempt_claimed: "已登记付费请求",
  external_ai_request_dispatch_started: "开始发送请求", external_ai_response_received: "已收到回复",
  balance_check_blocked: "余额检查未通过", synthesis_reviewed: "已记录复核决定",
  synthesis_recovery_required: "费用待核实", synthesis_recovery_reconciled: "已记录费用核对结果",
  research_failed: "市场研究未完成",
  experiment_created: "已创建求职计划", independent_review_recorded: "已记录他人评价",
  experiment_gate_reevaluated: "已核对求职条件", experiment_state_changed: "求职计划状态已变化",
  experiment_paused_after_gate_regression: "条件不再满足，计划已暂停",
  external_action_recorded: "已保存求职记录", experiment_outcome_recorded: "已保存回顾结果",
  income_record_created: "已记录收入", income_record_revised: "已修订收入",
  income_record_redacted: "已清除收入金额", learning_feedback_suggested: "已记录练习建议",
  learning_feedback_decided: "已记录是否采用建议", experiment_exported: "已生成求职记录导出内容",
};

export function labelFor(code: string, fallback = "待核对") {
  return Object.hasOwn(labels, code) ? labels[code] : fallback;
}

const results: Record<string, string> = {
  pending: "等待结果", response: "收到回应", no_response: "无回应",
  interview: "进入面试", rejected: "未通过", offer: "收到录用通知",
};

export function jobResult(code: string) {
  return Object.hasOwn(results, code) ? results[code] : "结果待核对";
}

// A stable error class reference. No message, URL, user input or credential is included.
export function errorNumber(code: unknown, status?: number) {
  const prefix = Number.isInteger(status) && status && status >= 400 && status <= 599 ? status : 0;
  if (typeof code !== "string" || !/^[a-z][a-z0-9_]{1,95}$/.test(code)) return "cs_" + prefix + "_0000";
  let hash = 0;
  for (const char of code) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  return "cs_" + prefix + "_" + hash.toString(16).padStart(8, "0");
}

export const nextCheck = "请先核对最近的记录，避免重复提交。若问题持续，请在设置中反馈错误编号。";

export function failureLabel(code: string) {
  const explanations: Record<string, string> = {
    pricing_changed_or_unverifiable: "价格变化或无法核实，核实价格后再试。",
    pricing_unavailable: "暂时无法核实价格，请稍后检查。",
    balance_unavailable: "余额无法核实。请先核对账户余额和凭据。",
    balance_insufficient: "余额不足。请在余额足够后重新确认。",
    estimate_unavailable: "无法估价。请先检查发送内容和费用设置。",
    synthesis_interval_not_elapsed: "间隔未到。请查看费用记录和下次可发送时间。",
    daily_budget_would_exceed: "今日预算不足，请等日预算重置后再核对。",
    monthly_budget_would_exceed: "本月预算不足，请等月预算重置后再核对。",
    research_budget_would_exceed: "预计超过单次费用上限，已停止发送。",
    credential_unavailable: "无法读取凭据，请检查 AI 服务设置。",
    external_ai_disabled: "外部 AI 已关闭，请先核对 AI 服务设置。",
    insufficient_official_sources: "官网资料不足，请核对来源。",
    insufficient_official_sources_after_failure: "部分官网访问失败，可用资料不足。",
    insufficient_official_sources_after_redaction: "清除摘录后可用资料不足。",
    deepseek_request_failed: "请求未完成，请先核对费用记录。",
    deepseek_content_not_json: "回复格式不符合要求，请先核对费用记录。",
    deepseek_content_missing: "未收到有效内容，请先核对费用记录。",
    deepseek_limited_protocol_invalid: "资料摘要未通过检查，请核对费用记录。",
    deepseek_canonical_synthesis_invalid: "分析结果未通过检查，请核对费用记录。",
  };
  return Object.hasOwn(explanations, code) ? explanations[code] : null;
}
