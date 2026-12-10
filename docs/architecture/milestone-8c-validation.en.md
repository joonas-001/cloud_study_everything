# Milestone 8C deterministic adaptive diagnostic validation

**English** · [简体中文](milestone-8c-validation.md)

August 30, 2026 (Asia/Shanghai). Branch `codex/milestone-8c`, based on `codex/milestone-8b@b10a90c`. Authorized local implementation, contracts, UI, and automated checks were complete. Intake for `0.3.0` remained closed.

## Authorization and implementation boundary

The owner authorized deterministic adaptive diagnostics on August 29, 2026. Later phases, intake changes, remote sources, external AI, the full live Runner recheck, GitHub remote writes, and cloud changes required separate approval.

The implementation reused `diagnostic_sessions`, append-only `diagnostic_answers`, and `diagnostic_events`, with no new migrations or dependencies. Versions `0.1.0` through `0.2.2` retained the fixed-sequence adapter and historical behavior. The registry kept `0.2.2` open and `0.3.0` at `draft + intake: closed`.

## Deterministic rules

- Use only the exact skill pack's governed questions, capability graph, and diagnostic strategy. The selection procedure is local.
- Rank candidates by downstream blockers, ability to distinguish remediation from readiness, frequency of repetition, and stable question ID.
- Set `ready` after two or more positive deterministic signals from different questions when no prerequisite requires remediation. A governed critical error sets `remediation_required`. Skipped, uncertain, nondeterministic, or insufficient signals leave the state `inconclusive`.
- Recompute from the latest revision of each answer after a correction. If a prerequisite requires remediation, keep affected downstream capabilities inconclusive.
- If ordinary ranking fails, record the reason and use the governed fixed sequence. The same normalized answer state yields the same SHA-256, status, and next question.
- Stop at 36 questions, 50 minutes, completion of classification, or the user's request. Leave insufficiently covered capabilities inconclusive.
- Record every decision in an append-only audit event. On resume, recompute and compare the digest and next question. Reject future timestamps, unknown references, missing or corrupted audit events, and inconsistent persisted state.

Output is capped at `diagnostic_signal_only`. It is used for placement and cannot confer `supported`, `verified`, or `retained` evidence, overall mastery, branch unlocks, or eligibility for real work.

## API and interface

Compatible response fields expose diagnostic mode, current decision, question and time budgets, scoped status for 46 capabilities, and the reason code and explanation for the current question. Historical versions return `fixed_sequence` with empty decision and capability fields to preserve client behavior.

For an adaptive session, the UI shows replayability, reasons for selection, budget use, counts by state, and evidence limits. The page continued to start `algorithm@0.2.2` previews. The API test verified `skill_package_intake_closed` for a new `0.3.0` session.

## Verification and remaining limits

Automated tests covered fixed-sequence regressions, deterministic replay, restart recovery, two positive signals, critical errors, downstream recomputation, both budget stops, fallback, rejection of altered persisted state and future timestamps, and closed intake.

Local `release-readiness` passed with 126 backend tests and one expected skip, 43 frontend tests, a production build, and 22 desktop, mobile, tablet, and WebKit end-to-end passes with six configured skips. Skill pack governance, contract parity, and secret scanning passed.

The first full run exposed a cancelled request that WebKit reported as an access-control error during repeated navigation. The isolated E2E environment then used the same-origin `/api` rewrite. Server-side test setup kept a direct connection to the exact API address. E2E passed after the change while production CORS, CSP, and identity controls stayed in force.

The tests used local fixtures. Real `0.3.0` records, learner code execution, remote sources, live Runner, external AI, dependencies, and service or cloud changes were outside this exercise. Substantive source review, second content review, and full pinned-image Runner verification remained tracked separately. [8G validation](milestone-8g-validation.en.md)
