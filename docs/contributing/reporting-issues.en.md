# How to report an issue

**English** · [简体中文](reporting-issues.md)

This guide was prepared as a candidate for a pinned issue in milestone 8F. Publishing it as a pinned issue, synchronizing labels, or submitting test issues requires separate authorization.

## Submit a report

1. Reproduce the issue on the current version. Search for matching titles, reason codes, capability IDs, or activity IDs.
2. Choose Bug, Feature or improvement, or Content or evidence. For security issues, use the [private reporting process](../../SECURITY.md).
3. In the application, open Settings → System status → Report an issue. Generate the diagnostic, preview it in full, and remove optional fields you do not need.
4. Copy the sanitized diagnostic, open GitHub, review it again, and submit it manually. The application only prepares the diagnostic for copying.

## Review the diagnostic

The diagnostic can include the app version, a non-identifying system summary, health status, database schema revision, page route, managed operation, exact skill pack version, runner protocol and enablement, feature flags, UUID audit IDs, reason codes, timestamps, and managed event names.

Keep answers, code, work samples, evidence text, reviewer materials, credentials, identities, email addresses, private addresses, local paths, SQLite data, backup keys, AI or market content, income, and billing details out of reports and screenshots. The diagnostic has no full-log, attachment, or background-upload feature.

## Triage and close

- A new issue starts with `status:needs-triage`. Use `status:needs-info` when details are missing.
- Link duplicate reports to the original and apply `duplicate`.
- A maintainer may manually close an issue after 14 days without a reply to a request for information. The issue can still be reopened.
- An accepted issue carries `status:accepted`. Implementation requires separate authorization and links to the exact stage, GitHub Milestone, and `TODO.md` item.
- Use `Closes #...` in a pull request only after tests, acceptance evidence, and limitations have been recorded.
- Record the closure reason as `completed`, `duplicate`, `not-planned`, or `cannot-reproduce`.
- If the same defect returns, reopen the original issue and apply `regression` where possible.

## Where decisions are recorded

[Project instructions](../../AGENTS.en.md) describe the long-term rules. The [task tracker](../../TODO.en.md) points to the approval and implementation records. GitHub Milestones track remote work, issues identify verifiable tasks, and pull requests preserve implementation and CI evidence. Repository authorizations and application records remain authoritative for their respective purposes. See [issue governance](../research/github-issues-workflow.en.md) for the broader workflow.
