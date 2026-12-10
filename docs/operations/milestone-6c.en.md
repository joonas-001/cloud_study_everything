# Milestone 6C rehearsal runbook

**English** · [简体中文](milestone-6c.md)

## Authorization and scope

On August 15, 2026, the owner authorized the database migration and rollback rehearsal and separately authorized implementation and cloud verification of the remote Runner. The private preview policy kept `remote_enabled=false` before and after validation. The decision to include the Runner in 6D defined the scope of that later rollout. Activation required separate approval and a new preflight.

6C used a copy of the database and a separate Runner candidate. It kept the live app, production traffic, and sole real database in place. It used the existing cloud instance and kept live AI, source access, and email disabled.

## Database migration and rollback rehearsal

1. Confirm that the source database, backup public key, and local offline private key are available. Keep the private key off the server.
2. Stop local API and Web through the repository launcher. Confirm that ports `3000` and `8000` have no listeners.
3. Run `tools/run_migration_rehearsal.py` with `--confirm-writes-stopped`.
4. The tool creates and encrypts a consistent SQLite snapshot through the SQLite Backup API and decrypts a copy in a temporary directory.
5. Apply the formal Alembic upgrade to that copy. Verify integrity, foreign keys, per-table row counts and semantic digests, event order, and content locks. Restore from the same encrypted artifact and repeat the checks.
6. Clear the temporary plaintext copies. Retain only the encrypted artifact and aggregate JSON report in the secure directory.
7. Restore the original local services after success or failure. Keep the sole real database in place.

## Remote Runner topology

FastAPI runs as `cloud-study` and connects to `/run/cloud-study-runner/runner.sock`. The independent systemd broker runs as `cloud-study-runner`, the Docker group member. The broker starts short-lived containers with no network, no host mounts, a read-only root, and a non-root identity.

- Place the candidate under `/opt/cloud-study/runner/current`, separate from the live app.
- The broker accepts length-limited JSON frames for `availability`, `execute`, and `cleanup_stale`.
- Keep FastAPI outside the Docker group and deny it Docker socket access.
- The broker has no TCP address family, Linux capabilities, or privilege escalation. It uses a read-only system and its own temporary directory.
- The systemd unit is static. Stop it after validation.
- Provision only the exact image digests in `runtimes/registry.yaml`. Use `--pull never` for practice.
- Preserve the single-task limit and the existing memory, CPU, process, timeout, output, and tmpfs limits.

## Cloud verification sequence

1. Record the live commit, services, listeners, memory, swap, disk, and budget limits.
2. Encrypt a backup of the existing synthetic database using the public key.
3. Stage the exact candidate separately and verify the archive SHA-256.
4. Use the authorized Ubuntu 24.04 package source for Docker Engine and record its version. Provision the locked GCC 15.2.0 and Python 3.14.3 images.
5. Start the static broker and check that the FastAPI identity cannot access the Docker socket.
6. Run the ten-check matrix over the Unix socket. Verify C++, Python, network isolation, read-only root, absence of host mounts and Docker socket, process limits, timeout, combined output, and memory.
7. Check that no project-labelled containers remain. Stop the broker.
8. Recheck API, Web, backup timer, loopback listeners, private Tailscale access, memory, and disk.
9. On failure, keep `remote_enabled=false`, record the result, and stop.

## Stop conditions

Stop if image, platform, protocol, or safety declarations differ from the locked values. Stop if FastAPI can reach the Docker socket or a container gains network, host mounts, root, a writable root, or extra capabilities. A failed resource check, incomplete project cleanup, insufficient capacity, changed or uncertain spending, or impact on live services, backups, private access, or the real database also stops the exercise. Escalate the finding before choosing any fallback or proceeding to 6D.

## Recorded delivery

PR #16 merged at `65529de`, with 22 successful jobs in both PR CI `31886478208` and main CI `31886598716`. The broker and production policy were disabled at the end of 6C. [6C validation](milestone-6c-validation.en.md) · [6D runbook](milestone-6d.en.md)
