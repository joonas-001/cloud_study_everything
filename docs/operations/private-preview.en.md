# Single-user private preview runbook

**English** · [简体中文](private-preview.md)

Milestone 6A prepared this runbook. The cloud steps apply to the separately authorized 6B preview with synthetic data. Creating cloud resources, spending money, migrating real data, and going live require their respective approvals.

## Fixed environment

Use one Tencent Cloud Lighthouse instance in Singapore with 2 vCPU, 2 GiB of memory, and 40 GiB of storage. Next.js and FastAPI listen on `127.0.0.1`. Tailscale Serve provides private HTTPS. Allow exactly one Microsoft personal account by its complete sign-in name, and trust identity headers only from the loopback proxy. Keep open registration and public application ports disabled.

Use persistent SQLite with synthetic data. Keep remote Runner, live AI, live source access, and email disabled for this preview. Expect about ¥32 per month, with a ¥50 limit. Disable automatic top-ups and scaling. Use the Tailscale address for the private preview. A custom domain and public brand entry are outside the 6B scope.

## Owner responsibilities

1. Confirm the full Microsoft personal account email to allowlist. Enable MFA and verify an available recovery method.
2. Sign in to Tencent Cloud and Tailscale personally. Complete verification codes, payment confirmations, and recovery operations yourself.
3. Recheck the actual price, term, traffic allowance, and renewal terms at checkout.
4. Confirm the total is within ¥50 per month. Disable automatic renewal or top-up and set the 50% and 80% budget alerts.
5. Generate the backup key offline and keep at least two independent offline copies of the private key. Upload only the public key to the runtime host.
6. Store the allowlist email and actual tailnet address solely in restricted configuration. Keep them out of Git and keep account, payment, and private-key materials under the owner's control.
7. Complete the initial synthetic database restore exercise and confirm its report before considering 6C.

## Deployment sequence

1. Recheck the official prices and limits for Tencent Cloud, Tailscale, and the off-host storage provider.
2. Create the single Singapore instance after the owner confirms the checkout price.
3. Create the `cloud-study` service account without an interactive shell. Prepare `/opt/cloud-study/app`, `/var/lib/cloud-study`, `/var/backups/cloud-study`, and `/etc/cloud-study/secrets`.
4. Use the pinned Node.js 24, Python 3.14.3, pnpm 11, and uv 0.11 versions. Install dependencies using the repository lockfiles.
5. Copy `deployment/private-preview.env.example` to the restricted host path and fill in the runtime values. Restrict access to the owner.
6. Generate a synthetic database and migrate it to Alembic `0011`. Confirm the external AI and email settings are off.
7. Install the units in `deployment/systemd` and the separate journald configuration. Start the Web unit through `tools/run_private_preview_web.mjs`.
8. Run `tools/deployment_preflight.py`. Stop if any check fails.
9. Start the API, Web, and backup timer. Verify that ports `3000` and `8000` listen only on loopback.
10. Set a Tailscale grant allowing exactly the designated Microsoft account to reach this node and Serve port. Complete the access policy before continuing.
11. Configure Tailscale Serve to forward private HTTPS to `127.0.0.1:3000`.
12. Test the Web page, API, and Tailscale grant with no identity, the wrong identity, and the authorized identity.
13. Create an encrypted backup and restore it to a new database path. Verify the digest, foreign keys, per-table row counts, and Alembic revision.
14. Configure an off-host encrypted copy. Complete the off-host restore exercise before accepting disaster recovery.
15. Record actual spending, traffic, versions, and verification evidence. Keep the preview on synthetic data.

## Configuration and file permissions

Store private runtime values in `/etc/cloud-study/private-preview.env` with mode `0600`. Use `0700` for the credentials directory and `0600` for individual credential files. The app reads the credential directory. Manage credential writes, replacements, and removals on the host. Existing SQLite credential references stay in place. Use the SHA-256 of each reference as the host filename so separators in references cannot define file paths.

```text
python tools/credential_file_name.py --reference <stored-credential-reference>
python tools/deployment_preflight.py
python tools/manage_backup.py inspect --backup <encrypted-backup-path>
```

Keep the private key offline and the backup public key on the host. Keep API keys out of SQLite, the backup directory, and logs. Preflight is read-only and runs without migration, network access, or resource creation. Backup inspection reads envelope metadata. Restore to a new path. [Backup and restore](backup-and-restore.en.md)

## Identity, revocation, and emergency stop

Tailscale Serve is the only trusted identity proxy. Both Next.js and FastAPI require an exact match with the single allowlisted identity. FastAPI also requires a loopback request. State-changing requests require the exact configured `https://*.ts.net` origin. Verify that the Web page, API, and grant reject the wrong identity. Direct API access, spoofed identity headers, another tailnet identity, and cross-site submissions are rejected at their respective boundaries.

1. Disable the device or remove the allowed identity in Tailscale.
2. Stop `cloud-study-web` and `cloud-study-api`. Preserve SQLite data and audit history.
3. For suspected leaked credentials, revoke them at the provider before replacing the restricted host files.
4. For suspected database damage, restore a verified encrypted backup to a new path and preserve the original file.
5. Record the time, cause, action, and verification result without sensitive details.

Keep the preview stopped if the Microsoft or Tailscale account cannot be recovered, the proxy identity behavior or tailnet address changes, or pricing cannot be verified.

## Spending thresholds

- At 50%, notify the owner and review the current month’s forecast.
- At 80%, stop adding paid resources, disable optional external capabilities, and investigate unexpected traffic.
- If forecast or actual spending reaches ¥50, stop Web and API to limit new traffic and have the owner review the bill.
- Stop on a price change, unverifiable price, insufficient balance, or unapproved charge. Keep automatic top-ups disabled and obtain approval before changing provider.

Confirm the alerts and the stop procedure during 6B. The ¥50 limit governs purchase and operation decisions. Provider alerts alone cannot enforce it.
