# Find development documents by task

**English** · [简体中文](document-map.md)

Start with the [handoff](../operations/context-handoff-2026-12-20.en.md), then choose a row for the current question. This index covers the documents on main at `3ed8465` and the new starting points. Each validation report applies to its recorded revision, environment and scope.

## Take over the project

| Question | Start here | Check the details |
| --- | --- | --- |
| What does the project offer? | [Repository home](../../README.md) · [Documentation](../README.en.md) | [Development guide](README.en.md) |
| What has shipped? | [Project status](../project-status.en.md) · [Tracker guide](../../TODO.en.md) | [Task ledger in Chinese](../../TODO.md) · [Branch inventory](branches.en.md) · [History](history/) |
| What may I do? | [Project instructions](../../AGENTS.en.md) · [Detailed rules](rules/) | [License](../../LICENSE.md) |
| How should we assess a proposal? | [Product discussion and open questions](product-decisions.en.md) | [Learning platform research](../research/github-open-source-gap-analysis.en.md) |

## Run checks and report issues

| Question | Start here | Check the details |
| --- | --- | --- |
| How do I run and debug the application? | [Local development](../contributing/local-development.en.md) · [API](../../apps/api/README.en.md) · [Web](../../apps/web/README.en.md) | [API contract](../../contracts/api/openapi.json) |
| Which checks does CI run? | [Root scripts](../../package.json) · [Repository checks](../../tools/repo_checks.py) | [Environment setup](../../.github/actions/setup-project/action.yml) · [CI workflow](../../.github/workflows/ci.yml) · [End-to-end entry point](../../tools/run_e2e.mjs) |
| How do I report an issue? | [Reporting guide](../contributing/reporting-issues.en.md) · [Issues workflow](../research/github-issues-workflow.en.md) | [Classification](../../governance/issues-v1.json) · [Form settings](../../.github/ISSUE_TEMPLATE/config.yml) · [Bug](../../.github/ISSUE_TEMPLATE/bug.yml) · [Content](../../.github/ISSUE_TEMPLATE/content.yml) · [Feature](../../.github/ISSUE_TEMPLATE/feature.yml) |
| How do I report a security concern privately? | [Security policy](../../SECURITY.md) | Keep credentials, personal data and exploitable details out of public issues. |

## Learning and evidence

| Question | Design | Validation and implementation |
| --- | --- | --- |
| How does the diagnostic inform a learning plan? | [Diagnostic interview](../architecture/diagnostic-interview.en.md) · [Planning](../architecture/learning-planning.en.md) | [8C adaptive diagnostics](../architecture/milestone-8c-validation.en.md) · [Diagnostic and practice tests](../../apps/web/e2e/diagnostic.spec.ts) |
| What counts as completing practice, corrections and reviews? | [Learning execution](../architecture/learning-execution.en.md) · [Review policy research](../research/review-policy.en.md) | [8D tasks and branch criteria](../architecture/milestone-8d-validation.en.md) · [8E profiles and calibration](../architecture/milestone-8e-validation.en.md) · [Runtime registry](../../runtimes/registry.yaml) |
| How should I interpret market comparisons and application records? | [Goals, market research and employment experiments](../architecture/monetization-and-continuous-update.en.md) | [5B audit](../operations/evidence/milestone-5b-audit-2026-07-29.en.md) · [Research registry](../../readiness/market-research-registry-v1.json) · [Spending policy](../../readiness/policies/deepseek-v4-flash-budget-v1.json) |

## Curriculum and skill packs

Read the [skill pack architecture](../architecture/skill-pack-system.en.md) and [registry](../../skill-packs/registry.yaml). Look up the exact version pinned to the learning record. Preserve historical content and evidence. The curriculum notes below are in Chinese.

- Historical versions include [0.1.0](../../skill-packs/algorithm/versions/0.1.0/curriculum/README.md), [0.2.0](../../skill-packs/algorithm/versions/0.2.0/curriculum/README.md) and [0.2.1](../../skill-packs/algorithm/versions/0.2.1/curriculum/README.md).
- [0.2.2](../../skill-packs/algorithm/versions/0.2.2/curriculum/README.md) is the default. [0.3.0](../../skill-packs/algorithm/versions/0.3.0/curriculum/README.md) has passed technical acceptance and remains closed to new learners.

| Stage | Documents | Evidence |
| --- | --- | --- |
| 8A scope and capability graph | [Learning core plan](../architecture/milestone-8-learning-core.en.md) · [Content specification](../architecture/milestone-8a-learning-core-spec.en.md) | [Machine-readable spec](../architecture/milestone-8a-spec.json) · [Validator](../../tools/validate_milestone_8a_spec.py) |
| 8B curriculum and diagnostics | [Content validation](../architecture/milestone-8b-validation.en.md) | [Diagnostic content](../architecture/milestone-8b-diagnostic-content.json) · [Follow-ups](../architecture/milestone-8b-diagnostic-followups.json) |
| 8C–8E learning workflow | See “Learning and evidence” above | Match tasks and reviews to the exact version and capability scope. |
| 8F feedback and privacy | [Feedback validation](../architecture/milestone-8f-validation.en.md) | [Report preview tests](../../apps/web/e2e/issue-reporting.spec.ts) |
| 8G acceptance and availability | [Technical acceptance](../architecture/milestone-8g-validation.en.md) | [Content review](../../governance/milestone-8g-content-review-v1.json) · [Runner task checks](../../tools/verify_milestone_8g_runner_tasks.py) |

## Interface and interaction

- For current behavior, compare [navigation](../../apps/web/src/lib/navigation.ts), the [interface copy audit in Chinese](../design/inner-page-copy-audit.md) and [experience tests](../../apps/web/e2e/experience-acceptance.spec.ts).
- For design history, see the [initial visual direction](../design/visual-direction.en.md), [7A baseline](../design/milestone-7a-experience-baseline.en.md), [frontend redesign](../design/milestone-7-frontend-redesign.en.md), [7E design system](../design/milestone-7e-design-system.en.md) and [7F acceptance](../design/milestone-7f-experience-acceptance.en.md). Earlier screenshots and labels reflect their original revisions.

## Private deployment, backups and rollback

Start with the [deployment architecture](../architecture/internet-deployment.en.md). Check the current authorization before restarting services, migrating data, rolling back or accessing cloud resources.

| Question | Runbook | Historical evidence |
| --- | --- | --- |
| How was recovery tested? | [Encrypted backup and restore](../operations/backup-and-restore.en.md) | [6A recovery rehearsal](../operations/evidence/milestone-6a-backup-restore-2026-08-09.en.md) |
| How was the private preview configured? | [6B private preview](../operations/private-preview.en.md) | [Single-user policies](../../deployment/policies/) |
| What did migration and remote execution cover? | [6C rehearsal](../operations/milestone-6c.en.md) | [Migration record](../operations/evidence/milestone-6c-migration-2026-08-15.en.md) · [6C validation](../operations/milestone-6c-validation.en.md) |
| What did the controlled rollout verify? | [6D runbook](../operations/milestone-6d.en.md) | [6D acceptance, cost and limitations](../operations/milestone-6d-validation.en.md) |
