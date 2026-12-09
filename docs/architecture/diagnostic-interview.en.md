# Diagnostic interview architecture

**English** · [简体中文](diagnostic-interview.md)

Approved on July 27, 2026. This design covers the draft algorithm diagnostic, the local deterministic test provider, and authorization for external AI. It describes the initial milestone. See [project status](../project-status.en.md) for the current release.

## Interview flow

Learners start or resume a session. Each question includes the reason for asking it. They can answer, skip, mark uncertainty, or correct a previous answer. The service recalculates the question path from the latest revision for each question and audits each state change.

A session locks the provider, model, credential reference, and exact skill pack version. The first version uses non-streaming HTTP and permits one active session per exact skill pack version. Treat pasted code as untrusted text. Draft diagnostics support preview only and cannot produce a formal learning plan, a mastery finding, or career advice.

## Draft preview and consent

To create a draft preview, require `preview: true`, the `local-deterministic` provider and its fixed test model, an empty `credential_reference`, `external_ai_consent: false`, and skill pack `availability: available`. Mark the stored session and the UI as preview. Activating a skill pack still requires source, content, assessment, compatibility, and manual approval checks.

External AI requires two approvals. The global `app_settings.external_ai_enabled` switch defaults to `false`. While off, keep local functions available, explain the limits in the UI, and leave stored credential references unused. Each external session also requires explicit confirmation, with the provider, model, credential reference, data categories, and confirmation time recorded. The initial milestone uses simulated provider capabilities to test authorization.

## Session state and storage

An `active` session becomes `ended` when the learner ends it or the idle limit expires, and `failed` on a defined fatal error. The design reserves `plan_saved` for a validated and persisted formal plan. All three are terminal. Check idle expiry on reads and writes and store the transition and event in one transaction.

| Record | Contents |
| --- | --- |
| `app_settings` | Singleton settings, external AI switch, idle limit of 120 minutes by default, and last update |
| `diagnostic_sessions` | UUID, exact skill pack ID and version, preview flag, provider and credential lock, consent, status, current question, timestamps, and end reason |
| `diagnostic_answers` | Append-only revisions with question ID, `answered`, `skipped`, or `uncertain` status, optional text, revision number, replaced answer ID, and creation time |
| `diagnostic_events` | Session creation and resume, answer changes, path recalculation, global consent changes, and end or failure events |

SQLite enforces one active session per `(skill_id, skill_version)` with a partial unique index. Audit payloads contain the structured metadata needed for review and exclude API keys.

## Skill pack and API

The manifest declares the `diagnostic_definition` content kind. Its [schema](../../contracts/skill-pack/diagnostic-definition.schema.json) defines each stable question ID, prompt, rationale, answer type, and next question for each response state. The local provider uses the structured state to choose the next question. Free-text correctness remains unassessed.

- `GET /settings/privacy` and `PUT /settings/privacy`
- `POST /diagnostic-sessions`
- `GET /diagnostic-sessions/active`
- `GET /diagnostic-sessions/{session_id}`
- `POST /diagnostic-sessions/{session_id}/answers`
- `POST /diagnostic-sessions/{session_id}/answers/{question_id}/corrections`
- `POST /diagnostic-sessions/{session_id}/end`

A duplicate creation request returns a conflict with the existing session ID. Writes to terminal sessions also return a conflict.

## Interface and verification

Show the preview label, code-handling boundary, locked configuration, external transfer state, question rationale, and actions for answering, correction, resume, and ending. Cover empty, loading, error, and completed states before closure. Support keyboard focus, text labels, `aria-live`, reduced motion, and desktop and mobile layouts.

Verify migrations, active-session uniqueness, both consent gates, preview restrictions, immutable configuration, answer revisions, path recalculation, idle expiry, API integration, frontend production builds, accessible browser flows, mobile viewports, OpenAPI and generated type parity, and `release-readiness`.
