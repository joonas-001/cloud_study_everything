# Milestone 8G technical validation

**English** · [简体中文](milestone-8g-validation.md)

This English summary covers the September 1, 2026 acceptance record. The Chinese edition preserves the exact manifest digest, runtime measurements, and detailed test evidence.

## Content review

The second review covered 9 of 34 learning units, 20 of 64 diagnostic items, and 4 of 10 local source metadata mappings. It reviewed all 22 Runner tasks, six rubrics, 60 assessment criteria, and four branch gates. The review clarified the minimum spanning tree objective and made the recurrence assumptions explicit, including `T(1)=Theta(1)` and a power-of-two input size.

Corrections were synchronized across source JSON, generated YAML, the manifest, and registry digests for the unreferenced `0.3.0` draft. Historical versions `0.1.0` through `0.2.2` retain their original content. [Versioned review record](../../governance/milestone-8g-content-review-v1.json)

## Migration, privacy, and execution

The Alembic `0011 → 0010 → 0011` exercise preserved diagnostic, planning, and learning history. On downgrade, `paused` runs became terminal `ended` records with reason `milestone_8d_migration_downgrade`. The upgrade restored the schema while preserving events, version references, and locks. All 26 targeted migration, history, and issue privacy tests passed with temporary synthetic records.

With Docker Engine `29.6.2`, the observed GCC 15.2.0 and Python 3.14.3 images matched the pinned digests. The ten security and resource probes passed, as did 22 Runner tasks with 66 managed tests. The verification process observed zero project-labelled containers after cleanup. A later inventory attempt could not run because the engine had stopped. These runs establish infrastructure and task-fixture evidence.

## Release verification and intake

The final local release suite passed 147 backend tests with one expected skip, 44 frontend tests, a production build with 13 static pages, and 26 end-to-end tests with six scope-based skips. Governance, contract parity, and secret scanning also passed.

The formal matrix passed desktop Chromium, Pixel 7 mobile, tablet Chromium, and WebKit. The WebKit readiness fix waits for actual API and same-origin proxy health, then waits for the home overview data before repeated navigation. An isolated cold-start WebKit repeat-navigation test can still fail in its first fresh browser context.

The technical milestone is complete. The substantive remote source review tracked by `M8B-002` still requires separate authorization. Keep `algorithm@0.3.0` at `draft + intake: closed` pending the owner's decision. The default remains `algorithm@0.2.2`. [Milestone 8 design](milestone-8-learning-core.en.md)
