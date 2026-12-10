# Milestone 8D learning execution validation

**English** · [简体中文](milestone-8d-validation.md)

This summary covers the August 31, 2026 acceptance of daily tasks, scoped evidence, and branch gates. The Chinese record contains the migration details and test matrix.

## Daily work and evidence

The default daily budget is 120 minutes. Exceeding it requires confirmation for that day and a recorded reason. Schedule due retention tasks, corrections, blocking prerequisites, and new material in that order. Deferrals record a reason without counting as skill failures. Learners can pause and resume, with an event trail. Explicitly ended runs are terminal.

Structural checks can provide scoped `supported` evidence. A validated result from the pinned Runner can provide `verified` for the task. A passing delayed test with the same task, language, and runtime can provide `retained`. Human reviews use a managed rubric and are valid for at most 90 days. Review records exclude identity documents and attachments.

The twelve-domain checkpoint reports first-pass progress. The four branch gates report satisfied, expired, invalid, missing, retention, and review states. Finishing a run does not itself unlock a branch.

## Results and limits

Alembic `0011` added paused runs, scoped and language-specific evidence fields, and human reviews. The new ordering applies only to packs declaring the four branch gates. Existing versions keep their previous ordering.

Local verification recorded 129 backend passes with one expected skip, 44 frontend passes, 13 static pages, and 22 end-to-end passes with six configured skips. Migration, backup and restore, deployment preflight, and contract checks also passed. Validation used temporary databases and synthetic records. The default pack remained `0.2.2`. [Later 8G validation](milestone-8g-validation.en.md)
