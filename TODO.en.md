# Open work guide

**English** · [简体中文](TODO.md)

Updated January 1, 2027. The [Chinese ledger](TODO.md) is the sole tracker. Use [project status](docs/project-status.en.md) for delivered work and the [archived tracker](docs/development/history/TODO.en.md) for the earlier guide. A task entry grants no authorization.

## Where to look

| IDs | State and next decision |
| --- | --- |
| DOCS-001, GIT-001 | Completed [documentation reorganization](docs/development/README.en.md) and [branch cleanup](docs/development/branches.en.md). Preserve the former rules, evidence and all 26 open items. |
| GIT-002 | Review the four conflicting PRs separately from this change. The last three share a commit chain. |
| STUDY-001, RUN-001, HOST-001, CHANNEL-001 | [Open proposals](docs/development/product-decisions.en.md) covering learning outcomes, runtime choices, hosting and distribution. |
| STUDY-002 | [Completed locally](docs/project-status.en.md#local-worktree) on main@a5d2f5f. After the review focus fix, `pnpm check:web` passed with 77 unit tests, type checking and a production build. All five [mock API scenarios](apps/web/e2e/learning-workspace.spec.ts) passed in four browser and viewport combinations, including click and keyboard focus restoration. A pre-PR check repeated those five scenarios and three unchanged navigation, review and task tests in Chrome desktop and Pixel 7 emulation. All 16 passed. No real course run or learning outcome evaluation. |
| M8B-002, M8G-001 | Source review and explicit intake decision. Keep 0.3.0 closed. |
| M5B-LIVE-001, M5C-002, SOURCE-001/002 | Real provider verification and employment actions remain blocked. Track source review separately. |
| ADAPTIVE-001, FUTURE-001 | Deterministic selection and shadow evaluation exist in the closed track. Further adaptations require separate decisions. |
| I18N-02/03/04 | Preserve bilingual documentation. UI and versioned teaching content have separate scopes. |

On January 1, 2027, STUDY-002 added assertions to the [existing unit tests](apps/web/src/components/max-example.test.ts) for unanswered rounds, restored help and retry flags, the fourth card and a correct first choice. All five corresponding faulty variants in temporary copies were detected. Product behavior stayed unchanged. The repeated `pnpm check:web` passed with 77 tests.

On January 1, 2027, [PR #65 CI](https://github.com/joonas-001/cloud_study_everything/actions/runs/53088353396) exposed Next development storage interference and an Escape focus race. STUDY-002 now checks the exact practice key and value, isolates read and write failures and focuses help on render. In Next development mode, Chrome desktop and Pixel 7 emulation each passed six practice and three existing regression tests. Remote verification is pending.

The deferred items remain in the Chinese ledger, including knowledge tools, tutoring, extensions, secondary skills and public expansion. The ledger records status, prerequisites and evidence. Cancelled items retain their reason and date.
