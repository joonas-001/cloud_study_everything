# Milestone 8C adaptive diagnostic validation

**English** · [简体中文](milestone-8c-validation.md)

This summary covers the deterministic diagnostic accepted locally on August 30, 2026. The Chinese record details the API, audit and replay rules, and browser test adjustments.

## Selection and evidence

Rank candidate questions by downstream blockers, ability to distinguish remediation from readiness, prior use, and stable question ID. A capability is `ready` after at least two positive deterministic signals from different questions, provided no prerequisite requires remediation. A governed critical error yields `remediation_required`. Insufficient, uncertain, or skipped answers remain `inconclusive`.

Corrections replay from the latest revisions. Stop at 36 questions, 50 minutes, completed classification, or the user's request. Record decisions and verify them when resuming. If normal ranking fails, fall back to the governed fixed sequence and record why. Results are capped at `diagnostic_signal_only`. Older packs retain their fixed-sequence behavior.

## Results and limits

The local release suite passed 126 backend tests with one expected skip, 43 frontend tests, the production build, and 22 end-to-end tests with six configured skips. The WebKit test setup switched to a same-origin `/api` rewrite. Production origin and identity policies were unchanged.

The API continued to reject new `0.3.0` sessions with `skill_package_intake_closed`. Tests used local fixtures without creating real diagnostic records. [Later 8G validation](milestone-8g-validation.en.md)
