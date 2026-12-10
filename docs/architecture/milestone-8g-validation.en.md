# Milestone 8G technical validation

**English** · [简体中文](milestone-8g-validation.md)

September 1, 2026 (Asia/Shanghai). Branch `codex/milestone-8g`, based on `codex/milestone-8f@8875bb3`. Technical acceptance passed and the owner’s final intake decision remained pending.

## Authorization and intake

The owner separately authorized the second content review, migration and rollback testing, live Runner validation on pinned images, issue privacy regressions, desktop and mobile E2E, and the full local release gate.

Remote source access was outside that approval. `M8B-002` still requires review of exact source pages and versions, licensing, accessibility, and mapping from sources to teaching claims. The recommendation was to retain `algorithm@0.3.0` at `draft + intake: closed`, with `algorithm@0.2.2` as the default. Real database writes, a tailnet candidate, remote GitHub writes, external AI, public release, and cloud changes remained outside the authorized scope.

The recorded `algorithm@0.3.0` manifest SHA-256 is `884fc51a24e65ce81706c4a4b669023dbe8c32a62cffcbdaa0e9d7846a2e2114`.

## Second content review

The versioned review record is validated by `pnpm check:milestone-8g`. Coverage reached 9 of 34 learning units (26.47% against a 25% minimum), 20 of 64 diagnostic questions (31.25% against a 30% minimum), and 4 of 10 local source metadata mappings. All 22 Runner tasks, six rubrics, 60 assessment criteria, and four branch gates were reviewed. Required topics included multiple valid solutions, complexity assumptions, proof and counterexample scope, hidden tests, evidence levels, and the wording of mastery limits. [Review record](../../governance/milestone-8g-content-review-v1.json)

The review corrected two content issues. The minimum spanning tree answer now states the objective of minimizing total edge weight while connecting every vertex. The recurrence question now specifies `T(1)=Theta(1)` and a power-of-two input size. Corrections were applied to source JSON, generated YAML, manifest content digests, and registry digests for the unreferenced `0.3.0` draft. Historical versions `0.1.0` through `0.2.2` retained their original content.

## History, migration, and privacy

The Alembic `0011 → 0010 → 0011` regression preserved diagnostic, planning, and learning history. Downgrade converted `paused` runs into terminal `ended` runs with reason `milestone_8d_migration_downgrade` and retained their history. Upgrade verified schema, historical events, content locks, and version references. All 26 targeted migration, history, and issue privacy tests passed.

The backend suite also covered backup and restore, deployment preflight, diagnostic replay, evidence boundaries, and negative sanitized-diagnostic cases. Testing used temporary databases and synthetic records.

## Live Runner verification

Docker Engine `29.6.2` used `D:\CloudStudy\DockerData`. The data root used about 5.305 GB against a 6 GB hard limit, and the D drive had about 150.16 GB available. The observed GCC 15.2.0 and Python 3.14.3 images matched the exact pinned digests.

All ten checks passed for C++, Python, network isolation, read-only root, absence of host repository and Docker socket mounts, and process, wall-time, combined-output, and memory limits. All 22 tasks and 66 governed tests in `algorithm@0.3.0` passed. Each task and final cleanup reported zero containers labelled `cloud-study.runner=1.1.0`.

`tools/verify_milestone_8g_runner_tasks.py` enforces `--pull never`, exact runtimes, the full test set, security assertions, and per-task cleanup. The results provide infrastructure and fixture evidence. Individual learner evidence requires separate assessed work. A later inventory attempt occurred after the Docker Desktop Linux engine had stopped. The last successful zero-residue check was the one captured by the live verification script.

## WebKit readiness and E2E

The first release run encountered a WebKit access-control error during repeated navigation. The investigation attributed it to cold-start and hydration timing in isolated E2E. Probes were changed to wait for actual API `/health` and same-origin `/api/health`. The navigation flow now waits for the real Today overview and all six home API requests to finish.

The formal matrix then passed desktop Chromium, Pixel 7 mobile, tablet Chromium, and WebKit. Production cross-origin and proxy rules stayed in force, and the tests used no error allowlist. Running only the repeated-navigation WebKit test with a cold start may still fail in the first fresh browser context and pass on subsequent repetitions.

## Final gate

The fresh September 1 run of `pnpm.cmd release-readiness` succeeded in 617.5 seconds.

- Governance passed, including `milestone-8g: OK`, as did Ruff formatting and lint and mypy.
- Backend: 147 passes and one expected Windows file-permission skip.
- Frontend: 44 passes across 10 files. The production build generated 13 static pages.
- Playwright: 26 passes and six configured browser or capability skips.
- Contract regeneration showed no drift. Secret scanning and `git diff --check` passed.

No new dependencies were added during 8G. Live Runner verification requires a configured Docker engine and was exercised separately from offline release readiness.

## Outstanding gates

Substantive remote source review under `M8B-002` and the owner’s final intake decision remained pending. The exercise left the real database and existing cloud deployment unchanged. No tailnet candidate was deployed. GitHub labels, milestones, pinned issues, settings, and test issues were outside the exercise, as were external AI, email, paid resources, and public release. [Milestone 8 design](milestone-8-learning-core.en.md)
