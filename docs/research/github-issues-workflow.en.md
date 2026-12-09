# GitHub issue governance

**English** · [简体中文](github-issues-workflow.md)

This English overview covers the workflow adapted for Yunyixue. The Chinese research record includes the upstream comparison, exact form fields, managed labels, and rollout history. For submission steps, see [How to report an issue](../contributing/reporting-issues.en.md).

## Reporting routes

| Report | Entry point | Initial labels |
| --- | --- | --- |
| Reproducible defect | Bug form | `type:bug`, `status:needs-triage` |
| Feature or improvement | Feature form | `type:enhancement`, `status:needs-triage` |
| Curriculum, source, assessment, or evidence problem | Content form | `type:content`, `status:needs-triage` |
| Security problem | [Private reporting](../../SECURITY.md) | Private channel |

The forms request reproducible facts and observable acceptance criteria. A curriculum issue includes the exact skill pack version and, where applicable, the capability, unit, activity, or source ID. Search for existing reports before filing.

## Diagnostic privacy

Generate the diagnostic in Settings → System status → Report an issue. The user previews the full text, removes optional fields, and copies the result for manual submission. The application uses an allowlist of structured metadata, including versions, health, route, known operation, managed event names, audit IDs, and reason codes. Keep credentials, identities, private addresses and paths, learner work, evidence text, source excerpts, AI content, financial data, raw logs, and infrastructure secrets out of the report and screenshots.

## Triage and verification

1. Start at `status:needs-triage`. Request missing details with `status:needs-info`. Link duplicates to the original report and record reasons for declined requests.
2. If a request for details gets no follow-up for 14 days, a maintainer can close the issue manually. It can be reopened later.
3. Record an accepted report with `status:accepted`. Before implementation, verify the owner authorization and link the exact stage, GitHub Milestone, and corresponding `TODO.md` item.
4. Track work through `status:blocked` or `status:in-progress`, then `status:needs-verification`. Use `Closes #...` after tests, acceptance evidence, and limitations are recorded.
5. Record the closure reason as `completed`, `duplicate`, `not-planned`, or `cannot-reproduce`. If the same defect returns, reopen the issue and apply `regression`.

The repository tracks rules and approvals in [project instructions](../../AGENTS.en.md) and the [task tracker](../../TODO.en.md). GitHub issues track specific work, milestones provide a remote view, and PRs carry implementation and CI evidence. The local database retains learning and product audit records. Remote label synchronization and repository settings changes require separate owner authorization.
