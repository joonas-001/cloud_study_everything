# Internet deployment architecture

**English** · [简体中文](internet-deployment.md)

This English overview covers the approved milestone 6 deployment model. The Chinese specification details phase approvals, the threat model, and the validation matrix. See the [project status](../project-status.en.md) for what has been verified.

## Deployment model

The private service remains accessible with the owner's computer offline. The approved candidate is one Tencent Cloud Lighthouse instance in Singapore with 2 vCPU, 2 GiB of memory, and 40 GiB of storage. Access uses Tailscale private HTTPS and an exact allowlist for one Microsoft personal account. The model uses persistent SQLite and retains the existing local workflow.

The expected monthly cost is about ¥32, with a hard operating limit of ¥50 and alerts at 50% and 80%. Price uncertainty, a changed price, or an unapproved charge stops the operation pending owner review. Automatic top-ups and scaling are disabled.

## Milestone boundaries

| Stage | Scope |
| --- | --- |
| 6A | Local deployment policy, identity and network boundaries, read-only credential adapter, preflight, encrypted backup and restore, and operational templates |
| 6B | Private preview on the approved instance using synthetic data, with remote Runner, live AI, live source access, and email disabled |
| 6C | Encrypted real-database copy and rollback rehearsal, plus separate validation of a remote Runner candidate |
| 6D | Controlled single-owner deployment and activation after exact revision, identity, budget, backup, rollback, and Runner checks |

The 6D deployment keeps the remote Runner behind a separate broker. The private deployment retains its own access policy and approval boundaries. See the [6C rehearsal record](../operations/milestone-6c-validation.en.md) and [6D validation record](../operations/milestone-6d-validation.en.md) for the deployment evidence.

## Data and recovery

Use a consistent SQLite snapshot and authenticated encryption with an offline private key. The backup target is daily, with seven daily and four weekly copies. The recovery point objective is 24 hours and the recovery time objective is four hours. Verify restoration from an off-host copy before accepting disaster recovery and repeat the exercise quarterly. Retain minimal operational logs for seven days and preserve product audit history.

See the [private preview runbook](../operations/private-preview.en.md) and [backup and restore guide](../operations/backup-and-restore.en.md).
