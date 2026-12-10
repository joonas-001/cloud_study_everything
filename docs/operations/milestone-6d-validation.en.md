# Milestone 6D controlled rollout validation

**English** · [简体中文](milestone-6d-validation.md)

> Validation date: August 21, 2026 (Asia/Shanghai). The authorized rollout migrated the real database and activated the remote Runner on the existing private single-owner Singapore instance. Live AI, live sources, email, scaling, public registration, and public release remained outside the authorization. Individual `verified` and `retained` evidence requires assessed learner work.

## Accurate versions and release gates

- Exact commit: `5b4af163cffd0daccb99b6532cba648f7bae74a3`;
- Git archive SHA-256: `b7ad179b67267eceac5742dd386e96be53962d854ccd3e4426e2a8c6ebcbab1c`;
- Draft PR #19 Latest GitHub Actions run `32445151440` with 22 successes;
- Local full `release-readiness`: 115 backend passed, 1 skipped as expected, 42 frontend, production build, desktop/mobile 8 E2E, contract parity and secret scan successful;
- The project owner confirms the adoption of a standalone 6D baseline, so the cloud interface returns from the unmerged 7F state to the current mainline baseline.

## Real database and backup

- The local writer has stopped; the final encryption artifact is `cloud-study-20260821T040127Z.csbak` and the artifact SHA-256 is `3c3f58e2fdcd8e36a7abbd010be445ff1ead054153e02803d584d8bedf9a46d8`;
- The encrypted artifact used policy `single-user-singapore@1.1.0` and was restored and verified with the offline private key. The temporary local plaintext restore and transfer copy was removed. The private key remained offline.
- Migration snapshot SHA-256 is `624d062c73c6003bff9e6d67b43d5d71d51109a8e0cbc52af5adf75c643d34e8`;
- Both local and cloud textless semantic summaries are `99476171a436a8f19c27fb18777837ead412240ebc1517db495223b2cb4e2d90`;
- Both ends are Alembic `0010`, 47 tables, 54 rows, and the integrity, foreign keys, event order, and content lock summary are consistent;
- The old synthetic database remains in `/var/lib/cloud-study/cloud-study.synthetic-pre-6d-20260821T042304Z.db`, and the encrypted backup SHA-256 before switching is `c5edc9b2ddcdebd115511705ee9ee410069c69d2db707840c355bd6e982262cd`;
- The first cloud policy `1.1.0` encrypted backup is `cloud-study-20260821T042854Z.csbak`, and the product SHA-256 is `d32cf98194f6916a322d47cf0bd84241c69435703a6a9f323ab82abecd3b28b9`;
- The 7-day retention policy is designed to retire the oldest backup of 2026-08-14; currently it retains seven daily backups from 2026-08-15 to 08-21 and an additional pre-switch encrypted rollback backup.

## Apps, Identity and Networks

- Both live app and Runner release are locked for precise submission; the old 7F app is retained at `/opt/cloud-study/releases/app-pre-6acdaca-20260821T042304Z`;
- API, Web, backup timer and Runner are all `active + enabled`, the observation starting point is 2026-08-21 12:26 (Asia/Shanghai), and the automatic restart count is 0;
- API/Web only listens to `127.0.0.1:8000`/`127.0.0.1:3000`; private HTTPS is only provided by Tailscale on port 443 of the Tailnet address;
- The Unidentified Web is 401, the Bad Identity Web/API is 403, and the Exact Owner Web/API is 200; the owner device accesses Home, Learning, Evidence, and Setup via Tailnet HTTPS for all four routes: 200;
- When the Web was stopped twice in a planned manner, the Node packaging process exited with SIGTERM 143, and systemd recorded a transient `exit-code`; each time it was restarted by a controlled process, and there was no automatic restart or warning-level operating exception after that;
- Headless Chromium and Edge both get `ERR_CONNECTION_CLOSED` when accessing Tailscale Serve from the same device, so remote automatic browser smoke pass-through cannot be claimed. Warehouse desktop/mobile E2E, Tailnet HTTPS routing and identity links have passed; on 2026-08-23 the project owner used a real mobile browser to recheck, and the API connection error before repair has disappeared. Headless restrictions remain as automated environment restrictions and no longer block real interactive browser acceptance.

## Runners and resources

- Policy is `single-user-singapore@1.1.0`, only `remote_enabled` is changed to `true`; external AI, source of truth and mail continue to be `false`;
- The Broker Socket is `660:cloud-study-runner:cloud-study`; the FastAPI identity is not in the Docker group, and the independent Broker identity is in the Docker group;
- Docker Engine `29.1.3`, GCC 15.2.0 and Python 3.14.3 image digests match exactly;
- Both the activation script and the independent retest after activation passed C++, Python, disconnected network, read-only root, no host repository, no Docker Socket, process, timeout, merged output and memory ten-item matrix; the transmission is `unix_broker`;
- Each container uses non-root `65534:65534`, `network=none`, read-only root, remove all capabilities, prohibit privilege escalation, default seccomp, `pull=never`, and the project container residue after the matrix is 0;
- At the time of acceptance, the remaining root disk has about 25 GB, the available memory is about 1.2 GiB, and the available Swap is about 1.9 GiB; there is no expansion or new paid resources.

## Observation period and acceptance conclusion

- The local real database, old cloud app, old synthetic database, pre-switch environment files and encrypted backups are all retained as rollback points;
- 2026-08-23 The project owner explicitly decided not to set additional observation time and cancel the remaining time observation requirements; this decision does not delete existing running evidence, nor relax health, data, identity, Runner, security, resource or cost stop conditions;
- Tencent Cloud cost analysis, order and resource validity evidence provided by the project owner confirms: There is only one annual upfront payment of ¥360 for lightweight application server in August 2026, which is valid from 2026-08-09 16:08:56 to 2027-08-09 16:08:56. The average monthly conversion is ¥30, which is above the 50% reminder line of ¥25 but below the 80% reminder line of ¥40 and the ¥50 monthly hard cap; the ¥360 on the cash bill is an authorized 12-month prepayment and is not an ongoing charge of ¥360 per month;
- The project owner confirmed that the API connection error was gone after accessing the private site using a real mobile browser. Both manual reviews of the mobile browser and billing are completed, and the remaining observation time is explicitly canceled by the project owner, so 6D activation and final acceptance are completed; this conclusion does not authorize the merge of PR #19, nor does it authorize real AI, real sources, emails, expansion, public registration, or public release.

## 2026-08-23 Browser observation defects and repair candidates

- The project owner's real browser screenshot shows "Unable to connect to local API" and clearly points to `127.0.0.1:8000`; this is not a valid cloud browser API address, and on mobile devices it will point to the phone itself;
- The same Tailnet owner's device has read-only access to the private homepage and `/api/settings/privacy` both return HTTP 200, excluding API, Next.js origin proxy and Tailnet basic links as a whole being unavailable;
- The deployed browser script read-only check confirms that its API base address is actually `NEXT_PUBLIC_API_BASE_URL` which is not set and falls back to `http://127.0.0.1:8000`, so the previous verification of page routing 200 is not enough to prove that the client data request is successful;
- The repair candidate fixes the default API base address of the production environment to the same origin `/api`, retains the explicit loopback entry for local development, and changes the error text to a common API connection prompt that does not mislead users;
- `check:web` now scans final browser JavaScript directly after a production build: any `127.0.0.1:8000`/`localhost:8000` blocks publication and requires the same origin `/api` base address to actually exist;
- Full local `release-readiness` under Node 24.19.0 passed: 115 backend tests passed, 1 skipped as expected, 43 frontend tests, production build, desktop/mobile 8 E2E, contract parity and secret scan successful; the number of loopback API address matches in the final browser product is 0;
- Fix the Git archive SHA-256 of commit `c781fe19abdba990388e5d047cfadfc3402be2e9` to `5d0c72d7bc917460600315a85a6a13c5391f8a043c26e862ee1e32942b6464d3`; PR CI `32623662266` has a total of 22 successes;
- 2026-08-23 15:14 (Asia/Shanghai) The controlled switch was successful, and the old release `5b4af16` was retained as a rollback point. Several times during candidate build preparation, pnpm/Corepack stopped before switching due to inheriting SSH directory permissions; the production build succeeded after switching to locking the Next.js 16.2.11 CLI in `node_modules`. The first switch triggered an automatic rollback because the expected 401 of the business page was simultaneously applied to the public `/health` 200. After reviewing the old release and restoring the three services, the switch was successful again according to the precise status code;
- After deployment, the API, Web, Runner, and backup timers are all `active + enabled`, and the automatic restart count is 0; the loopback `/health` is 200, the non-identity business Web is 401, and the owner Tailnet HTTPS's homepage, learning, evidence, settings, privacy settings API, deployment status API, and Runner availability API, a total of seven routes are all 200;
- The loopback API address in the actual issued JavaScript of 9 browsers does not exist, and the same origin `/api` and the corrected general connection error copy exist; Headless Chromium still gets `ERR_CONNECTION_CLOSED` during page navigation, which cannot replace the confirmation of the real mobile browser;
- After deployment, execute the Runner ten-item matrix again. `ok=true`, `transport=unix_broker`, C++/Python, disconnected network, read-only root, no host repository, no Docker Socket, process, timeout, merged output and memory limit results are all in line with expectations; FastAPI still does not have Docker Socket permissions, and the project container remaining is 0 after verification;
- The daily backup on 2026-08-23 00:09 was successfully executed; at the time of re-verification, the remaining root disk was about 24 GB, the available memory was about 1.2 GiB, and the available Swap was about 1.9 GiB. The only warning after deployment is the existing systemd record of the exit of the Node packaging process when the Web is scheduled to be stopped. The current API, Web and Runner are all running and the restart count is 0;
- The cloud browser API address defect has been fixed according to automated evidence, and the real mobile browser re-verification confirmed that the error has disappeared; Tencent Cloud bill confirms that there is only an authorized ¥360/12-month lightweight application server prepayment, with an average monthly conversion of ¥30. The project owner explicitly canceled the remaining time observation on 2026-08-23, and 6D activation and final acceptance were completed; PR #19 merger still requires separate authorization.
