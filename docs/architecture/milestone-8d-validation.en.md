# Milestone 8D learning execution and branch gate validation

**English** · [简体中文](milestone-8d-validation.md)

August 31, 2026 (Asia/Shanghai). Branch `codex/milestone-8d`, based on `codex/milestone-8c@c05b3a7`. Local code, migrations, contracts, UI, and automated checks were completed within the authorized scope. `algorithm@0.3.0` stayed at `draft + intake: closed`.

## Authorization and scope

The owner authorized 8D on August 30, 2026 for shared-curriculum execution, daily rescheduling, scoped evidence, fixed delayed reviews, a twelve-domain checkpoint, and four branch gates. Later phases, default intake changes, substantive remote source review, external AI, full live Runner validation, remote GitHub writes, cloud changes, and public release required separate approval.

The tests used temporary databases and synthetic records. They created no real diagnostic, planning, learning, or evidence records for `0.3.0`. The default intake remained `0.2.2`.

## Implementation

- The daily budget defaults to 120 minutes. An overrun requires confirmation for that day and a recorded reason.
- Shared-curriculum tasks are ordered by due retention checks, failed-task corrections, blocking prerequisites, and new material. A day avoids stacking multiple high-load new domains.
- A time or cognitive-load deferral adds a reason without recording a skill failure. Learners can pause and resume with an event trail. Explicitly ended runs are terminal.
- The twelve-domain checkpoint reports first-pass progress. Whole-domain and overall mastery require separate evidence.
- Deterministic structural checks can provide scoped `supported` evidence. C++ and Python can provide `verified` for the task only after independent validation of the pinned Runner result. `retained` requires a passing due reassessment with the same task, language, and runtime.
- Structurally valid transfer, explanation, and work-sample text can advance. Human review is required for a judgment of technical correctness.
- External human review records the relationship, exact capability and activity scope, governed rubric, outcome, and date. It rejects future dates and empty relationships, excludes identity documents and attachments, and is valid for at most 90 days.
- The four branch gates show satisfied, expired, future-invalid, missing, retention, and pending review states. They do not select a branch automatically. Completion, infrastructure probes, self-assessment, and AI judgments do not unlock branches.

Alembic `0011` added the `paused` state, scope and language evidence fields, and the human review table. Upgrade, downgrade, backup and restore, and deployment preflight were aligned with the migration head. Packs `0.1.0` through `0.2.2` retained their content and task order. New scheduling applies to shared-curriculum packs declaring the four branch gates.

## API and UI

OpenAPI and TypeScript contracts add responses for daily overruns, deferrals, pause and resume, the twelve-domain checkpoint, human review, and branch gates. The learning workspace shows priorities, deferral reasons, scope and language limits, pause and resume, the checkpoint, the governed review form, and unmet gate criteria.

The client reads the checkpoint first and requests branch gates only when the exact pack version declares the shared curriculum. The `0.2.2` page keeps its existing contract and does not show `0.3.0` intake.

## Verification

- Backend: 129 passes, with one expected Windows file-permission skip.
- Frontend: 44 Vitest passes, with TypeScript and ESLint passing.
- Production build: 13 static pages.
- Desktop, mobile, tablet Chromium, and WebKit: 22 end-to-end passes, with six configured skips.
- Ruff, mypy, migration, recovery, preflight, historical execution, and Runner protocol regressions passed.
- Registry, manifest, source, planning, content, assessment, review, mastery, Runner, security, external calls, deployment, contract parity, and secret scanning passed.

An initial E2E run found that the new order affected historical `0.2.2` activity order. Limiting reordering to shared-curriculum packs with the four gates resolved it. Targeted regressions and the complete E2E rerun passed.

## Limits at 8D completion

The phase used no remote sources, external AI, live Runner, dependency installation, remote GitHub writes, or local service or cloud changes. Substantive source review, a second review, and all 22 live tasks on locked images remained pending. The local fixtures and E2E results cover their test scope. 8E, 8F, 8G, and opening intake each required separate authorization. [Later 8G validation](milestone-8g-validation.en.md)
