# Branches and open pull requests

**English** · [简体中文](branches.md)

This snapshot uses [main at 3ed8465](https://github.com/joonas-001/cloud_study_everything/commit/3ed8465) on December 20, 2026. Recheck conflicts after base changes.

| PR and head | Scope | Conflicts at that base |
| --- | --- | --- |
| [#27](https://github.com/joonas-001/cloud_study_everything/pull/27) · `e5e0978` | Independent pinned issue submission hub | README, TODO and issue reporting guide |
| [#28](https://github.com/joonas-001/cloud_study_everything/pull/28) · `86e0406` | Data ownership, authentication and sessions | README, TODO, project status, experience acceptance test, global CSS and app shell |
| [#29](https://github.com/joonas-001/cloud_study_everything/pull/29) · `87e25d4` | Draft privacy, export and deletion work built on #28 | The six above and system settings |
| [#30](https://github.com/joonas-001/cloud_study_everything/pull/30) · `3c0ac39` | Support and operations built on #29 | Same seven files as #29 |

All four diverged from main at `305986a`. Each adjacent pair in #28 → #29 → #30 differs by one additional commit. Integrating #30 would include both predecessors. Review #27 separately. Reconcile the other layers in order and retest identity isolation, privacy, least privilege, migrations, rollback and the current UI. Keep all four open pending review.

Of 61 remote branches, 52 old tips were ancestors of main. Three more matched the complete trees of PRs #61–63. After backup, cleanup removed those 55 branches. Before this documentation PR, main, the four open PR branches and `joonas-001-patch-1` remained. The latter contains an independent README edit. Local candidates and machine artifacts stay separate.

Main uses M9 for knowledge tools and M10 for AI tutoring. Candidate branches use 9B–9F for multi-user readiness and M10 for interface work. Cite the branch and feature alongside each ID. The [Chinese record](branches.md) lists exact paths and the conflict check.
