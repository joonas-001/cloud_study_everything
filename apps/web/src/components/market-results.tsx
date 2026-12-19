import { SectionChoice } from "./section-group";
import type { MarketResearchRunResponse } from "@/generated/api-schema";

const paths: Record<string, string> = { employment: "就业", freelancing: "接单", productization: "产品化" };

function records(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(item => item && typeof item === "object") : [];
}

function date(value: unknown) {
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) return "日期待补";
  return new Date(value).toLocaleString("zh-CN", { hour12: false });
}

export function MarketResults({ run, generatedAt }: { run: MarketResearchRunResponse; generatedAt?: string }) {
  const conclusions = run.synthesis_valid ? records(run.synthesis?.paths) : [];
  const failed = run.status === "failed";
  const errors = run.sources.filter(source => source.status === "unavailable");
  const priceFailure = run.failure_code?.startsWith("pricing_");
  return <div className="market-results">
    {priceFailure ? <p>官方价格变化或无法核实，已停止，未发送给模型。重新核实锁定价格后才能再试，暂无确定时间。</p>
      : run.failure_code === "synthesis_input_preflight_exceeded" ? <p>发送内容超过估价上限，未调用模型。缩短材料并重新确认后再试。</p>
      : failed ? <p>请求失败，未取得可用结论。请先核对费用和失败原因。</p>
      : run.status === "blocked" ? <p>资料不足或来源已撤回，不能生成新的结论。</p>
      : run.status === "completed" && run.review_status === "not_requested" && !run.synthesis && run.actual_cost_micros === 0 && run.accounted_cost_micros === 0 ? <p>免费检查结果已保存，未调用付费模型。</p>
      : null}
    {errors.length > 0 && <p>{errors.length} 个官网请求失败。下次可访问时间见第一步。</p>}
    {conclusions.length > 0 && <>
      <p>生成时间：{date(generatedAt)} ·
        {{ pending: "等待复核", accepted: "已采纳", rejected: "已拒绝", not_ready: "尚未就绪", not_requested: "未申请复核" }[run.review_status]}
      </p>
      {conclusions.map(item => <article key={String(item.path)}>
        <h3>{paths[String(item.path)] ?? "研究方向"} · {item.status === "indeterminate" ? "资料不足，暂时无法判断" : "请核对来源"}</h3>
        {records(item.claims).map((claim, index) => <div key={index}>
          <p>{String(claim.claim ?? "暂无结论")}</p>
          <p>{String(claim.uncertainty ?? "限制待补")}</p>
          <p>来源：{Array.isArray(claim.source_ids) && claim.source_ids.length ? claim.source_ids.map(id => {
            const source = run.sources.find(value => value.source_id === id);
            return source ? String(source.owner) + "（" + date(source.successful_snapshot_at ?? source.checked_at) + "）" : "来源待补";
          }).join("、") : "待补"}</p>
        </div>)}
      </article>)}
      {Array.isArray(run.synthesis?.limitations) && run.synthesis.limitations.map((value, index) => <p key={index}>{String(value)}</p>)}
    </>}
    <SectionChoice className="research-audit" label="查看各官网检查结果和日期">
      {run.sources.map(source => <p key={String(source.source_id)}>
        <strong>{String(source.owner)}</strong> · {source.status === "current"
          ? source.access_performed ? "检查成功" : "沿用上次结果"
          : source.status === "unavailable" ? "请求失败" : "未使用"} ·
        {date(source.successful_snapshot_at ?? source.access_attempted_at ?? source.checked_at)}
        <br />{String(source.url ?? "网址待补")}
      </p>)}
    </SectionChoice>
  </div>;
}
