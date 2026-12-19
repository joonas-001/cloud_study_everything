import { errorNumber, failureLabel, nextCheck } from "./display-copy";
import type {
  AiProviderProfileResponse,
  AiProviderResponse,
  CapabilityProfileResponse,
  CapabilityScopeResponse,
  BranchGateEvaluationResponse,
  CorrectAnswerRequest,
  CreatePathComparisonRequest,
  CreateReadinessEvaluationRequest,
  CreateAiProviderProfileRequest,
  CreateDiagnosticSessionRequest,
  CreateLearningRunRequest,
  CreateLearningIndependentReviewRequest,
  CreatePlanningProposalRequest,
  CreateSourceCheckRequest,
  DiagnosticSessionResponse,
  DeploymentStatusResponse,
  DecidePathComparisonRequest,
  ActivityAttemptSubmissionResponse,
  EmailOutboxProcessResponse,
  NotificationPreferenceResponse,
  NotificationResponse,
  PlanningProposalResponse,
  PlanningOptionResponse,
  LearningEvidenceResponse,
  LearningRunResponse,
  LearningIndependentReviewResponse,
  MarketResearchOverviewResponse,
  MarketResearchHistoryResponse,
  MarketResearchRunResponse,
  MarketSnapshotResponse,
  PathComparisonDecisionResponse,
  PathComparisonResponse,
  PrivacySettingsResponse,
  ReadinessEvaluationResponse,
  ReadinessHistoryResponse,
  ResolveSourceChangeRequest,
  RunnerAvailabilityResponse,
  SourceChangeCandidateResponse,
  SourceCheckRunResponse,
  SubmitAnswerRequest,
  SubmitActivityAttemptRequest,
  SelfReviewAttemptRequest,
  SelfReviewAttemptResponse,
  SelectUserGoalRequest,
  CreateMarketResearchRunRequest,
  RecoverPreDispatchMarketResearchRequest,
  SynthesizeMarketResearchRequest,
  ReviewMarketResearchRequest,
  ReconcileMarketResearchRequest,
  RedactMarketSourceRequest,
  StartReviewResponse,
  ExecuteRunnerAttemptResponse,
  CreateExperimentRequest,
  ExperimentResponse,
  ExperimentReviewRequest,
  ExperimentTransitionRequest,
  IssueReportPreviewRequest,
  IssueReportPreviewResponse,
  ExperimentActionRequest,
  ExperimentOutcomeRequest,
  CreateIncomeRequest,
  ReviseIncomeRequest,
  RedactIncomeRequest,
  CreateFeedbackRequest,
  DecideFeedbackRequest,
  ExportExperimentRequest,
  TodayLearningRequest,
  TodayLearningResponse,
  PauseLearningRunRequest,
  StageCheckpointResponse,
  UpdateNotificationPreferenceRequest,
  UpdatePlanningStatusRequest,
  UpdatePlanningUnitRequest,
  UpdatePrivacySettingsRequest,
  UserGoalResponse,
} from "@/generated/api-schema";

const DEFAULT_API_BASE_URL =
  process.env.NODE_ENV === "production" ? "/api" : "http://127.0.0.1:8000";
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ??
  DEFAULT_API_BASE_URL;

interface ApiErrorBody {
  detail?: {
    code?: string;
    message?: string;
  };
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as ApiErrorBody;
    throw new ApiError(
      response.status,
      body.detail?.code ?? "request_failed",
      body.detail?.message ?? `请求失败（HTTP ${response.status}）`,
    );
  }
  return (await response.json()) as T;
}

export function getPrivacySettings(signal?: AbortSignal): Promise<PrivacySettingsResponse> {
  return request("/settings/privacy", { signal });
}

export function getDeploymentStatus(signal?: AbortSignal): Promise<DeploymentStatusResponse> {
  return request("/deployment/status", { signal });
}

export function updatePrivacySettings(
  payload: UpdatePrivacySettingsRequest,
): Promise<PrivacySettingsResponse> {
  return request("/settings/privacy", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function previewIssueReport(
  payload: IssueReportPreviewRequest,
): Promise<IssueReportPreviewResponse> {
  return request("/settings/issue-report/preview", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getActiveDiagnosticSession(
  skillId: string,
  skillVersion: string,
): Promise<DiagnosticSessionResponse | null> {
  const query = new URLSearchParams({
    skill_id: skillId,
    skill_version: skillVersion,
  });
  return request<DiagnosticSessionResponse>(
    `/diagnostic-sessions/active?${query.toString()}`,
  ).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  });
}

export function createDiagnosticSession(
  payload: CreateDiagnosticSessionRequest,
): Promise<DiagnosticSessionResponse> {
  return request("/diagnostic-sessions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function submitDiagnosticAnswer(
  sessionId: string,
  payload: SubmitAnswerRequest,
): Promise<DiagnosticSessionResponse> {
  return request(`/diagnostic-sessions/${sessionId}/answers`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function correctDiagnosticAnswer(
  sessionId: string,
  questionId: string,
  payload: CorrectAnswerRequest,
): Promise<DiagnosticSessionResponse> {
  return request(
    `/diagnostic-sessions/${sessionId}/answers/${questionId}/corrections`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function endDiagnosticSession(
  sessionId: string,
): Promise<DiagnosticSessionResponse> {
  return request(`/diagnostic-sessions/${sessionId}/end`, {
    method: "POST",
  });
}

export function getLatestDiagnosticSession(
  skillId: string,
  skillVersion: string,
  signal?: AbortSignal,
): Promise<DiagnosticSessionResponse | null> {
  const query = new URLSearchParams({
    skill_id: skillId,
    skill_version: skillVersion,
  });
  return request<DiagnosticSessionResponse>(
    `/diagnostic-sessions/latest?${query.toString()}`,
    { signal },
  ).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  });
}

export function createPlanningProposal(
  payload: CreatePlanningProposalRequest,
): Promise<PlanningProposalResponse> {
  return request("/planning-proposals", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getLatestPlanningProposal(
  skillId: string,
  skillVersion: string,
  signal?: AbortSignal,
): Promise<PlanningProposalResponse | null> {
  const query = new URLSearchParams({
    skill_id: skillId,
    skill_version: skillVersion,
  });
  return request<PlanningProposalResponse>(
    `/planning-proposals/latest?${query.toString()}`,
    { signal },
  ).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  });
}

export function updatePlanningUnit(
  proposalId: string,
  unitId: string,
  payload: UpdatePlanningUnitRequest,
): Promise<PlanningProposalResponse> {
  return request(`/planning-proposals/${proposalId}/units/${unitId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function updatePlanningStatus(
  proposalId: string,
  payload: UpdatePlanningStatusRequest,
): Promise<PlanningProposalResponse> {
  return request(`/planning-proposals/${proposalId}/status`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getLearningPlanOptions(
  skillId: string,
  skillVersion: string,
  signal?: AbortSignal,
): Promise<Array<PlanningOptionResponse>> {
  const query = new URLSearchParams({
    skill_id: skillId,
    skill_version: skillVersion,
  });
  return request(`/learning-plan-options?${query.toString()}`, { signal });
}

export function createLearningRun(
  payload: CreateLearningRunRequest,
): Promise<LearningRunResponse> {
  return request("/learning-runs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getActiveLearningRun(
  skillId: string,
  skillVersion: string,
  signal?: AbortSignal,
): Promise<LearningRunResponse | null> {
  const query = new URLSearchParams({
    skill_id: skillId,
    skill_version: skillVersion,
  });
  return request<LearningRunResponse>(
    `/learning-runs/active?${query.toString()}`,
    { signal },
  ).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  });
}

export function getLatestLearningRun(
  skillId: string,
  skillVersion: string,
  signal?: AbortSignal,
): Promise<LearningRunResponse | null> {
  const query = new URLSearchParams({
    skill_id: skillId,
    skill_version: skillVersion,
  });
  return request<LearningRunResponse>(
    `/learning-run-latest?${query.toString()}`,
    { signal },
  ).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  });
}

export function getLearningRun(runId: string, signal?: AbortSignal): Promise<LearningRunResponse> {
  return request(`/learning-runs/${encodeURIComponent(runId)}`, { signal });
}

export function generateTodayLearning(
  runId: string,
  payload: TodayLearningRequest,
): Promise<TodayLearningResponse> {
  return request(`/learning-runs/${runId}/today`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getLearningStageCheckpoints(
  runId: string,
  signal?: AbortSignal,
): Promise<Array<StageCheckpointResponse>> {
  return request(`/learning-runs/${runId}/stage-checkpoints`, { signal });
}

export function getLearningBranchGates(
  runId: string,
  signal?: AbortSignal,
): Promise<BranchGateEvaluationResponse> {
  return request(`/learning-runs/${runId}/branch-gates`, { signal });
}

export function createLearningIndependentReview(
  runId: string,
  payload: CreateLearningIndependentReviewRequest,
): Promise<LearningIndependentReviewResponse> {
  return request(`/learning-runs/${runId}/independent-reviews`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function pauseLearningRun(
  runId: string,
  payload: PauseLearningRunRequest,
): Promise<LearningRunResponse> {
  return request(`/learning-runs/${runId}/pause`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function resumeLearningRun(runId: string): Promise<LearningRunResponse> {
  return request(`/learning-runs/${runId}/resume`, { method: "POST" });
}

export function submitLearningActivityAttempt(
  activityId: string,
  payload: SubmitActivityAttemptRequest,
): Promise<ActivityAttemptSubmissionResponse> {
  return request(`/learning-activities/${activityId}/attempts`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function correctLearningActivityAttempt(
  activityId: string,
  attemptId: string,
  payload: SubmitActivityAttemptRequest,
): Promise<ActivityAttemptSubmissionResponse> {
  return request(
    `/learning-activities/${activityId}/attempts/${attemptId}/corrections`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function selfReviewActivityAttempt(
  attemptId: string,
  payload: SelfReviewAttemptRequest,
): Promise<SelfReviewAttemptResponse> {
  return request(`/activity-attempts/${attemptId}/self-review`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getRunnerAvailability(signal?: AbortSignal): Promise<RunnerAvailabilityResponse> {
  return request("/runner/availability", { signal });
}

export function executeRunnerAttempt(
  attemptId: string,
): Promise<ExecuteRunnerAttemptResponse> {
  return request(`/activity-attempts/${attemptId}/execute`, {
    method: "POST",
  });
}

export function getLearningEvidence(
  runId: string,
  signal?: AbortSignal,
): Promise<LearningEvidenceResponse> {
  return request(`/learning-runs/${runId}/evidence`, { signal });
}

export function getCapabilityProfile(
  runId: string,
  signal?: AbortSignal,
): Promise<CapabilityProfileResponse> {
  return request(`/learning-runs/${encodeURIComponent(runId)}/capability-profile`, { signal });
}

export async function exportCapabilityProfile(
  runId: string,
  format: "json" | "csv",
): Promise<Blob> {
  const query = new URLSearchParams({ format });
  const response = await fetch(
    `${API_BASE_URL}/learning-runs/${encodeURIComponent(runId)}/capability-profile/export?${query.toString()}`,
    { credentials: "same-origin" },
  );
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as ApiErrorBody;
    throw new ApiError(
      response.status,
      body.detail?.code ?? "request_failed",
      body.detail?.message ?? `请求失败（HTTP ${response.status}）`,
    );
  }
  return response.blob();
}

export function startLearningReview(
  reviewId: string,
  signal?: AbortSignal,
): Promise<StartReviewResponse> {
  return request(`/review-tasks/${encodeURIComponent(reviewId)}/start`, { method: "POST", signal });
}

export function endLearningRun(runId: string): Promise<LearningRunResponse> {
  return request(`/learning-runs/${runId}/end`, { method: "POST" });
}

export function getReadinessScopes(): Promise<Array<CapabilityScopeResponse>> {
  return request("/readiness/scopes");
}

export function selectReadinessGoal(
  payload: SelectUserGoalRequest,
): Promise<UserGoalResponse> {
  return request("/readiness/goals", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getCurrentReadinessGoal(
  skillId: string,
  skillVersion: string,
  capabilityScopeId: string,
): Promise<UserGoalResponse | null> {
  const query = new URLSearchParams({
    skill_id: skillId,
    skill_version: skillVersion,
    capability_scope_id: capabilityScopeId,
  });
  return request(`/readiness/goals/current?${query.toString()}`);
}

export function getSyntheticMarketSnapshots(): Promise<
  Array<MarketSnapshotResponse>
> {
  return request("/readiness/market-snapshots");
}

export function createReadinessEvaluation(
  payload: CreateReadinessEvaluationRequest,
): Promise<ReadinessEvaluationResponse> {
  return request("/readiness/evaluations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createPathComparison(
  payload: CreatePathComparisonRequest,
): Promise<PathComparisonResponse> {
  return request("/readiness/comparisons", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function decidePathComparison(
  comparisonId: string,
  payload: DecidePathComparisonRequest,
): Promise<PathComparisonDecisionResponse> {
  return request(`/readiness/comparisons/${comparisonId}/decisions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getReadinessHistory(
  goalSelectionId: string,
): Promise<ReadinessHistoryResponse> {
  return request(`/readiness/goals/${goalSelectionId}/history`);
}

export function listExperiments(
  goalSelectionId?: string,
  signal?: AbortSignal,
): Promise<Array<ExperimentResponse>> {
  const query = new URLSearchParams();
  if (goalSelectionId) query.set("goal_selection_id", goalSelectionId);
  const suffix = query.size ? `?${query.toString()}` : "";
  return request(`/experiments${suffix}`, { signal });
}

export function createExperiment(
  payload: CreateExperimentRequest,
): Promise<ExperimentResponse> {
  return request("/experiments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getExperiment(
  experimentId: string,
  revealIncome = false,
): Promise<ExperimentResponse> {
  const query = new URLSearchParams({ reveal_income: String(revealIncome) });
  return request(
    `/experiments/${encodeURIComponent(experimentId)}?${query.toString()}`,
  );
}

export function addExperimentReview(
  experimentId: string,
  payload: ExperimentReviewRequest,
): Promise<ExperimentResponse> {
  return request(`/experiments/${encodeURIComponent(experimentId)}/reviews`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function reevaluateExperimentGate(
  experimentId: string,
): Promise<ExperimentResponse> {
  return request(
    `/experiments/${encodeURIComponent(experimentId)}/gate-evaluations`,
    { method: "POST" },
  );
}

export function transitionExperiment(
  experimentId: string,
  payload: ExperimentTransitionRequest,
): Promise<ExperimentResponse> {
  return request(
    `/experiments/${encodeURIComponent(experimentId)}/transitions`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function recordExperimentAction(
  experimentId: string,
  payload: ExperimentActionRequest,
): Promise<ExperimentResponse> {
  return request(`/experiments/${encodeURIComponent(experimentId)}/actions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function recordExperimentOutcome(
  experimentId: string,
  payload: ExperimentOutcomeRequest,
): Promise<ExperimentResponse> {
  return request(`/experiments/${encodeURIComponent(experimentId)}/outcomes`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function createExperimentIncome(
  experimentId: string,
  payload: CreateIncomeRequest,
): Promise<ExperimentResponse> {
  return request(`/experiments/${encodeURIComponent(experimentId)}/income`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function reviseExperimentIncome(
  experimentId: string,
  incomeRecordId: string,
  payload: ReviseIncomeRequest,
): Promise<ExperimentResponse> {
  return request(
    `/experiments/${encodeURIComponent(experimentId)}/income/${encodeURIComponent(incomeRecordId)}/revisions`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function redactExperimentIncome(
  experimentId: string,
  incomeRecordId: string,
  payload: RedactIncomeRequest,
): Promise<ExperimentResponse> {
  return request(
    `/experiments/${encodeURIComponent(experimentId)}/income/${encodeURIComponent(incomeRecordId)}/redact`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function createExperimentFeedback(
  experimentId: string,
  payload: CreateFeedbackRequest,
): Promise<ExperimentResponse> {
  return request(`/experiments/${encodeURIComponent(experimentId)}/feedback`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function decideExperimentFeedback(
  experimentId: string,
  feedbackId: string,
  payload: DecideFeedbackRequest,
): Promise<ExperimentResponse> {
  return request(
    `/experiments/${encodeURIComponent(experimentId)}/feedback/${encodeURIComponent(feedbackId)}/decisions`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function exportExperiment(
  experimentId: string,
  payload: ExportExperimentRequest,
): Promise<Blob> {
  const response = await fetch(
    `${API_BASE_URL}/experiments/${encodeURIComponent(experimentId)}/exports`,
    {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as ApiErrorBody;
    throw new ApiError(
      response.status,
      body.detail?.code ?? "request_failed",
      body.detail?.message ?? `请求失败（HTTP ${response.status}）`,
    );
  }
  return response.blob();
}

export function createSourceCheck(
  payload: CreateSourceCheckRequest,
): Promise<SourceCheckRunResponse> {
  return request("/source-check-runs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getSourceChangeCandidates(
  skillId: string,
  skillVersion: string,
  signal?: AbortSignal,
): Promise<Array<SourceChangeCandidateResponse>> {
  const query = new URLSearchParams({
    skill_id: skillId,
    skill_version: skillVersion,
  });
  return request(`/source-change-candidates?${query.toString()}`, { signal });
}

export function resolveSourceChangeCandidate(
  candidateId: string,
  payload: ResolveSourceChangeRequest,
): Promise<SourceChangeCandidateResponse> {
  return request(`/source-change-candidates/${candidateId}/decision`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getNotifications(signal?: AbortSignal): Promise<Array<NotificationResponse>> {
  return request("/notifications", { signal });
}

export function markNotificationRead(
  notificationId: string,
): Promise<NotificationResponse> {
  return request(`/notifications/${notificationId}/read`, { method: "POST" });
}

export function processEmailOutbox(): Promise<EmailOutboxProcessResponse> {
  return request("/notifications/email-outbox/process", { method: "POST" });
}

export function getNotificationPreferences(signal?: AbortSignal): Promise<NotificationPreferenceResponse> {
  return request("/settings/notifications", { signal });
}

export function updateNotificationPreferences(
  payload: UpdateNotificationPreferenceRequest,
): Promise<NotificationPreferenceResponse> {
  return request("/settings/notifications", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function sendTestEmail(): Promise<NotificationResponse> {
  return request("/settings/notifications/test-email", { method: "POST" });
}

export function getAiProviders(signal?: AbortSignal): Promise<Array<AiProviderResponse>> {
  return request("/ai/providers", { signal });
}

export function getAiProviderProfiles(signal?: AbortSignal): Promise<
  Array<AiProviderProfileResponse>
> {
  return request("/ai/provider-profiles", { signal });
}

export function createAiProviderProfile(
  payload: CreateAiProviderProfileRequest,
): Promise<AiProviderProfileResponse> {
  return request("/ai/provider-profiles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getMarketResearchOverview(
  goalSelectionId?: string,
): Promise<MarketResearchOverviewResponse> {
  const query = new URLSearchParams();
  if (goalSelectionId) {
    query.set("goal_selection_id", goalSelectionId);
  }
  const suffix = query.size ? `?${query.toString()}` : "";
  return request(`/market-research/overview${suffix}`);
}

export function getMarketResearchHistory(
  limit = 20,
): Promise<MarketResearchHistoryResponse> {
  const query = new URLSearchParams({ limit: String(limit) });
  return request(`/market-research/history?${query.toString()}`);
}

export function createMarketResearchRun(
  payload: CreateMarketResearchRunRequest,
): Promise<MarketResearchRunResponse> {
  return request("/market-research/runs", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function synthesizeMarketResearch(
  runId: string,
  payload: SynthesizeMarketResearchRequest,
): Promise<MarketResearchRunResponse> {
  return request(`/market-research/runs/${runId}/synthesis`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function recoverPreDispatchMarketResearch(
  runId: string,
  payload: RecoverPreDispatchMarketResearchRequest,
): Promise<MarketResearchRunResponse> {
  return request(`/market-research/runs/${runId}/recover-pre-dispatch`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function completeMarketResearchMetadataOnly(
  runId: string,
): Promise<MarketResearchRunResponse> {
  return request(`/market-research/runs/${runId}/complete-metadata-only`, {
    method: "POST",
  });
}

export function reviewMarketResearch(
  runId: string,
  payload: ReviewMarketResearchRequest,
): Promise<MarketResearchRunResponse> {
  return request(`/market-research/runs/${runId}/review`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function reconcileMarketResearchRecovery(
  runId: string,
  payload: ReconcileMarketResearchRequest,
): Promise<MarketResearchRunResponse> {
  return request(`/market-research/runs/${runId}/reconcile-recovery`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function redactMarketResearchSource(
  runId: string,
  sourceId: string,
  payload: RedactMarketSourceRequest,
): Promise<MarketResearchRunResponse> {
  return request(
    `/market-research/runs/${encodeURIComponent(runId)}/sources/${encodeURIComponent(sourceId)}/redact`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export function messageForError(error: unknown): string {
  if (error instanceof ApiError) {
    const messages: Record<string, string> = {
      planning_proposal_not_saved: "请先保存学习计划，再开始学习。",
      nonterminal_learning_run_exists: "还有一份计划正在学习，刷新后可继续。",
      historical_plan_confirmation_required: "这是旧计划，请确认是否继续使用。",
      learning_run_read_only: "这次学习只能查看，无法再提交答案。",
      learning_run_paused: "请先继续学习，再提交答案。",
      learning_activity_not_available: "当前任务已变化，请刷新后查看下一项。",
      invalid_available_minutes: "请填写 15 到 480 分钟之间的学习时间。",
      daily_overtime_confirmation_required: "超过 2 小时，请确认学习时间并填写原因。",
      invalid_pause_reason: "请填写暂停原因，最多 500 个字。",
      required_submission_field_missing: "还有内容没填，请检查后再提交。",
      invalid_submission_field_length: "回答长度不符合要求，请对照输入框旁的字数修改。",
      invalid_submission_choice: "请从列表中选择一个答案。",
      correction_must_target_latest_attempt: "这道题有更新的答案，请刷新后再修改。",
      runner_busy: "上一段代码还在运行，请稍后再试。",
      runner_requires_latest_attempt: "只能运行最近保存的代码，请刷新后再试。",
      runner_task_unavailable: "这道题暂时无法运行代码。",
      remote_runner_disabled: "服务器没有开启代码运行功能。",
      independent_review_relationship_required: "请填写评价人和你的关系。",
      independent_review_future_dated: "评价时间不能晚于现在。",
      review_task_not_available: "暂时不能开始这项复习，请查看复习安排。",
      invalid_email_delay: "发送延迟请填写 0 到 1440 之间的分钟数。",
      invalid_smtp_security: "请选择 STARTTLS 或 SSL 加密方式。",
      email_configuration_incomplete: "请补全收发邮箱、发件服务器、端口、用户名和密码。",
      credential_store_unavailable: "无法访问保存密码的位置，请检查凭据管理器后重试。",
      notification_not_found: "找不到这条通知，请刷新通知列表。",
    };
    const known = Object.hasOwn(messages, error.code) ? messages[error.code] : failureLabel(error.code);
    const reason = known ?? ({
      401: "登录状态已失效。请重新登录。",
      403: "当前操作未获授权。请先核对权限和设置。",
      404: "找不到这条记录。请返回列表核对。",
      409: "记录状态可能已变化。" + nextCheck,
      422: "提交内容未通过检查。请核对必填项和格式。",
      429: "请求过于频繁。请先查看可再次操作的时间。",
    }[error.status] ?? "暂时无法确认操作结果。" + nextCheck);
    return reason + " 错误编号 " + errorNumber(error.code, error.status);
  }
  if (error instanceof TypeError) {
    return "连接中断，暂时无法确认操作结果。" + nextCheck + " 错误编号 cs_net";
  }
  return "暂时无法确认操作结果。" + nextCheck + " 错误编号 cs_local";
}
