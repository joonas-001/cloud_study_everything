# Milestone 6C rehearsal runbook

**English** · [简体中文](milestone-6c.md)

This English overview describes the August 15, 2026 procedure. Use the complete Chinese runbook for execution details and stop conditions.

## Database and rollback

Stop local writes and verify that the Web and API listeners have stopped. The rehearsal tool creates a consistent SQLite snapshot and an encrypted artifact. It migrates a temporary copy through Alembic and checks foreign keys, per-table counts and semantic digests, event order, and content locks. Repeat those checks after reverse restoration. Keep the private key offline. Retain the encrypted artifact and aggregate report, then restore the original local services.

## Cloud candidate verification

Verify the exact archived candidate in its own release directory and keep the live app in place. The separate Unix-socket broker runs under its own service identity. FastAPI has no Docker socket access. Verify pinned runtime images, the ten Runner checks, scoped resource cleanup, live service health, backup timer, private HTTPS, and resource headroom. Stop the broker after the test. At the close of 6C the production policy still had `remote_enabled=false`.

A mismatch in identity, version, security, resources, cost, or live service health stops the rehearsal. The later 6D activation had a separate authorization and repeated its release checks. [6C validation](milestone-6c-validation.en.md) · [6D runbook](milestone-6d.en.md)
