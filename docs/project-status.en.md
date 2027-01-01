# Project status

**English** · [简体中文](project-status.md)

December 20, 2026 · Product baseline [main at 3ed8465](https://github.com/joonas-001/cloud_study_everything/commit/3ed8465). [Handoff](operations/context-handoff-2026-12-20.en.md) · [Tracker](../TODO.en.md) · [Document map](development/document-map.en.md)

## Current scope

- Algorithms default to `0.2.2` with diagnostics, plans, practice, corrections, reviews and history. Technical acceptance of `0.3.0` did not open intake. Source review M8B-002 and decision M8G-001 remain pending.
- C++ and Python execution require an authorized isolated environment within budget. Evidence is specific to the test scope. Submission alone cannot establish mastery.
- Learning and exam goals can proceed without market data. Synthetic comparisons, paid research and real employment actions have distinct evidence and consent requirements.
- The [6D record](operations/milestone-6d-validation.en.md) covers a private owner deployment. Its live version has not been checked here. No multi-user release, public registration, desktop installer or mobile app was released. Bilingual documentation does not guarantee full UI coverage.

## Local worktree

December 31, 2026 · [STUDY-002](../TODO.en.md) builds on `main@a5d2f5f` and remains unmerged and undeployed. The local `/learning` page prioritizes existing assessments, plans and tasks. With no records, quick practice opens first. Read errors retain a retry path. Expand Study tools on desktop or Learning menu on mobile for reviews, progress and inbox. Settings remain accessible. The new menu and example support English and Chinese. Existing lessons and the demo remain in Chinese.

The example uses the [0.2.2 first maximum requirement](../skill-packs/algorithm/versions/0.2.2/curriculum/learning.yaml) and [offline walkthrough](../apps/web/src/components/lesson.tsx). Learners can correct choices. Hints, preset questions and the demo mark the exercise as assisted. Only local mode on loopback stores the versioned example ID, round, selected index, assistance and retry flags in the current tab. Practice works without storage, calls no AI, saves no conversation and creates no course evidence. Task and review links keep their original checks. Learning outcomes require separate validation.

January 1, 2027 · After the WebKit focus fix, `pnpm check:web` passed with 77 unit tests and a production build. The [learning tests](../apps/web/e2e/learning-workspace.spec.ts) used a temporary loopback port and mock APIs. Chrome and Firefox at 1440 × 900 and Chrome and WebKit at 390 × 844 each passed five scenarios without retries. Clicking Close or pressing Escape returned focus to the sidebar review button. These headless tests did not cover physical phones, the live backend or deployment.

A pre-PR check used the repository’s desktop and Pixel 7 profiles in local Chrome. It repeated the five scenarios and retained the original assertions for [review focus across viewports](../apps/web/e2e/diagnostic.spec.ts), [keyboard return and task switching during slow plan reads](../apps/web/e2e/experience-acceptance.spec.ts). All 16 passed. This check did not exercise the full backend assessment and submission flow.

## Recent changes

[PR #61](https://github.com/joonas-001/cloud_study_everything/pull/61) updated the home page, ten internal pages, learning and review workflows, goals, records, notifications, settings and tests. Mobile navigation follows Home, Goals, Learning and Records. The legacy `/more` redirects to goals. [#62](https://github.com/joonas-001/cloud_study_everything/pull/62) simplified Windows startup and [#63](https://github.com/joonas-001/cloud_study_everything/pull/63) updated README links. Their main CI runs [50481334895](https://github.com/joonas-001/cloud_study_everything/actions/runs/50481334895), [50571169338](https://github.com/joonas-001/cloud_study_everything/actions/runs/50571169338) and [50572557999](https://github.com/joonas-001/cloud_study_everything/actions/runs/50572557999) succeeded.

[PRs #27–30](development/branches.en.md) remain separate. Candidate 9F recorded `no_go`. 9G is unauthorized. See the [previous status](development/history/project-status.en.md) and [8G acceptance](architecture/milestone-8g-validation.en.md).

## Next decision

Choose a scoped learning trial, review one integration layer, or gather evidence for a cost or platform decision. [Proposals](development/product-decisions.en.md) require separate approval.
