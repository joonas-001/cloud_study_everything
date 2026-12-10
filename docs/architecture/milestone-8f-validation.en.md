# Milestone 8F issue reporting validation

**English** · [简体中文](milestone-8f-validation.md)

August 31, 2026 (Asia/Shanghai). Branch `codex/milestone-8f`, based on `codex/milestone-8e@8cd0e36`. The owner authorized repository-side issue preparation and in-app sanitized reporting. Static files, deterministic API, UI, and verification passed locally. Remote repository configuration, later phases, intake, external calls, cloud changes, and public release remained subject to separate approval.

## Repository assets and governance

| Asset | Coverage |
| --- | --- |
| `.github/ISSUE_TEMPLATE/bug.yml` | Defect, expected behavior, minimal reproduction, impact, version, and previewed diagnostic |
| `.github/ISSUE_TEMPLATE/feature.yml` | Problem, ideal behavior, timing, project scope, and acceptance criteria |
| `.github/ISSUE_TEMPLATE/content.yml` | Exact skill version, governed IDs, issue type, minimum evidence, and requested treatment |
| `.github/ISSUE_TEMPLATE/config.yml` | Blank issues disabled and security reports routed privately |
| `SECURITY.md` and `docs/contributing/reporting-issues.md` | Bilingual reporting guidance at the time of this validation, with a guide prepared for possible pinning |

`governance/issues-v1.json` pins label names, colors, and descriptions for category, status, priority, area, and relationships. The lifecycle runs from `needs-triage` through `needs-info`, `duplicate`, `rejected`, or `accepted`, then `blocked` or `in-progress`, `needs-verification`, and `closed`. A regression can be reopened. After 14 days without requested information, closing is manual. Closure reasons are `completed`, `duplicate`, `not-planned`, and `cannot-reproduce`.

An accepted implementation issue references its exact stage, GitHub Milestone, and `TODO.md` ID. Acceptance itself grants no approval to implement. Remote synchronization is `authorized: false` in this record. The `pnpm check:issues` command checks the three forms, blank issue policy, private security route, label uniqueness and colors, lifecycle, 14-day manual rule, and privacy guidance as part of `release-readiness`. [Issue governance](../research/github-issues-workflow.en.md)

## Read-only diagnostic

1. In Settings → System status → Report an issue, choose bug, feature, or content and evidence.
2. The backend permits only governed pages, operations, exact skill versions, UUID audit IDs, reason codes, and event names.
3. Preview all allowlisted fields and remove optional entries as needed.
4. Explicitly copy the diagnostic to reveal the GitHub link.
5. Open GitHub, check the result, and submit manually. The app does not create, comment, upload, or retry.

The diagnostic includes the app version, optional release commit, nonidentifying system summary, Web and API health, database revision, deployment mode, Runner and external-call booleans, and explicitly selected governed context. It excludes answers, code, evidence text, raw logs, SQLite data, credentials, identity, private endpoints, income, and AI or market content.

Before returning the preview, the backend scans for Windows, UNC, and common Unix paths, email addresses, private IPv4 addresses, credential patterns, and non-GitHub URLs. Failures return a stable reason without reproducing the matched value. Preview data is not persisted and attachments are unavailable. The GitHub link carries the form and title selections. The diagnostic remains in the clipboard. [Reporting guide](../contributing/reporting-issues.en.md) · [Security policy](../../SECURITY.md)

## Verification and scope at close

All 14 targeted tests passed, covering the three forms, allowlist, optional-field removal, absent automatic submission and attachments, invalid governed fields, and sensitive-pattern negatives. The full backend gate passed 146 tests with one configured skip. Ruff, mypy, and issue governance passed. Migrations, dependencies, and managed skill pack bytes were outside the change.

ESLint, TypeScript, and 44 frontend tests passed. The production build generated 13 static pages. Playwright recorded 26 passes and six configured skips. Desktop and mobile Chromium exercised all three report types, preview, route removal, clipboard copy, and link visibility before and after copy. The tests did not open the link. All root `release-readiness` checks passed, including contract parity and secret scanning.

At completion, no remote labels, milestones, pinned issues, repository settings, test issues, or private vulnerability reporting had been enabled by this work. Real records, migrations, live external calls, source review, second review, and live verification of 22 Runner tasks were outside the acceptance. Intake for `algorithm@0.3.0` remained closed, with `0.2.2` the default. [Later 8G validation](milestone-8g-validation.en.md)
