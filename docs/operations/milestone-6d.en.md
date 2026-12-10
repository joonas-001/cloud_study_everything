# Milestone 6D controlled rollout runbook

**English** · [简体中文](milestone-6d.md)

The owner authorized 6D on August 21, 2026 for the existing Singapore instance, with one owner account, private Tailscale HTTPS, and the approved remote Runner. Live AI, live source access, email, scaling, public registration and launch, and new paid resources require separate authorization.

## Recorded rollout status

The initial read-only preflight confirmed healthy API, Web, backup timer, and tailnet node. The cloud app was on 7F commit `6acdaca` while upstream main was `b213a91`. The owner selected a separate 6D baseline and accepted the resulting return to the mainline interface.

The browser API fix `c781fe1` was deployed, with `5b4af16` retained for rollback. PR #19 CI run `32623662266` recorded 22 successful jobs. The migration checks matched, and the broker remained enabled for the live API. The validation record includes the later completion of manual acceptance, the owner’s decision to waive the remaining observation time, and the headless browser limitation. [6D validation](milestone-6d-validation.en.md)

## Versioned activation boundary

- Retain `single-user-singapore-v1.json` as the immutable disabled policy for 6B and 6C.
- Use `single-user-singapore-v2.json` version `1.1.0` for 6D. The Runner setting is the change in enabled capabilities.
- Newly generated daily encrypted backups record policy `1.1.0`. Keep the earlier `1.0.0` artifacts readable.
- Keep live AI, source access, and email disabled. Retain the owner-only identity, tailnet access, SQLite, budget, backup, and log requirements.
- Run the broker under `cloud-study-runner`. It is the only application service identity in the Docker group. FastAPI has no Docker socket access.
- Require exact app and Runner commit markers, pinned images, the Docker version, policy, service units, environment file permissions, and zero project containers before activation.
- The activation script repeats the ten checks before connecting the broker to live FastAPI. Failure stops and disables the broker, restores the previous environment, and attempts to restore the API.

## Release sequence

1. Record the exact 40-character app and Runner commits and each `git archive` SHA-256.
2. Confirm local `release-readiness` and corresponding GitHub Actions runs succeeded.
3. Stop local writes. Make the final encrypted backup and record the local database SHA-256, Alembic revision, and aggregate semantic digest.
4. Stage a new cloud release without overwriting the current one. Verify the archive digest, install locked dependencies, and build the production app.
5. Stop the live API and Web. Back up the synthetic cloud database and current environment files.
6. Restore the real database to a new path and apply the formal Alembic migration. Compare all 47 tables, per-table counts, foreign keys, event order, content locks, and semantic digests. Stop on any discrepancy.
7. Switch atomically to the exact release and install its matching systemd units and commit markers.
8. Run deployment preflight. Verify TLS, sole owner identity, rejection of the wrong identity, sign-out or revocation, API, and key desktop and mobile paths.
9. Run `tools/activate_controlled_live_ubuntu.sh --apply`. It repeats the ten-check Runner matrix before restarting the live API and persistently enabling the broker.
10. Recheck closed public ports, loopback-only API and Web, owner-only Tailscale Serve, zero leftover project containers, the backup timer, disk, memory, swap, and spending alerts.
11. Keep the local database and previous cloud release available for rollback during observation. If a stop condition is reached, disable the Runner, restore the prior environment and database, and switch back to the previous release.

## Evidence to retain

- Authorization time, operator, exact commits, archive digests, and policy version.
- Encrypted backup filename and digest. Exclude private keys and sensitive content.
- Schema, per-table counts and digest comparisons, foreign keys, event order, and content locks.
- TLS, authentication, authorization, session revocation, and desktop and mobile smoke results.
- Runner matrix, image digests, socket permissions, Docker permissions, and cleanup.
- Service and listener state, resource headroom, backup timer, spending alerts, and rollback evidence.
- Observation start and end, errors, security events, spending, and final acceptance.
