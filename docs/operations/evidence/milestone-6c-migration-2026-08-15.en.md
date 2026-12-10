# Milestone 6C database migration and rollback evidence

**English** · [简体中文](milestone-6c-migration-2026-08-15.md)

## Scope and privacy

The August 15, 2026 rehearsal used an encrypted copy of the local real SQLite database. API and Web writes were stopped during the exercise and both services passed health checks after restart. The original database stayed in place and was not uploaded. The offline key was used only in the owner's secure local directory. The repository record contains aggregate results and digests. Learning, diagnostics, market research, and credential contents were excluded.

## Results

| Check | Recorded result |
| --- | --- |
| Source schema | Alembic `0010` |
| Data scope | 47 managed tables, 54 rows |
| Encrypted backup format | `CSBKP01`, RSA-OAEP-SHA256 and AES-256-GCM |
| SQLite integrity and foreign keys | Passed, with zero violations |
| Alembic upgrade | Passed |
| Per-table counts and semantic digests | Matched the source copy |
| Event order | Passed |
| Immutable content locks | Per-table semantic digests matched |
| Reverse restoration | Matched the source copy |
| Temporary plaintext copies | Removed |
| Original local services | API and Web returned to health |

Encrypted artifact SHA-256 is `822fbebcdf44229e5bf0841962b68b3bb8bc892587b98cddb5bf87dc3d6b6748`.

The owner retained the encrypted artifact and detailed JSON report in a secure local directory. The rehearsal verified migration and rollback of the copy. Production migration and 6D activation required separate authorization. [6C validation](../milestone-6c-validation.en.md)
