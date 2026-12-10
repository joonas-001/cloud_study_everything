# Internet deployment architecture

**English** · [简体中文](internet-deployment.md)

> Status: 6A has been officially delivered; 6B cloud resource creation, payment, real data migration and online are still not authorized
> Update date: 2026-08-09
> Delivery baseline: `main@b2b816f`
> First version access scope: only the project owner, not open for registration or public use

## 1. Goal

The goal of the sixth milestone is not to expose local development services directly to the Internet, but to establish a single-user remote access path that is authenticated, least privileged, portable, rollable, and cost-controlled.

Upon completion you should be able to demonstrate:

1. Those who are not logged in cannot access user data or business API;
2. Existing local diagnosis, learning, sources, evidence, market research and experimental history can be completely migrated and restored;
3. API keys do not go into databases, frontends, build artifacts, or logs;
4. External AI, source access, and code runners continue to respect existing switches, budgets, versions, and isolation boundaries;
5. When deployment fails, fees are abnormal, or security incidents occur, the service can be stopped and restored to the local version;
6. All deployment conclusions are supported by real verification, and "the page can be opened" is not equated with safe online deployment.

In the fifth milestone, the Runner, maintenance, work and human review evidence that the current user needs to obtain personally will continue to remain blocked. Internet deployment does not supplement, replace, or reduce these evidentiary requirements.

## 2. Confirmed facts

- The initial user is still only the project owner;
- The first version does not have paid functions and is not open to public registration;
- The native technology stack is Next.js, FastAPI, SQLite, SQLAlchemy 2 and Alembic;
- Node.js must stay at 24 LTS and Python must stay at 3.14.3;
- The front end continues to use pnpm, and the back end continues to use uv and lock files;
- Local keys are currently saved in Windows Credential Manager, SQLite only saves credential references;
- Authentication and access control must be added before Internet deployment;
- Data migration must preserve existing learning, provenance, evaluation and audit history;
- You are not allowed to create cloud resources, activate paid capabilities or publish public websites without confirmation;
- 4B Runner's Docker security boundaries and 5B's egress, origin, and expense boundaries are still in effect.

## 3. Deployment decision confirmed

The project owner accepted the full recommended decision package and authorized code 6A implementation on 2026-08-02. The following decisions are not default values:

| No. | Decision confirmed | 6A landing |
| --- | --- | --- |
| M6-D01 | The PC must still be accessible after it is shut down | Use an independent cloud single instance and do not rely on the local computer to be online |
| M6-D02 | The first version adopts a single instance topology and does not split the hosting service. | Next.js, FastAPI and SQLite are on the same host, and all business ports only listen to loopback |
| M6-D03 | Tencent Cloud lightweight application server in Singapore, data is stored in Singapore | Policy fixed `tencent_cloud/lighthouse/singapore`; resource creation still pending 6B |
| M6-D04 | Monthly hard cap is ¥50, estimated to be about ¥32, 50%/80% alarm | Automatic recharge and expansion are prohibited; it will stop when the price is unknown or the settlement page exceeds the upper limit. |
| M6-D05 | Tailscale identity proxy, Microsoft personal account precise single account whitelisting | Tailscale grant, Next.js page proxy and FastAPI API three-layer verification; the API only trusts the loopback proxy identity header and verifies the status modification Origin |
| M6-D06 | No custom domain names will be purchased during the verification period | Only use the tailnet private `https://*.ts.net` address |
| M6-D07 | First version using persistent single instance SQLite | Keep Alembic history; migrating managed relational databases left as a follow-up TODO |
| M6-D08 | Disabling remote runners for first pre-release | API returns stable disable reason, startup recovery does not touch Docker backend |
| M6-D09 | Daily encrypted backup, retained for 7 days plus 4 weeks, RPO 24h, RTO 4h | RSA-OAEP-SHA256 and AES-256-GCM, private key offline; recovery drill before pre-release |
| M6-D10 | Operation and maintenance logs are minimized and retained for 7 days, and no sensitive content is recorded. | Disable API access logs, independent journal namespace; product audit history will not be deleted |

The full machine-readable decision is at `deployment/policies/single-user-singapore-v1.json`, whose JSON Schema and CI checks prevent scopes, fees, runners, external calls, backups and log boundaries from drifting silently.

## 4. Recommendation stage

### 6A: Decision package and on-prem deployment preparation

No Internet resources are created at this stage and no deployment costs are incurred.

Deliverables achieved:

- Versioned deployment strategies, schemas, deterministic checks, and CI gatekeeping;
- Private Identity Broker Boundary, Next.js/FastAPI two-tier precise owner whitelisting, loopback origin, and CSRF Origin verification;
- Next.js origin API proxy, secure response headers, repository controlled launcher, and loopback-only systemd unit;
- Cloud read-only file credential adapter; local Windows Credential Manager implementation remains unchanged;
- Stable hard stopping of remote runners and external AI, sources, mail;
- SQLite consistent snapshots, encryption, retention, recovery and tamper rejection;
- Python 3.14.3, Node 24, pnpm 11, uv 0.11, Schema and outbound status read-only preflight;
- Expense strategies, threat models, emergency stops, backup recovery, and 6B operations manual.

Complete access control:

- M6-D01 to M6-D10 confirmed by project owner;
- Local `release-readiness` keep successful;
- No cloud resources, domain names, accounts or paid subscriptions are created.

Delivery evidence: Implementation PR #9 has been merged into `main@533d562`, corresponding to PR CI `31243991424` and mainline CI `31263264784`, both 22 successes; Windows Preflight Repair and Synthetic Backup Recovery Walkthrough PR #10 has been merged into `main@b2b816f`, corresponding to PR CI `31301974590` and mainline CI `31302076612` 22 successes. For details on synthetic recovery, see [`../operations/evidence/milestone-6a-backup-restore-2026-08-09.md`](../operations/evidence/milestone-6a-backup-restore-2026-08-09.en.md).

### 6B: Synthetic data private pre-release

This phase must be authorized for individual implementation and resource creation. The environment only allows access to the project owner, uses only synthetic data, and has external AI, real mail, real source access, and remote runners turned off by default.

Deliverables:

- Infrastructure and application version locks;
- TLS, authentication, session invalidation, CSRF/CORS, and security response headers;
- The API communicates with the database only over a restricted internal network;
- Cloud key adapter, the key does not return to the front end, does not enter the database or log;
- `/health` detached from protected readiness check;
- Minimize logging, auditing, cost alerts and emergency stops;
- Desktop and mobile login, logout, expiration, access denied and recovery E2E.

Complete access control:

- Non-logged-in and non-whitelisted identities cannot access business pages and APIs;
- Synthetic databases can be backed up, deleted and restored;
- Fees do not exceed the confirmed hard cap;
- Security check, contract check and full CI successful;
- Pre-release results are expressly accepted by the project owner.

### 6C: Real Data Migration Walkthrough and Runner Decision

At this stage, an encrypted copy of the local database is used for offline or isolation drills without directly replacing the only real database.

The project owner authorized 6C on 2026-08-15, and separately authorized the remote Runner to implement and cloud verification; it remains closed until the verification is passed. The Runner uses an independent Unix Socket Broker, and the FastAPI identity must not have Docker permissions; the candidate release is separated from the live app, and the Broker stops after the verification is completed.

The current scope has been completed: the real database encrypted copy migration and rollback drill has been passed; the remote Runner accurate candidate `f1d78f8` has passed the ten security and resource restriction matrices in the cloud. After verification, the Broker is `inactive + static`, the project container residue is zero, and the production strategy remains `remote_enabled=false`. See `docs/operations/milestone-6c-validation.md` for detailed evidence.

The project owner subsequently confirmed that the remote runner will be included in the 6D enablement scope. This scope determines not to authorize the execution of 6D, nor to change the current shutdown status; only after obtaining the final authorization of 6D and re-complete the precise submission, mirroring, socket permissions, security matrix, resource margin, cleanup and rollback pre-check, can the Broker be started in 6D and access the live API.

Migration must:

- Stop writing and generate backups with time, schema version and summary before migration;
- Use official Alembic history, do not use `create_all`;
- Check table, row count, critical foreign keys, immutable locks, event sequence and summary;
- Spot-check diagnostics, planning, learning, sourcing, market research and experimental history;
- Complete reverse recovery to prove that the local version can still be used;
- Record the migration start, end, operator, input summary, results and failure reasons;
- Do not bring original keys, credentials, or unnecessarily sensitive logs into the migration artifact.

Runner uses independent access control:

- Pre-release and migration walkthroughs disable remote code execution by default;
- FastAPI processes must not directly execute code or mount Docker Sockets;
- If you confirm that remote Runner is enabled, you must use independent execution boundaries and re-verify the exact image summary, disconnection, non-root, read-only root, resource limits, output limits, concurrency, timeout and failure cleanup matrix;
- Cloud infrastructure verification still cannot be evidence of the user's personal `verified` or `retained`.

Complete access control:

- All migration and rollback drills were successful;
- Data discrepancies are zero or each discrepancy has a clear, confirmed explanation;
- Whether the Runner enters the first launch scope has been decided by the project owner;
- Production traffic has not yet been switched to the Internet environment.

### 6D: Owner single user controlled rollout

This stage requires one final separate authorization. Do not automatically go online just because 6A to 6C are successful.

The project owner has expressly authorized the implementation of 6D on 2026-08-21. This authorization does not skip the following launch sequence and completion standards, nor does it authorize real AI, real sources, emails, expansion, public registration, or public release. The first round of pre-checking found that the remote mainline `b213a91` was inconsistent with the 7F commit `6acdaca` application baseline confirmed by the tracking file Git blob hash in the cloud; the accurate baseline must be confirmed before the official switch. The project owner has confirmed the use of a standalone 6D baseline and accepted the return of the unmerged 7F interface to mainline status. Exact commit `5b4af16` has completed the controlled activation of the real database, private app and remote Runner on 2026-08-21; the observation period began at that point. See the [6D validation record](../operations/milestone-6d-validation.en.md) for final acceptance and the later browser fix.

Online order:

1. Freeze local writes and create final encrypted backup;
2. Deploy precise commit and configuration summaries;
3. Perform formal migration and integrity verification;
4. Authenticate TLS, login, logout, session revocation, and all business APIs;
5. External AI and email will continue to be closed; Runner online pre-check will be re-executed according to the confirmed range;
6. After the Runner passes the pre-check, it starts the Broker, accesses the live API, and reviews the ten matrices and cleans before accepting the request;
7. Perform desktop/mobile critical path smoke testing;
8. Turn on cost, error and security event alerts;
9. Preserve local read-only fallback during the agreed observation period;
10. When any stop condition is triggered, the Runner is closed and rolled back, and it does not run silently and sickly.

Completion criteria:

- Only the project owner has access;
- Real data is completely migrated and backup and recovery are verified;
- Authentication, key, network and log boundaries pass security review;
- Key pages and APIs are successful on both desktop and mobile;
- Costs and resource usage are within the confirmed range;
- Mainline CI and production smoke verification successful after merging;
- Operations, backup, recovery, key rotation, and offline instructions are executable.

## 5. Minimum requirements for security and privacy

- All internet traffic uses TLS;
- Except for minimal health checks, pages and APIs reject unauthenticated requests by default;
- Authentication only allows explicit whitelisted identities of project owners;
- Session cookies use `Secure`, `HttpOnly` and, where applicable, `SameSite`;
- Status modification requests have CSRF protection, and CORS does not allow wildcard sources;
- There are rate limits and audits for logins, external calls, exports, and high-cost operations;
- The database, Runner, management port and debugging interface are not directly exposed to the public network;
- Cloud credentials use independent adapters and minimal permissions, and cannot reuse Windows credential references to impersonate real keys;
- Backup and migration products are encrypted, and downloads, retention and deletion are audited;
- Logs by default do not save code text, AI raw responses, keys, revenue amounts, or unnecessary personal input;
- Dependencies, base images, and deployment artifacts use locked versions and summaries;
- Security events can immediately suspend a login, external dispatch, runner, or entire service while preserving auditing.

## 6. Data and Portability

Platform selection cannot make data readable only through vendor-private interfaces. Provide at least:

- Database native backup;
- Versioned JSON export;
- Existing JSON/CSV privacy export of revenue records;
- Version-accurate lists of skill packs, source directories, strategies, and contracts;
- Deployment configuration summary, without keys;
- Backup summary and recovery reports that can be verified in the new environment.

If SQLite is migrated to another database, a formal Alembic path and a two-way migration walkthrough must be added, and historical migrations cannot be modified to fake compatibility.

## 7. Fee access control

Any platform research must record:

- Whether the free quota is valid for a long time and its limitations;
- Fixed monthly fee, metered items, network traffic, storage, backup and log fees;
- Whether to stop, downgrade or continue billing after overage;
- Price source, currency, tax, publication date and retrieval date;
- Stop behavior when the account is in arrears, price changes or cannot be evaluated.

Before the project owner confirms specific numbers:

- Do not create resources that require card binding or ongoing charges;
- Disable automatic recharge;
- Don’t rely on “usually free” as a budget;
- Free credits are not considered a guarantee of availability;
- There are no real deployment costs.

## 8. Verification Matrix

| Category | must be covered |
| --- | --- |
| Authentication | Not logged in, wrong identity, correct identity, exit, expired, revoked, restored |
| Authorize | Check pages, APIs, exports, settings, external calls and management operations one by one |
| network | TLS, CORS, CSRF, security header, internal port, public network exposure list |
| data | Full backup, recovery, migration, rollback, row count, foreign key, summary and audit sequence |
| Credentials | Keys do not appear in frontend, API, database, logs, build artifacts, and exports |
| Runner | Disabled state; if enabled, the entire security and resource restriction matrix will be re-executed |
| external call | Master switch, sequential confirmation, budget, failure stop, no silent switching |
| UI | Desktop, Mobile, Loading, Empty State, Error, Offline and Session Expiration |
| Operation and maintenance | Deployment, health, alerts, backup, recovery, rollback, key rotation and offline |
| Cost | Budget alerts, hard stops, price changes and unavailability of estimates |

## 9. Identify non-goals

Milestone Six First Edition does not include:

- Multi-user, team, organization, role management or public registration;
- Subscriptions, payments, paid courses or commercialization;
- Automatic installation of public API, third-party integration market or third-party skill pack;
- Automated delivery, contact, posting, contracting, transaction or revenue guarantee;
- Logo, trademark, public brand launch and mass marketing;
- Unauthorized lowering of Node, Python, Runner or skill pack versions to adapt to the platform;
- Expose Docker Socket to API or the Internet;
- Move the local Runner to the public network host without verification;
- Automatically delete local database or unique backup;
- Enable ongoing billing services without confirming budget.

## 10. 6A Threat Model and Residual Access Control

| Threat | 6A control | Still needs to be authenticated in 6B |
| --- | --- | --- |
| Public network bypass identity proxy | Web/API loopback monitoring, API rejects non-loopback requests | Actual measurement of cloud firewall and listening port |
| Forgery or unauthorized use of Tailscale identity | The page matches the exact single account of the API, and the API only trusts the loopback proxy | owner-only grant, Serve actual identity header, revocation and wrong identity |
| Cross-site status modification | Exactly private Origin, CORS does not use wildcard business origins | Browser Desktop/Mobile Deny Path |
| Cloud key leak | Fixed read-only directory, prohibiting symbolic links and wide permissions, and not returning to the original text | Host permissions, logs and artifact scanning |
| External calls or unexpected expansion of charges | Policy and routing hard stop, systemd only allows loopback network | Tencent Cloud alarms, actual bills and stop drills |
| Remote code execution expands attack surface | Remote Runner is disabled and does not call Docker to clean up the backend | Synthetic Pre-Release Confirmation No Docker Sockets/Containers |
| SQLite is corrupted or the host is missing | Consistency snapshot, certified encryption, digest/foreign key/row number recovery verification | Encrypted product cross-machine copy and real-machine recovery |
| Log leaks sensitive text | API access log closed, independent 7-day journal | Host journal contents and expiration cleanup |
| Microsoft/Tailscale account lost | Single Account Access Control and Emergency Stop Manual | MFA, recovery methods, device/identity revocation |

6A does not prove that Tencent Cloud is running successfully, nor does it prove that Tailscale, cost alarms or off-machine backup have been configured. The next phase remains blocked; synthetic data validation can only be used on a single Singapore instance if the project owner has otherwise authorized the creation of the 6B resource. Real database migration belongs to 6C, and owner single-user online belongs to 6D, both of which need to be authorized separately again.
