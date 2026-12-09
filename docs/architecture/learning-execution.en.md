# Learning execution, practice, and evidence

**English** · [简体中文](learning-execution.md)

This English guide summarizes milestones 4A and 4B. The Chinese specification contains the complete schemas, API design, UI flows, acceptance criteria, and local runtime validation record.

## Versioned learning

Milestone 4A implemented the first complete learning workflow for the shared algorithms curriculum. It uses a saved preview for the exact skill pack version. Learners can explicitly select an older compatible preview and can confirm reuse after a previous run reaches a terminal state. The UI identifies previews that predate a more recent diagnostic or plan.

Historical versions remain readable. Version `algorithm@0.1.0` closed new intake and froze active diagnostics and draft plans with reasons and audit records. Version `0.2.0` required a new diagnostic. The first persistent reference locks its manifest and managed content. Milestone 4B shipped as `0.2.1`; the cppreference source classification update shipped as `0.2.2`, classifying it as a community-maintained reference. Existing records retain their exact versions.

## Activities and review

Reading can advance after acknowledgement. Deterministic practice requires a passing result or a deterministically checked correction. Explanation, code text, transfer, and work samples can advance after structural validation. That validation supports only the claims the check establishes.

Submissions and corrections are append-only. An initial learning pass moves the run to `retention_pending`. A failed delayed review keeps it there and adds another correction and review opportunity. A successful review advances it to `completed`, which records completion of that run. An explicitly `ended` run is read-only. The learner can adjust daily study time. Review policy and intervals are versioned with the skill pack. See the [fixed review schedule and research](../research/review-policy.en.md).

## Evidence

Track understanding, execution, transfer, work samples, retention, and correction independently. Show evidence levels separately from `manual_review_pending`, `retention_due`, and `source_review_pending`. Aggregate only evidence that has not been superseded by a correction.

In 4A, self-assessment, ordinary correction text, and unexecuted code provide `limited` evidence. Deterministic structural checks and corrections against known errors can provide `supported`. A delayed attempt can provide `retained_limited` when the assessment still has 4A limitations. Source metadata changes create review flags and leave existing evidence available.

## Isolated code practice

Milestone 4B introduced Runner protocol `1.1.0` for GCC 15.2.0 and Python 3.14.3, with one job at a time. Compilation is limited to 15 seconds, 768 MB, one CPU, and 64 processes. Execution is limited to 3 seconds, 256 MB, one CPU, and 32 processes. Source, per-test input, and combined output each have a 64 KiB limit.

The approved baseline uses Linux containers with digest-locked images. The sandbox has no network access, runs as a non-root user, uses a read-only root filesystem and a bounded temporary workspace, and applies the configured capability and privilege restrictions. Host data, credentials, repositories, and the Docker socket stay outside the sandbox.

A complete pass on locked tests can produce `verified` for the operation tested. A passing delayed Runner reassessment can produce `retained` for the corresponding scope. The local infrastructure verification and learner evidence are recorded independently. Milestone 5C retains its own eligibility checks.
