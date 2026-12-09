# Single-user private preview runbook

**English** · [简体中文](private-preview.md)

This English guide summarizes the original 6B synthetic-data preview procedure. Consult the Chinese runbook for the complete step order, permission requirements, and failure handling. Cloud creation, spending, and activation follow the owner's phase-specific approval.

## Fixed environment

Use one Tencent Cloud Lighthouse instance in Singapore with 2 vCPU, 2 GiB of memory, and 40 GiB of storage. Next.js and FastAPI bind to loopback. Tailscale Serve is the only identity proxy and exposes a private HTTPS address to the single allowlisted Microsoft personal account. Keep open registration and public application ports disabled.

Use persistent SQLite with synthetic data. Keep the remote Runner, live AI, live source access, and email disabled for this preview. The monthly spending limit is ¥50, with an estimate of ¥32 and alerts at 50% and 80%. The preview uses the Tailscale address and keeps automatic top-ups and scaling disabled.

## Prepare, start, and verify

1. The owner verifies current price, term, traffic allowance, renewal settings, MFA, and account recovery. Keep the login, payment details, verification codes, and backup private key under the owner's control.
2. Prepare the restricted `cloud-study` service account, application and data directories, and lockfile-based Node.js 24, Python 3.14.3, pnpm 11, and uv 0.11 environment.
3. Populate `deployment/private-preview.env.example` values in the restricted host configuration. Use `0600` for the environment and credential files, and `0700` for the credential directory. Store only the backup public key on the host.
4. Migrate the synthetic database to Alembic `0011`. Confirm the disabled features. Install the repository systemd units and journald settings. The Web unit uses `tools/run_private_preview_web.mjs`.
5. Run the read-only preflight and stop on failure. Start the API, Web service, and backup timer. Verify that ports `3000` and `8000` listen on loopback only.
6. Configure the exact account grant before enabling Tailscale Serve. Verify that the page and API deny absent and incorrect identities and accept the authorized identity. The API requires loopback from the proxy, and writes require the exact configured HTTPS origin.
7. Restore an encrypted backup to a new path and verify schema revision, row counts, foreign keys, and hashes. Configure and verify an off-host copy. Record actual costs, traffic, versions, and evidence.

## Inspect or stop

```text
python tools/deployment_preflight.py
python tools/manage_backup.py inspect --backup <encrypted-backup-path>
python tools/credential_file_name.py --reference <stored-credential-reference>
```

The filename tool maps stored credential references to SHA-256 filenames. The preflight does not write to SQLite, access the network, or create resources. Backup inspection reads envelope metadata. See the [restore procedure](backup-and-restore.en.md) to verify recoverability.

To revoke access, remove the identity grant or disable the device and stop `cloud-study-web` and `cloud-study-api`. Preserve the database and audit history. Revoke suspected leaked credentials at the provider and restore suspected damaged data only to a new path. Record the incident and verification without sensitive content.

At 50% of the monthly limit, notify the owner and review the forecast. At 80%, stop adding paid resources and disable optional external services while reviewing traffic. At ¥50 forecast or actual spend, stop Web and API and have the owner review the bill. Keep the preview stopped if identity recovery fails, proxy identity behavior or the tailnet address changes, or pricing cannot be verified.
