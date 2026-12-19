import { DIMENSION_COPY, EVIDENCE_DIMENSIONS, REVIEW_FLAG_COPY, type EvidenceDimensionId } from "./evidence";
import type {
  CapabilityProfileEvidenceResponse,
  CapabilityProfileResponse,
  PathComparisonResponse,
  ReadinessEvaluationResponse,
  SelectUserGoalRequest,
} from "@/generated/api-schema";

export type GoalKind = SelectUserGoalRequest["goal_kind"];

export interface EvidenceDimensionView {
  dimension: string;
  evidence_level: string;
  evidence_count: number;
  review_flags: Array<string>;
  updated_at: string | null;
}

export interface ComparisonPathView {
  path: string;
  selected_goal: boolean;
  evidence_gaps: Array<string>;
  factors: Array<Record<string, unknown>>;
  source_ids: Array<string>;
  uncertainties: Array<string>;
}

export function isMonetizationGoal(goal: GoalKind): boolean {
  return ["employment", "freelancing", "productization"].includes(goal);
}

export function readinessStatusCopy(status: string): {
  title: string;
  description: string;
} {
  const values: Record<string, { title: string; description: string }> = {
    not_applicable: {
      title: "本次只看学习记录",
      description: "按下面六个问题查看练习记录和下一步。",
    },
    not_ready: {
      title: "还有项目缺少记录",
      description: "当前只能展示具体缺口，不能形成路径建议。",
    },
    review_required: {
      title: "需要复核",
      description: "请先确认练习结果和模拟数据，再进行比较。",
    },
    comparison_ready: {
      title: "可以用模拟数据比较",
      description: "以下结果基于模拟数据，不代表真实市场需求。",
    },
    experiment_ready: {
      title: "暂不可用",
      description: "暂时无法进行比较。",
    },
  };
  return (
    values[status] ?? {
      title: "结果待确认",
      description: "暂时读不到比较结果，请稍后重试。",
    }
  );
}

export function reasonCodeCopy(code: string): string {
  const fixed: Record<string, string> = {
    goal_not_monetization: "当前目标无需市场比较。",
    learning_run_missing: "尚未选择带有六维证据的学习记录。",
    comparison_allowed: "当前记录符合模拟比较条件。",
    experiment_threshold_unconfirmed: "模拟比较不能证明你已达到求职条件。",
    market_snapshot_stale: "所选模拟数据已过期。",
    market_snapshot_conflicted: "模拟来源相互矛盾，需要复核。",
    market_snapshot_indeterminate: "模拟资料不足，暂时无法判断。",
  };
  if (code.startsWith("evidence_dimension_missing:")) {
    return dimensionLabel(code.split(":")[1]) + "暂无记录。";
  }
  if (code.startsWith("review_flag_blocking:")) {
    return reviewLabel(code.split(":").at(-1) ?? "") + "。";
  }
  return fixed[code] ?? "判断依据待补。";
}

export function evidenceDimensions(
  evaluation: ReadinessEvaluationResponse | null,
): Array<EvidenceDimensionView> {
  if (!evaluation) return [];
  const snapshot = evaluation.evidence_snapshot as {
    dimensions?: Array<Partial<EvidenceDimensionView>>;
  };
  if (!Array.isArray(snapshot.dimensions)) return [];
  return snapshot.dimensions.map((item) => ({
    dimension: item.dimension ?? "unknown",
    evidence_level: item.evidence_level ?? "none",
    evidence_count:
      typeof item.evidence_count === "number" ? item.evidence_count : 0,
    review_flags: Array.isArray(item.review_flags) ? item.review_flags : [],
    updated_at: typeof item.updated_at === "string" ? item.updated_at : null,
  }));
}

export function comparisonPaths(
  comparison: PathComparisonResponse | null,
): Array<ComparisonPathView> {
  if (!comparison || !Array.isArray(comparison.paths)) return [];
  return comparison.paths.map((item) => {
    const value = item as Partial<ComparisonPathView>;
    return {
      path: value.path ?? "unknown",
      selected_goal: value.selected_goal === true,
      evidence_gaps: Array.isArray(value.evidence_gaps)
        ? value.evidence_gaps
        : [],
      factors: Array.isArray(value.factors) ? value.factors : [],
      source_ids: Array.isArray(value.source_ids) ? value.source_ids : [],
      uncertainties: Array.isArray(value.uncertainties)
        ? value.uncertainties
        : [],
    };
  });
}

export const questions: Record<EvidenceDimensionId, [string, string]> = {
  understanding: ["你能用自己的话讲清楚吗？", "举一个例子，说清楚为什么这样做。"],
  operation: ["你能自己动手做出来吗？", "独立完成一道练习，再用测试检查结果。"],
  transfer: ["换一道题，你还会用吗？", "换个场景试一试，说明哪些步骤需要调整。"],
  artifact: ["你能拿出一个可以检查的作品吗？", "整理一个小作品，写清楚怎么使用、怎样检查结果。"],
  retention: ["过一段时间，你还能独立完成吗？", "隔一段时间再试一次"],
  correction: ["做错以后，你能找到原因并改对吗？", "找一道错题，说明错因，改完再检查一次。"],
};

function dimensionLabel(code: string) {
  return DIMENSION_COPY[code as EvidenceDimensionId]?.title ?? "这项能力";
}

export function reviewLabel(code: string) {
  return REVIEW_FLAG_COPY[code as keyof typeof REVIEW_FLAG_COPY] ?? "需要复核";
}

export function gapLabel(code: string) {
  if (code === "verified_operation_unavailable") return "另行核对代码测试结果";
  if (code === "independent_artifact_review_unavailable") return "另行核对作品的独立评价";
  return "核对" + dimensionLabel(code) + "记录";
}

export function factorLabel(factor: Record<string, unknown>) {
  const labels: Record<string, string> = {
    market_demand: "市场需求", entry_cost: "起步成本", delivery_risk: "交付风险", uncertainty: "不确定性",
  };
  const signals: Record<string, string> = { low: "低", medium: "中", high: "高", unknown: "暂时无法判断" };
  return (labels[String(factor.dimension)] ?? "参考因素") + "：" +
    (signals[String(factor.signal)] ?? "暂时无法判断");
}

export function limitationCopy(text: string) {
  if (text.includes("experiment_ready")) return "模拟比较不能证明你已经满足实际求职或接单条件。";
  return text.replace(/^[45]A\s*的?\s*/, "").replace("本地确定性比较", "本地模拟比较");
}

// SQLite timestamps without an offset are UTC in the learning service.
export function evidenceTime(value: string) {
  return /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?$/.test(value) ? value + "Z" : value;
}

function checked(item: CapabilityProfileEvidenceResponse) {
  return item.result === "passed" && (
    (item.method === "runner" && ["verified", "retained"].includes(item.strength)) ||
    (item.method === "deterministic" && ["supported", "retained_limited"].includes(item.strength))
  );
}

export function readinessRows(evaluation: ReadinessEvaluationResponse, profile: CapabilityProfileResponse | null) {
  const snapshot = evidenceDimensions(evaluation);
  const evidence = new Map<string, CapabilityProfileEvidenceResponse>();
  for (const domain of profile?.domains ?? []) {
    for (const capability of domain.capabilities) {
      for (const item of capability.evidence) {
        const created = evidenceTime(item.created_at);
        if (!item.superseded_at && Date.parse(created) <= Date.parse(evidenceTime(evaluation.created_at))) {
          evidence.set(item.id, { ...item, created_at: created });
        }
      }
    }
  }
  return EVIDENCE_DIMENSIONS.map(id => {
    const dimension = snapshot.find(item => item.dimension === id);
    const records = Array.from(evidence.values()).filter(item => item.dimension === id)
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
    const reliable = records.filter(checked);
    const current = reliable.find(item => item.expired === false);
    const recent = current ?? reliable[0] ?? records[0];
    const flags = Array.from(new Set([...(dimension?.review_flags ?? []), ...(recent?.review_flags ?? [])]));
    const missing = !recent && dimension?.evidence_count === 0;
    const expired = Boolean(recent?.expired && !current);
    const state = missing ? "暂无记录" : expired ? "结果已过期" :
      !current || flags.length || !dimension?.evidence_count ? "需要复核" : "已有检查记录";
    const [question, practice] = questions[id];
    const next = id === "retention" && current ? "按复习安排再次独立完成练习。" :
      id === "retention" ? practice :
      flags.includes("version_mismatch") ? "核对课程版本，再按当前版本练习。" :
      flags.includes("source_review_pending") ? "先核对更新的参考资料，再做一道相关练习。" :
      flags.includes("manual_review_pending") ? "请他人检查你的回答，并记录反馈。" : practice;
    return { id, question, next, state, dimension, flags, recent, reliable: Boolean(reliable.length), expired };
  });
}
