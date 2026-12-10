# Milestone 8B skill pack and content validation

**English** · [简体中文](milestone-8b-validation.md)

August 29, 2026 (Asia/Shanghai). Branch `codex/milestone-8b`, based on `main@90e16e2b78df54e8bca32e22bae6225fa4deab9d`. The authorized local static delivery passed the full release checks. Intake remained closed, with remote source review and further content sampling still pending.

## Baseline evidence

The main-branch push workflow ran from 03:46:36 to 03:51:03 UTC on August 25, 2026. All 22 jobs passed, including API and Web tests, end-to-end tests, contract parity, secret scanning, and `release-readiness`. The 8B branch started at that exact revision and incorporated the 8A documentation by cherry-pick. At the time of this record, the branch remained local. [Baseline CI run](https://github.com/joonas-001/cloud_study_everything/actions/runs/32806434805)

## Static deliverables

`algorithm@0.3.0` remained `draft`, with `availability: available` and `intake: closed`. The default remained `0.2.2`. The phase created no diagnostic, planning, learning, or evidence records.

| Item | Count or version |
| --- | --- |
| Domains / capabilities | 12 / 46 |
| Learning units / estimated duration | 34 / 4,740 minutes |
| Activities / assessment criteria | 166 / 60 |
| Deterministic diagnostic questions | 64, including 46 baseline questions and 18 follow-ups with distinct prompts |
| Runner tasks | 22, with separate C++ and Python tasks for each of 11 applicable domains |
| Self-assessment rubrics | 6 |
| Branch gates | 4, for engineering, interviews, contests, and theory |
| Manifest / Runner protocol | `1.1.0` / `1.1.0` |
| Engine contract | `>=0.4.0 <0.5.0` |

Generic schemas and governance checks validated contract completeness, unique content kinds, acyclic capability and unit graphs, known references, diagnostic coverage and unique prompts, consistency between answers and critical misconceptions, required per-unit study and structure checks, source authority and diversity, activity and six-dimension evidence coverage, exact Runner scope, content budgets, four branch gates, and closed intake. Existing packs `0.1.0` through `0.2.2` retained their files, manifest digests, and registry values.

## Verification

- Ruff and mypy passed for the generator. Registration, manifests, sources, planning, learning content, assessment, review, mastery, and Runner contracts passed for current and historical packs.
- Negative governance tests rejected missing contracts, dependency cycles, unknown capabilities, coverage gaps, contradictory answers, and open intake.
- Local `release-readiness` passed with 121 backend tests and one expected skip, 43 frontend tests, a production build, and 22 desktop, mobile, tablet, and WebKit end-to-end passes with six configured skips. Contract parity and secret scanning passed.

## Limits at 8B completion

The exercise used local static checks. Live Runner work, external AI, remote source access, dependency installation, and deployment or service changes were outside the exercise. Structural checks and internal question-bank review establish consistency within their scope. Teaching explanations, answers, complexity assumptions, hidden tests, and individual capability require separate evidence. Catalog `access_note` entries record the absence of fresh remote review. Remote source and license review, second review, live Runner verification, and the intake decision remained tracked for later work. [8G validation](milestone-8g-validation.en.md)
