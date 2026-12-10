# Milestone 6D controlled rollout runbook

**English** · [简体中文](milestone-6d.md)

This English overview covers the private single-owner rollout approved on August 21, 2026. Use the complete Chinese runbook for execution. The historical acceptance record includes the later browser fix and final acceptance. [6D validation](milestone-6d-validation.en.md)

## Release sequence

1. Pin the exact app and Runner commits and archive digests. Verify local release readiness and CI.
2. Stop local writes and create the final encrypted backup. Preserve the source database, existing cloud configuration, synthetic database, and prior release as rollback points.
3. Stage the candidate in a new release directory. Restore the migrated database to a new path and check schema, per-table counts, foreign keys, event order, content locks, and semantic digests before switching.
4. Verify TLS, exact owner identity, revocation, application health, and private routes. Repeat the ten Runner checks before the broker connects to live FastAPI.
5. Confirm loopback listeners, owner-only Tailscale access, cleanup, the backup timer, available resources, and spending. Use the documented rollback if a stop condition is reached.

## Boundaries and evidence

Policy `1.1.0` enables the remote Runner through the separate broker. External AI, live sources, and email remain disabled in this scope. New backups identify the policy version, and earlier artifacts remain readable. Record release identifiers, backup digests, validation results, resources, and costs without private keys or sensitive content.
