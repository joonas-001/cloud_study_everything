import type {
  CapabilityScopeResponse, ExperimentResponse, ReadinessHistoryResponse, UserGoalResponse,
} from "@/generated/api-schema";
import { selectReadinessGoal } from "./api";
import type { GoalKind } from "@/lib/readiness";

export const GOALS: Array<{ value: GoalKind; label: string; description: string }> = [
  { value: "learning", label: "纯学习", description: "看看学会了什么，还需要练什么" },
  { value: "exam", label: "准备考试", description: "不自动进入求职或变现比较" },
  { value: "employment", label: "就业准备", description: "用模拟数据比较求职方向" },
  { value: "freelancing", label: "接单准备", description: "不发布服务或联系客户" },
  { value: "productization", label: "产品化准备", description: "不收费或公开上架" },
  { value: "other", label: "其他目标", description: "由你填写当前目标" },
];

export function matchesScope(scope: CapabilityScopeResponse, item: UserGoalResponse | ExperimentResponse) {
  return item.skill_id === scope.skill_id && item.skill_version === scope.skill_version &&
    item.capability_scope_id === scope.capability_scope_id;
}

export async function saveScopeGoal(scope: CapabilityScopeResponse, kind: GoalKind, label: string) {
  const goal = await selectReadinessGoal({
    skill_id: scope.skill_id,
    skill_version: scope.skill_version,
    capability_scope_id: scope.capability_scope_id,
    goal_kind: kind,
    custom_label: kind === "other" ? label.trim() || null : null,
  });
  if (!matchesScope(scope, goal) || goal.superseded_at || goal.goal_kind !== kind ||
    (kind === "other" && goal.custom_label !== label.trim())) {
    throw new Error("目标记录已变化，请重新读取。");
  }
  return goal;
}

export function latestGoalEvaluation(scope: CapabilityScopeResponse, goal: UserGoalResponse, history: ReadinessHistoryResponse) {
  if (!matchesScope(scope, goal) || goal.superseded_at || history.goal.id !== goal.id ||
      history.goal.superseded_at || history.goal.goal_kind !== goal.goal_kind || !matchesScope(scope, history.goal)) return null;
  return history.evaluations.filter(item => item.goal_selection_id === goal.id &&
    item.learning_run_id === scope.learning_run_id)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0] ?? null;
}

export function canRecordJob(scope: CapabilityScopeResponse, goal: UserGoalResponse, item: ExperimentResponse) {
  return matchesScope(scope, goal) && matchesScope(scope, item) && goal.goal_kind === "employment" &&
    goal.market_comparison_applicable && !goal.superseded_at && item.goal_selection_id === goal.id &&
    item.learning_run_id === scope.learning_run_id && item.path === "employment" &&
    item.status === "active" && item.gate_level === "action_ready" && !item.ended_at &&
    item.external_action_mode === "manual_record_only";
}
