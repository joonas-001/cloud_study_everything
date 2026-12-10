# Milestone 6C validation

**English** · [简体中文](milestone-6c-validation.md)

> Verification date: 2026-08-15 (Asia/Shanghai). This record only proves authorized real database walkthroughs and cloud
> Runner infrastructure scope, does not authorize 6D, does not mean that the remote Runner has been enabled in production, nor can it act as an individual user
> `verified` or `retained` Evidence of competency.

## Authorization and boundaries

The project owner authorizes real database encrypted replica migration and rollback walkthroughs, as well as remote Runner implementation and cloud validation. Keep it closed until the verification is passed; stop the Broker after the verification is completed. The scope does not include capacity expansion, public launch, real data migration to the cloud, automatic fee increase, or 6D.

The Runner uses a standalone Unix Socket Broker. `cloud-study` runs FastAPI and does not belong to the Docker group; `cloud-study-runner` is the only Broker identity that joins the Docker group. Candidates are in a standalone release directory without replacing or restarting live API/Web.

## Real database migration and rollback

- Encrypted product: `cloud-study-20260815T6C0000Z.csbak`;
- Product SHA-256: `822fbebcdf44229e5bf0841962b68b3bb8bc892587b98cddb5bf87dc3d6b6748`;
- No text report: `milestone-6c-migration-20260815.json`;
- Alembic version: `0010`;
- Data range: 47 tables, 54 rows in total;
- Verification results: Schema, table-by-table semantic summary, foreign keys, event sequence, content lock and reverse recovery are consistent;
- The only real database has not been replaced or moved to the cloud; the temporary plaintext copy has not been retained, and the original API/Web has been restored to health;
- The offline private key is not in the warehouse, reports, or cloud candidates.

## Precise Cloud Candidate

- Git commit: `f1d78f858626d82bed8ecced3c464c92cdbff9c7`;
- `git archive` SHA-256：`8c522187a7e8bf6eef244c4f147372b4c4e2a62c8553f39961f2f88ff6dce11c`；
- release：`/opt/cloud-study/runner/releases/f1d78f8`；
- Operating system: Ubuntu 24.04;
- Python: 3.14.3 in managed paths;
- uv：0.11.32；
- Docker Engine：29.1.3；
- C++ image: `gcc@sha256:c101370f78e4a30be178c11dd18aeee64c65d617908a98157db2392ca73ab04f`;
- Python image: `python@sha256:843ef86c4efef6d065c1767855730cc974e4998e66d65d6739449f0bc0ae4d93`.

The first candidate deployment exposed an issue where the virtual environment interpreter was mistakenly linked to `/root`, systemd refused to start with `203/EXEC`, did not enter the live API, and did not accept the verification results accordingly. The installation script then adds service identity executable, Python 3.14.3, Broker dependency import, service active and Unix Socket readiness hard verification; the final candidate switches to the managed interpreter in `/opt/cloud-study/python` and re-performs all verifications.

## ten-term real matrix

The final verification was completed before 2026-08-15 20:07:12+08:00. The transmission was `unix_broker`, the top result was `ok=true`, and it was confirmed that the API identity cannot access Docker Socket.

| probe | Observations | Acceptance |
| --- | --- | --- |
| C++ execution | `passed` | Pass |
| Python execution | `passed` | Pass |
| Disconnected | `passed` | Pass |
| Read-only root file system | `passed` | Pass |
| No host repository mounting | `passed` | Pass |
| No Docker Socket | `passed` | Pass |
| process limit | `passed` | Pass |
| 3 second wall clock timeout | `timeout / wall_timeout` | Pass |
| 64 KiB combined output limit | `output_limit / output_limit_exceeded` | Pass |
| 256 MB memory limit | `failed / runtime_failed` | Pass |

Each report reports: network as `none`, root file system read-only, user as `65534:65534`, all capabilities removed, privilege escalation prohibited, Docker default seccomp used, Docker Socket or host path not mounted, and `pull=never` used. Non-`passed` states for timeouts, outputs, and memory probes are the expected result of managed limits being triggered correctly.

## Resources, regression and final closure states

- Post-matrix project tags Containers are 0, Docker Containers, Volumes and Build Cache are all 0;
- The two locked images total 3.785 GB; the Docker data root uses approximately 0.9 GB and has approximately 25.92 GB available;
- The 40 GB root disk is 31% used, with about 26 GB available;
- Approximately 1.3 GiB available in 1.9 GiB memory and approximately 1.8 GiB available in 1.9 GiB Swap;
- Live API health check returns `200`, Tailnet HTTPS returns `200`;
- live API/Web continues to only listen to `127.0.0.1:8000` and `127.0.0.1:3000`, Tailscale listens to private `443`;
- Daily encryption backup timer remains `active + enabled`;
- Production strategy remains `remote_enabled=false`;
- The final Broker is `inactive + static`, the Unix Socket has been removed, and the remaining project tag container is 0;
- Docker and the locked image remain installed, but the Broker is not connected to the live API.

## Subsequent decisions and access restrictions that have not yet been lifted

- The project owner has confirmed that remote runners will be included in 6D enablement; this decision does not change the current shutdown status;
- The controlled rollout launch of a single user by the 6D owner still requires the last separate authorization;
- When 6D is authorized and implemented, the Runner must still pass the go-live pre-check, security matrix, resources and rollback review;
- This infrastructure verification does not generate learning evidence and does not eliminate the personal evidence gap of current users in 5C;
- Real AI, real sources, email, scaling, open registration, and open brand releases are still not authorized.

## Final local access control

The final working tree containing the deployment guard and this verification record has passed full `pnpm release-readiness`:

- Ruff format and rule check, mypy strict check passed;
- Backend 114 tests passed, 1 was skipped as expected;
- 42 front-end tests passed;
- Next.js production build succeeds and generates 13 static pages;
- A total of 8 E2E passes for desktop/mobile;
- There is no contract drift and no discovery in the secret scan.

## GitHub delivery

- Implementation and decision record merged into `main@65529de` via PR #16;
- PR CI run `31886478208` with 22 successes;
- Post-merge mainline CI run `31886598716` with 22 successes.
