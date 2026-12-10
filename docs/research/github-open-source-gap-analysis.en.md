# Learning platform gap analysis

**English** · [简体中文](github-open-source-gap-analysis.md)

This overview summarizes the August 27, 2026 research baseline. The Chinese report contains the candidate revisions, feature matrix, licensing notes, and source links. The findings describe the repositories reviewed at that time. [Current project status](../project-status.en.md)

## What the review compared

LearnHouse and Open edX informed course authoring and operations. Bloom, OpenTutor, and ChatTutor provided examples of tutoring, imports, or interaction. Oppia illustrated branching instruction and feedback. freeCodeCamp and Exercism provided examples of programming practice and evidence from work. Kolibri provided an example of low-connectivity content distribution.

The review used public repository pages, README files, licenses, and revision records. It treated popularity as a discovery signal. The review found no sampled project covering the full Yunyixue workflow from diagnosis and versioned planning through isolated practice, scoped evidence, delayed reassessment, and goal-based experiments.

## Highest-priority gaps at the baseline

| ID | Gap | Proposed response |
| --- | --- | --- |
| `GAP-P0-01` | The algorithms pack covered only an entry slice. | Build a capability map and enough exercises, transfer tasks, and checkpoints to support continuous study. |
| `GAP-P0-02` | Diagnostics used a fixed sequence. | Add explainable, replayable selection, stopping conditions, and a fallback. |
| `GAP-P0-03` | Reviews used fixed intervals. | Collect and calibrate outcomes before activating an adaptive schedule. |
| `GAP-P0-04` | Learners lacked a unified view of scoped evidence. | Provide exportable profiles with assessment scope, method, date, runtime, and limitations. |
| `GAP-P0-05` | Learning trends and policy effects were hard to evaluate. | Measure attempts, corrections, retention, expiry, and review status by capability. |

The milestone 8 plan used these gaps to prioritize the learning core. The research placed materials import, editing, knowledge organization, and wider platform features in later work. [Milestone 8 overview](../architecture/milestone-8-learning-core.en.md)

## Reuse and follow-up

Record the exact upstream version and evidence when evaluating a candidate. Review code, course content, assets, data, and dependencies under their applicable licenses before reuse. For example, freeCodeCamp's code and curriculum have separate licensing terms, and the Exercism website was reviewed as a product reference. The baseline was a read-only review. Adoption requires a separate owner decision.
