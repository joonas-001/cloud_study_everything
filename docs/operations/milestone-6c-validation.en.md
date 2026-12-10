# Milestone 6C validation

**English** · [简体中文](milestone-6c-validation.md)

This English summary records the scope and results of the August 15, 2026 rehearsal. The Chinese record contains artifact hashes, exact runtime and image identifiers, and the complete test matrix.

## Database migration and rollback rehearsal

The owner authorized an encrypted copy of the real database for a migration and rollback rehearsal. The rehearsal matched the schema, per-table semantic digests, foreign keys, event order, and content locks on reverse restoration. The database was at Alembic `0010` with 47 tables and 54 rows.

The original database remained in place, and live services returned to health. Temporary plaintext copies were removed. The offline private key stayed outside the repository and cloud candidate.

## Remote Runner candidate

The isolated cloud candidate used commit `f1d78f858626d82bed8ecced3c464c92cdbff9c7`. FastAPI communicated with a separate Unix-socket broker and had no Docker socket access. The candidate used a separate release directory and left the live API and Web services in place.

The final run passed ten checks covering C++ and Python execution, network isolation, a read-only root, absence of host repository and Docker socket mounts, process limits, a three-second timeout, 64 KiB combined output, and 256 MB memory. The tests for those last three limits passed when the configured limit stopped the workload.

After validation, the broker was stopped and the Unix socket was removed. The production policy still had `remote_enabled=false` at the end of 6C, with zero project-labelled containers left. The infrastructure result establishes no individual learner assessment. See [6D validation](milestone-6d-validation.en.md) for the subsequent activation.

See the [rehearsal runbook](milestone-6c.en.md) and [database migration evidence](evidence/milestone-6c-migration-2026-08-15.en.md).

## Delivery evidence

Local `release-readiness` passed with 114 backend tests, one expected skip, 42 frontend tests, 13 static pages, and eight desktop and mobile end-to-end tests. Contract parity and the secret scan passed. PR #16 merged at `65529de`. Its PR and main-branch CI runs each recorded 22 successful jobs. [PR #16](https://github.com/joonas-001/cloud_study_everything/pull/16) · [PR CI](https://github.com/joonas-001/cloud_study_everything/actions/runs/31886478208) · [Main CI](https://github.com/joonas-001/cloud_study_everything/actions/runs/31886598716)
