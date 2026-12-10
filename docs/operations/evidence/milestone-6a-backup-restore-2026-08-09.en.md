# Milestone 6A synthetic backup and restore exercise

**English** · [简体中文](milestone-6a-backup-restore-2026-08-09.md)

On August 9, 2026, the local exercise migrated a synthetic SQLite database, created an encrypted backup, removed the synthetic source, and restored to a new path. The restored Alembic `0010` database matched its recorded SHA-256, passed `quick_check`, had zero foreign-key violations, and retained the managed default settings.

The Windows preflight initially failed to call the pnpm shim. After the platform-specific invocation was corrected, preflight exited successfully. The targeted suite passed eight tests with one expected file-mode skip on Windows.

The exercise established local recovery of a synthetic database. Off-host recovery, live cloud identity, and real data migration were separate checks. [Backup and restore guide](../backup-and-restore.en.md)
