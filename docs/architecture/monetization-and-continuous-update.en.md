# Milestone 5 career readiness and market research

**English** · [简体中文](monetization-and-continuous-update.md)

This English overview covers local readiness, controlled market research, and employment experiments. The Chinese specification contains the contracts, state transitions, and detailed acceptance criteria.

## 5A local readiness

The learner selects their goal, which may be exams, personal study, employment, freelancing, product development, or another goal. Career comparisons apply only to relevant goals. For exams and personal study, show learning evidence, gaps, and pending reviews.

Use existing local evidence, versioned deterministic rules, and clearly labelled synthetic market snapshots. Compare employment, freelancing, and product development within the selected capability scope. Keep policy, snapshot, assessment, and decision history reproducible. Synthetic comparisons demonstrate the workflow. Employment prospects and income remain uncertain.

## 5B controlled market research

The approved scope is the mainland China Chinese-language market, including junior C++ backend and applied algorithms roles, freelance work for smaller clients, and products for Chinese-speaking individual developers or algorithm learners. Use only approved first-party public sources from governments, regulators, standards organizations, and data owners. Model synthesis uses the official DeepSeek API with `deepseek-v4-flash`.

| Control | Rule |
| --- | --- |
| Spending | Up to ¥5 per month, ¥0.50 per day, and ¥0.20 per run, with monthly alerts at 50% and 80%. Stop if pricing changes, cannot be verified, or the balance is insufficient. Automatic top-ups are disabled. |
| Source access | Reuse a successful snapshot for seven days. After failure, wait 24 hours before revisiting an eligible source. The initial policy provides no manual override. |
| External transfer | Preview the exact sanitized material and record explicit confirmation for each synthesis. Use the same material structure to build the actual request. |
| Scope lock | Record the skill, exact pack version, capability, selected goal, source catalog, budget policy, and any readiness assessment. Reject a mismatched context. |
| Recovery and accounting | Reserve the budget before dispatch and audit the attempt. Expired dispatched attempts require explicit reconciliation. Unknown charges are recorded conservatively. |

All three paths in the current catalog are `context_only`. With `limited_background_v1`, the model can return background summaries, source IDs, uncertainty, and limitations. The backend assigns `indeterminate` to the paths and `no_change` to curriculum impact. Conclusive or conflicting results require a catalog that supports such evidence, at least two independent successfully fetched sources, and a direct signal relevant to the current research scope. A source withdrawal or excerpt deletion invalidates dependent synthesis results while preserving audit history.

The recorded live call returned HTTP 200 with the expected model, but its content failed validation. Usage was conservatively charged at ¥0.003597. It produced no accepted conclusion. Later validation used offline test doubles. See the Chinese specification for the exact live-call and recovery gates.

## 5C employment experiments

The initial experiment path covers junior C++ backend and applied algorithms employment in mainland China. Freelancing and product development remain available as comparison paths. The experiment feature itself supports employment first.

- **Draft.** A learner can create a draft with gaps. Record the capability scope, intended audience, hypothesis, time and cost bounds, stop conditions, planned manual action, and review date.
- **`local_ready`.** All six evidence dimensions need evidence. Blocking source, retention, and manual review flags must be cleared before approving a local plan.
- **`action_ready`.** Require scoped operation evidence of at least `verified` and retention evidence of `retained` within 90 days. Transfer and work samples each require an independent human review within 90 days using a managed rubric and matching the exact capability. An accepted market study must be within seven days and match the goal, capability scope, and exact skill pack manifest. Future-dated records are invalid.

Generate plans, checklists, and copyable material locally. Record an action only when the learner confirms completing it outside the application. If evidence, source freshness, goal, or version no longer matches, block or pause the experiment and reassess before resuming.

Optional local income records support currency, gross basis, fees, direct costs, amount received, date, and verification status. Amounts are hidden by default. Revisions are append-only, export to JSON or CSV requires confirmation, and deletion removes sensitive values while retaining an amount-free audit marker. Income records do not contribute to skill evidence.

## Feedback into learning

Turn research and experiment gaps into reviewable proposals for diagnostics, corrections, reviews, projects, supplemental units, replanning, source review, or pausing a path. Include the reason, evidence, expected workload, and plan impact. The learner confirms a change before it enters their learning plan. Publish changes to managed teaching content as a new skill pack version. [Skill pack architecture](skill-pack-system.en.md)
