# Milestone 8E capability profile and calibration validation

**English** · [简体中文](milestone-8e-validation.md)

August 31, 2026. Branch `codex/milestone-8e`, based on `codex/milestone-8d@fe8e0ac`. Verification used temporary databases and synthetic records.

## Authorization and scope

The owner authorized local scoped capability profiles, JSON and CSV exports, print views, learning analytics, and isolated shadow review evaluation. The fixed 1, 2, 4, 7, and 15-day schedule remained authoritative for review tasks.

The work introduced no dependencies or migrations, nor changes to managed files or digests for `algorithm@0.1.0` through `0.3.0`. The phase kept real `0.3.0` intake closed and used no external AI, remote sources, live Runner, GitHub remote writes, or cloud changes. Later phases and deployment required separate approval.

## Read-only evidence profile

- `CapabilityProfileService` projects existing learning runs, activities, assessments, scoped evidence, human reviews, review tasks, Runner audit records, and immutable content locks. The source records remain authoritative.
- Group `algorithm@0.3.0` by 12 domains and 46 exact capability IDs. Label older records without a graph or scope ID as `legacy_unscoped`.
- For each capability, show the six evidence levels, record counts, freshness, verification method, Runner protocol, runtime, image and test scope, human reviews, source, retention, manual and version follow-ups, and what the evidence establishes.
- Evidence older than 90 days counts as expired and contributes no current grade or claim. Pending flags remain separate from evidence.
- JSON, CSV, and browser print views exclude submission text, code, output text, credentials, financial amounts, and public links. The profile issues no certificates.

## Learning analytics and shadow review

Analytics record attempts, passes, failures, uncertainty, corrections, first attempts, first deterministic passes, shortest time to correction, and due, overdue, passing, and failing reassessments. Global comparisons use estimated plan minutes and estimated minutes for completed tasks, with `actual_minutes_available=false`. The analysis excludes page dwell time, clicks, completion rates, income, job searches, and external actions from mastery judgments. It produces no cross-version mastery percentage, intelligence score, efficiency rank, or success probability.

`review-outcome-candidate@1.0.0` pins the model, parameters, input schema, code version, and SHA-256. It reads minimal result fields for one exact skill version. Internal comparison requires at least 30 samples, five passes, five failures, and four checkpoint positions. Otherwise it returns `insufficient_data`. Shuffled input produces the same result. Per-item predictions and recall probabilities are not exposed. The API reports `affects_tasks=false`, `affects_evidence=false`, and `affects_user_conclusions=false`. Authoritative execution does not call the candidate.

## Web and contracts

The Evidence page adds exact scope, summaries of capabilities, evidence, and human reviews, a plan variance display, collapsible profiles for the twelve domains, scoped records, shadow-evaluation limits, and export and print actions. Manual desktop and mobile screenshot checks found no horizontal overflow and confirmed mobile actions were reachable. OpenAPI and generated TypeScript contracts explicitly represent profiles, analytics, privacy, and shadow evaluation.

## Verification and remaining limits

Six targeted 8E and 8D backend tests passed. Twelve combined profile, encrypted recovery, and migration rollback tests passed, with Alembic remaining at `0011`. ESLint, TypeScript, and 44 Vitest tests passed. E2E recorded 22 passes and six configured skips across desktop, mobile and tablet Chromium, and WebKit. It covered profiles, exports, `insufficient_data`, exclusion of submission content, and the candidate's isolation from tasks.

Full `release-readiness` passed with 132 backend tests and one expected skip, 44 frontend tests, a production build with 13 static pages, 22 E2E passes, governance, contract parity, and secret scanning.

At the close of 8E, `0.2.2` remained the default and `0.3.0` stayed closed. Source review, second review, and all 22 live Runner tasks on locked images remained pending. Shadow data was insufficient for comparing candidates or changing strategy. Any later change requires a new pack version, an offline calibration report, and owner approval. 8F reporting, remote GitHub configuration, 8G, a real-data beta, a tailnet candidate, and any production or external AI change were outside this acceptance. [Later 8G validation](milestone-8g-validation.en.md)
