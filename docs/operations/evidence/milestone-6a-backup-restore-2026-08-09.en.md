# Milestone 6A synthetic backup and restore exercise

**English** · [简体中文](milestone-6a-backup-restore-2026-08-09.md)

The August 9, 2026 exercise verified a local recovery workflow for a synthetic SQLite database. Off-host recovery and the production recovery objectives of 24 hours for data loss and four hours for restoration required separate validation.

## Environment

- Node.js 24.14.0, Python 3.14.3, pnpm 11.16.0, and uv 0.11.32.
- Synthetic SQLite database migrated from an empty file to Alembic `0010`.
- `RSA-OAEP-SHA256+AES-256-GCM` with a 3072-bit RSA public key.
- Deployment policy `single-user-singapore@1.0.0`.

The exercise used a Git-ignored local temporary directory for databases, backup artifacts, and temporary keys. The offline private key was generated solely for the exercise.

## Procedure

1. Create the synthetic database through the repository migration entry point and upgrade it to Alembic `0010`.
2. Generate the exercise key pair with `tools/manage_backup.py keygen`.
3. Create the encrypted backup with `tools/manage_backup.py create` and review nonsecret envelope metadata with `inspect`.
4. Confirm the backup exists. Remove the synthetic source database to simulate loss.
5. Restore the backup with the offline private key to a previously unused path.
6. Verify the digest, schema, SQLite quick check, foreign keys, and baseline row counts.
7. Run `tools/deployment_preflight.py` with the restored database and synthetic configuration.

## Results

| Check | Recorded result |
| --- | --- |
| Backup format version | `1` |
| SQLite file size | `700416` bytes |
| Manifest and restored database SHA-256 | Both matched `83861196986e832d8ba756cd5eaa6de013bd9ab93382e0b7c4222e5e6d4f2683` |
| Alembic revision | `0010` |
| SQLite `quick_check` | `ok` |
| Foreign key violations | `0` |
| Default settings rows | `app_settings=1`, `notification_preferences=1` |
| Deployment mode | `private_preview` |
| Remote Runner | `false` |
| External calls | `false` |
| Target region | `singapore` |
| Preflight exit code | `0` |

The first Windows preflight could not launch `pnpm.cmd` via the extensionless `pnpm` name. After the launcher selected `pnpm.cmd` on Windows and `pnpm` elsewhere, preflight exited with code `0`. Eight targeted deployment and backup tests passed, with one expected skip for POSIX file modes on Windows.

The exercise verified recovery from a local authenticated backup after synthetic source loss. Live cloud identity, off-host recovery, real data migration and recovery timing, remote Runner, live integrations, and a public release were outside the exercise scope. [Backup and restore guide](../backup-and-restore.en.md)
