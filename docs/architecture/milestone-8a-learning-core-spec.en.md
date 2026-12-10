# Milestone 8A capability map and curriculum specification

**English** · [简体中文](milestone-8a-learning-core-spec.md)

This overview describes the design accepted on August 28, 2026. Use the [machine-readable specification](milestone-8a-spec.json) for exact capability IDs, prerequisite edges, diagnostic signals, and remediation units. See [8G validation](milestone-8g-validation.en.md) for later implementation evidence and the intake decision.

## Shared curriculum

The specification defines 12 domains, 46 capabilities, and 34 units, within ceilings of 48 capabilities and 36 units. The domains are programming, mathematics, analysis and correctness, linear structures, hashing, searching and sorting, recursion and divide and conquer, trees and heaps, graph fundamentals, greedy algorithms, dynamic programming, and integrated quality. Prerequisites form a directed acyclic graph. The engine interprets stable IDs and policy.

The planned 4,740 minutes cover the course content. At 120 minutes a day, that is about 40 content days before diagnostics, remediation, checkpoints, and delayed reassessments. Use C++ as the primary practice language and Python as the second. Verify executable evidence separately for each language.

## Diagnostic and evidence rules

| State | Rule |
| --- | --- |
| `ready` | At least two independent deterministic positive signals and no prerequisite requiring remediation |
| `remediation_required` | A governed critical error or at least two independent negative signals |
| `inconclusive` | Insufficient evidence, including self-report, skipped answers, uncertainty, or the session limit |

Stop each diagnostic at 36 questions or 50 minutes, whichever comes first. Rank questions by downstream blockers, ability to distinguish remediation from readiness, repetition, and stable ID. Record a reason if selection falls back to the governed fixed sequence. Diagnostic results guide placement.

Keep historical pack content and evidence tied to exact versions. A learner entering `algorithm@0.3.0` would take a new diagnostic. The fixed review intervals of 1, 2, 4, 7, and 15 days remain authoritative. Adaptive candidates run in shadow evaluation. The four branches, engineering, interviews, contests, and theory, have separate evidence gates. Evidence profiles support local JSON, CSV, and print views.

8A approved the design specification. Each implementation stage and the decision to open intake had separate approval requirements. [Milestone 8 overview](milestone-8-learning-core.en.md)
