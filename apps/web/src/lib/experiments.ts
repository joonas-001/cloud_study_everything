import { DIMENSION_COPY, REVIEW_FLAG_COPY } from "./evidence";
import type { ExperimentResponse } from "@/generated/api-schema";

export function experimentGateCopy(gate: ExperimentResponse["gate_level"]): {
  title: string;
  description: string;
} {
  const values = {
    draft_only: {
      title: "仅可保存草稿",
      description: "还有练习或评价未完成，暂时只能保存草稿。",
    },
    local_ready: {
      title: "可以开展本地实验",
      description: "可以整理作品和计划，但不能记录真实求职动作。",
    },
    action_ready: {
      title: "已满足记录条件",
      description: "你可以记录求职进展。系统不会代你投递、联系、登录或交易。",
    },
    blocked: {
      title: "需要重新核对条件",
      description: "请按下方提示检查目标、资料日期和练习记录。",
    },
  } satisfies Record<
    ExperimentResponse["gate_level"],
    { title: string; description: string }
  >;
  return values[gate];
}

export function experimentReasonCopy(code: string): string {
  const fixed: Record<string, string> = {
    local_gate_satisfied: "六项能力都有记录，没有待确认的问题。",
    action_gate_satisfied: "代码测试、复习、他人评价和市场资料都已检查。",
    goal_not_employment: "当前目标不是首版允许的就业目标。",
    goal_superseded: "实验引用的目标已被更新的目标取代。",
    skill_version_mismatch: "学习记录与实验锁定的技能版本不一致。",
    skill_manifest_mismatch: "课程内容已经变化，请重新检查。",
    operation_verified_required: "还需通过相关练习的代码测试。",
    retention_retained_required: "还需通过相关练习的复习测试。",
    independent_transfer_review_required: "迁移能力缺少合格的外部真人评审。",
    independent_artifact_review_required: "作品证据缺少合格的外部真人评审。",
    market_review_missing: "没有关联同一目标和能力范围的市场研究。",
    market_review_not_accepted: "关联市场研究尚未完成并由用户接受。",
    market_research_context_mismatch: "市场研究与当前目标、版本或能力范围不一致。",
    path_not_enabled: "首版没有启用这条路径。",
  };
  const [, dimension, flag] = code.split(":");
  const label = DIMENSION_COPY[dimension as keyof typeof DIMENSION_COPY]?.title ?? "相关练习";
  if (code.startsWith("evidence_dimension_missing:")) {
    return `还缺少记录：${label}`;
  }
  if (code.startsWith("review_flag_blocking:")) {
    return `${label}：${REVIEW_FLAG_COPY[flag as keyof typeof REVIEW_FLAG_COPY] ?? "待确认"}`;
  }
  if (code.startsWith("evidence_expired:")) return label + "的记录已过期，请重新练习。";
  if (code.startsWith("evidence_future_dated:")) return label + "的日期晚于今天，请核对记录。";
  if (code.startsWith("independent_review_")) {
    const reason = code.split(":")[0];
    return label + ({
      independent_review_expired: "的评价已超过 90 天，请重新评价。",
      independent_review_future_dated: "的评价日期无效。",
      independent_review_scope_mismatch: "的评价范围不匹配。",
      independent_review_rubric_unapproved: "的评价标准不匹配。",
    }[reason] ?? "的评价需要核对。");
  }
  return fixed[code] ?? ({
    market_research_expired: "市场资料已超过 7 天，需要更新。",
    market_research_future_dated: "市场资料日期无效。",
    market_research_timestamp_missing: "市场资料缺少检查日期。",
  }[code] ?? "需要重新检查准备情况。");
}

export function availableExperimentActions(
  status: ExperimentResponse["status"],
): Array<ExperimentResponse["status"] | "approve" | "start" | "resume" | "reject"> {
  const actions: Record<string, Array<string>> = {
    draft: ["approve", "reject", "ended"],
    blocked: ["approve", "ended"],
    approved: ["start", "paused", "ended"],
    active: ["paused", "completed", "ended"],
    paused: ["resume", "completed", "ended"],
  };
  return (actions[status] ?? []) as Array<
    ExperimentResponse["status"] | "approve" | "start" | "resume" | "reject"
  >;
}


export const stages = ["制定计划", "请人评价", "记录投递或面试", "回顾结果"] as const;
export const planStatus = {
  draft: "草稿", approved: "已确认", active: "进行中", paused: "已暂停",
  completed: "已完成", ended: "已结束", blocked: "待补齐", rejected: "已拒绝",
};

export function currentStage(plan: ExperimentResponse | null, eligible: boolean, historical: boolean) {
  if (!plan) return 0;
  if (historical || plan.ended_at || ["completed", "ended", "rejected"].includes(plan.status)) return 3;
  if (plan.actions.length > 0 || plan.outcomes.length > 0) return 3;
  if (plan.gate_reason_codes.some(code => code.startsWith("independent_"))) return 1;
  return eligible ? 2 : 0;
}

export function gapLink(code: string, goal: string): [string, string] {
  if (code.startsWith("independent_")) return ["#job-review", "补充评价"];
  if (code.startsWith("market_")) return ["/market-research?goal=" + encodeURIComponent(goal), "检查市场资料"];
  if (/^(goal_|skill_|path_)/.test(code)) return ["/goals", "核对目标"];
  if (code.startsWith("review_flag") || code.includes("future_dated")) return ["/evidence", "核对记录"];
  return ["/learning", "进入学习"];
}
