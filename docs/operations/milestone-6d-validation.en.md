# Milestone 6D controlled rollout validation

**English** · [简体中文](milestone-6d-validation.md)

This English summary covers the August 21–23, 2026 acceptance of the private single-owner deployment in Singapore. The Chinese record contains exact artifact hashes, timestamps, resource measurements, and rollback evidence. These are historical acceptance results. See [project status](../project-status.en.md) for the current project record.

See the [controlled rollout runbook](milestone-6d.en.md) for the release sequence.

## Database, identity, and Runner

The initial release used `5b4af163cffd0daccb99b6532cba648f7bae74a3`. The encrypted backup under policy `single-user-singapore@1.1.0` was restored using the offline private key. Cloud and local records matched at Alembic `0010`, with 47 tables, 54 rows, and matching integrity, foreign keys, event order, and content-lock evidence. The original local database, old app, synthetic database, prior configuration, and encrypted backups were retained for rollback.

The API and Web listened on loopback, with private HTTPS provided by Tailscale. An unauthenticated Web request returned 401, a wrong identity returned 403, and the exact owner identity returned 200 on both Web and API.

The deployment enabled the remote Runner through the separate Unix-socket broker. FastAPI remained outside the Docker group. The activation and independent recheck each passed the ten Runner tests using the pinned GCC 15.2.0 and Python 3.14.3 images, and no project containers remained. External AI, live source access, and email remained disabled. The results establish the infrastructure boundary and confer no individual learner evidence.

## Browser API correction

The deployed client had used a loopback API base when the build-time value was unset. Release `c781fe19abdba990388e5d047cfadfc3402be2e9` changed the production fallback to same-origin `/api`. The production build check confirms that same-origin API base and rejects localhost API references in browser JavaScript.

After the controlled rollout, all seven checked owner routes returned 200. All nine served JavaScript files were free of local API addresses. Services, the daily backup, and the ten Runner checks were verified again. The previous release remained available for rollback.

Headless Chromium and Edge returned `ERR_CONNECTION_CLOSED` through Tailscale. On August 23, the owner verified in a real phone browser that the API connection error was gone. The headless result remains a limitation of the automated check.

## Final acceptance and costs

The owner verified a ¥360 prepaid 12-month instance order from August 9, 2026 to August 9, 2027. The monthly equivalent was ¥30, above the ¥25 notification level and below the ¥40 escalation level and ¥50 limit. The owner waived the remaining observation time after confirming the browser and billing results.

The browser fix passed local validation and its 22-job PR CI run. PR #19 later merged to main at `d4f079c`. [Browser fix CI](https://github.com/joonas-001/cloud_study_everything/actions/runs/32623662266) · [PR #19](https://github.com/joonas-001/cloud_study_everything/pull/19)
