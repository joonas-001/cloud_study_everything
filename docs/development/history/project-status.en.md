# Yunyixue project status

**English** · [简体中文](project-status.md)

> Archive at main@3ed8465. Historical snapshot only. [Current status](../../project-status.en.md)

Status recorded September 1, 2026 (Asia/Shanghai). This page records the evidence, boundaries, and next decisions. Follow the authoritative [project instructions](../../../AGENTS.en.md) for owner directives.

## Current availability

`algorithm@0.2.2` is the default skill pack. Version `0.3.0` has passed technical acceptance and remains closed pending an intake decision. The private, single-owner deployment passed 6D acceptance and has the remote Runner connected. [Documentation index](../../README.en.md)

## Milestone status

- **6A and 6B.** The local deployment foundation was delivered. The single Singapore instance passed acceptance for the synthetic-data private preview.
- **6C.** Migration and rollback passed on an encrypted copy of the real database. The original stayed in place, and 6C did not transfer it to the cloud. Exact Runner candidate `f1d78f8` passed all ten cloud security and resource checks. PR #16 merged at `65529de`. PR CI and main CI each recorded 22 successful jobs. [6C validation](../../operations/milestone-6c-validation.en.md)
- **6D.** Controlled activation and acceptance were completed within the approved scope. Policy `1.1.0` enables the remote Runner through its separate broker. The real database migration matched 47 tables and 54 rows. The final local backup was restored and confirmed. The old app, synthetic database, environment file, and local database remain rollback points. Ten Runner checks passed with zero project containers left. PR #19 merged at `d4f079c`. The owner confirmed on a real phone that the same-origin API fix `c781fe1` resolved the connection error, reviewed the bill, and waived the remaining observation time. Headless Chromium and Edge still returned `ERR_CONNECTION_CLOSED`. [6D validation](../../operations/milestone-6d-validation.en.md)
- **7A to 7F.** The implementation and automated acceptance were completed. The owner confirmed 7F. PR #18 merged at `90e16e2`. Main push CI run `32806434805` passed all 22 jobs. [7F acceptance](../../design/milestone-7f-experience-acceptance.en.md)
- **8A to 8G.** Decisions M8-D01 through M8-D15 and the authorized 8A–8F work were completed. 8G passed technical acceptance. The intake decision and substantive remote source review remain pending. `0.2.2` remains open and `0.3.0` remains closed. Real database writes for the candidate, tailnet candidate deployment, remote GitHub configuration, and cloud changes were outside the 8G acceptance. [8G validation](../../architecture/milestone-8g-validation.en.md)

Live AI, live source access, email, public release, scaling, and new paid resources remain outside the recorded authorization.

### Milestone 8 phase details

| Phase | Result |
| --- | --- |
| 8A | Defined the versioned capability map, curriculum scope, source requirements, and acceptance boundaries. [Specification](../../architecture/milestone-8a-learning-core-spec.en.md) |
| 8B | Built generic contracts and the closed-intake `0.3.0` draft with 12 domains, 46 capabilities, 34 units, 4,740 minutes, 166 activities, 64 questions, and 22 Runner tasks. [Record](../../architecture/milestone-8b-validation.en.md) |
| 8C | Implemented deterministic question selection, three placement states, stopping rules, auditable explanations, recomputation after corrections, recovery, replay, fallback, and rejection of future or corrupted states. [Record](../../architecture/milestone-8c-validation.en.md) |
| 8D | Added the 120-minute daily budget, append-only deferrals, pause and resume, scoped C++ and Python Runner evidence, human review, fixed reviews, 12 domain checkpoints, four branch gates, and Alembic `0011`. [Record](../../architecture/milestone-8d-validation.en.md) |
| 8E | Added local capability profiles by exact ID, six dimensions, freshness, and verification method, with JSON, CSV, print, analytics, and isolated shadow review evaluation. [Record](../../architecture/milestone-8e-validation.en.md) |
| 8F | Added three Issue Forms, bilingual reporting guidance, a private security entry, managed labels and lifecycle, and a read-only diagnostic with optional fields and manual copy and submission. [Record](../../architecture/milestone-8f-validation.en.md) |

## 6C evidence

| Scope | Result | Evidence or limit |
| --- | --- | --- |
| Real database rehearsal | Passed | 47 tables and 54 rows. Schema, per-table semantic digests, foreign keys, event order, content locks, and reverse restoration matched. |
| Local recovery | Passed | Original API and Web services returned to health after the write freeze. |
| Temporary plaintext | Removed | The secure local directory retains the encrypted artifact and a report without record bodies. |
| Runner code gate | Passed | 114 backend tests, one expected skip, 42 frontend tests, a production build, eight E2E tests, contract parity, and secret scanning. |
| Local Runner retest | Unrun | Docker Desktop was stopped. The probe ended before container creation. Historical 4B evidence remained valid for its scope. |
| Live cloud Runner | Passed | Docker 29.1.3 with pinned GCC 15.2.0 and Python 3.14.3 images. All ten Unix-socket checks matched expectations. |
| Cloud permissions and cleanup | Passed | FastAPI was outside the Docker group and could not read its socket. Zero project containers remained. The broker ended as `inactive + static`. |
| Cloud resource and live-service checks | Passed | Root disk use was 31%, images occupied 3.785 GB, available memory was 1.3 GiB, and available swap was 1.8 GiB. API, Web, backup timer, and tailnet HTTPS were healthy. |

## 7F evidence

- Windows local checks covered Chromium desktop, mobile, tablet, and WebKit. Eleven product pages passed 200% text scaling, overflow, accessible names, keyboard entry, empty, loading, and error states, forced colors, and repeated navigation.
- The replayed local release suite passed with 114 backend tests and one expected skip, 42 frontend tests, a production build, 22 E2E passes, contract parity, and secret scanning.
- Representative screenshots prompted targeted fixes to tablet task actions, long WebKit controls and two-column readiness on a clean database, and sidebar scaling. The phase added no dependencies and kept milestone 6 implementation and deployment intact.
- Windows Firefox failed to start with `RenderCompositorSWGL failed mapping default framebuffer`. Sandbox settings stayed in force. PR #18 CI run `32349073889` passed all 22 jobs. Linux E2E recorded 25 passes and eight configured skips, including three Firefox passes and two Firefox skips.
- Owner acceptance left two non-blocking manual tasks: actual Windows high contrast and two-hour reading fatigue. The recorded checks provide no WCAG certification. [7F acceptance record](../../design/milestone-7f-experience-acceptance.en.md)

## 8G evidence

- The second review covered 9 of 34 units, 20 of 64 diagnostic questions, and 4 of 10 local source metadata mappings. It covered all 22 Runner tasks, six rubrics, 60 assessment criteria, and four branch gates and corrected two content issues.
- The `0011 → 0010 → 0011` round trip preserved `0.3.0` diagnostic, plan, and learning history. All 26 targeted migration, history, and issue privacy tests passed.
- Docker Engine 29.6.2 passed ten Runner checks and all 22 tasks with 66 tests. The observed images matched pinned GCC 15.2.0 and Python 3.14.3, and zero project-labelled containers remained after validation.
- The final release suite passed 147 backend tests with one expected skip, 44 frontend tests, a production build with 13 static pages, 26 E2E passes with six configured skips, governance, contract parity, and secret scanning. WebKit waited for actual API and same-origin proxy readiness and for home-page data. The test used no error allowlist.
- The source metadata check was local. Substantive remote source review still requires authorization. The recorded recommendation keeps `0.3.0` closed pending the owner's final decision. [8G validation record](../../architecture/milestone-8g-validation.en.md)

## Pending decisions and operations

1. Keep `0.3.0` closed while substantive remote source review awaits authorization. The owner decides whether to keep it closed or explicitly accept that gap for a later candidate.
2. Track live AI, a personal knowledge workspace, file import, rich-text editing, general plugins, specialist branch curricula, and other product expansion as later work.
3. The owner can complete the Windows high-contrast and two-hour reading checks as needed. Continue routine review of 6D rollback points, daily backups, the Runner matrix, and cost limits.
