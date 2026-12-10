# Milestone 6C database migration and rollback evidence

**English** · [简体中文](milestone-6c-migration-2026-08-15.md)

On August 15, 2026, the rehearsal used an encrypted copy of the local real SQLite database while API and Web writes were stopped. The source was at Alembic `0010`, with 47 managed tables and 54 rows. Migration and reverse restoration matched per-table counts and semantic digests, event order, and content locks. Integrity checks passed with zero foreign-key violations.

The offline private key remained local, temporary plaintext copies were removed, and the original services returned to health. The release record contains aggregate results and digests. The original database remained in place. [6C validation](../milestone-6c-validation.en.md)
