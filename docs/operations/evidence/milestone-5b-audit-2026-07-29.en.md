# Milestone 5B historical audit

**English** · [简体中文](milestone-5b-audit-2026-07-29.md)

> Audit date: 2026-07-29 (Asia/Shanghai)
>
> Audit scope: original intention of the project and project-level constraints, milestone documents, skills package, 4A, 5A, current
> 5B backend, database migration, API, frontend, contract, in `codex/milestone-5b` workspace
> Governance checks, automated testing, and CI configuration.
>
> Nature of Document: This document is used to explain the audit findings in detail and is not a second progress ledger. Issue status, implementation authorization,
> Blocking relationships and completion evidence still have the root directory `TODO.md` as the only source of truth.
>
> Current Status: This document is a historical 5B audit from 2026-07-29 and does not represent the current workspace pending.
> `FIX-5B-001` to `FIX-5B-014` completed, PR #4 merged into `main@273c190`, merged CI
> `30524441148` has a total of 19 successes; the current status, 6A audit repair and subsequent access control are unified with `TODO.md`.
>
> Authentic verification: 2026-07-30 Visited the official price page of the National Bureau of Statistics, the Ministry of Industry and Information Technology and DeepSeek, and entered the project
> Call `deepseek-v4-flash` once after the owner confirms each time. Response HTTP 200, model matching, but content structure
> The verification failed, conservative accounting was ¥0.003597, and no adoptable conclusion was generated. subsequently realized
> `limited_background_v1` staged diagnosis with privacy and security; no paid calls are made again after repair, 30-day interval and
> Successive confirmations cannot be bypassed.

## 1. Summary of conclusions

The overall direction of the project is not out of control. The following basic boundaries are basically consistent with the original intention of the project:

- 4A does not package reading completion, structure checking, self-evaluation or a single simple exercise as "mastered";
- 4A does not execute user code, do not upload files, and does not call external AI;
- 5A supports non-monetary goals and does not force users to enter employment, order taking or productization comparison;
- 5A's market fixtures are prominently marked as synthetic data and do not produce real delivery qualifications;
- 5B locked the DeepSeek official address, `deepseek-v4-flash`, budget limit, outgoing master switch, sequential confirmation, Windows credential reference, disabling automatic recharge and disabling silent switching models;
- Node.js, Python, pnpm, uv, Alembic, OpenAPI, license and 4B/5C independent access control generally comply with the constraints.

However, there are still blocking-level issues with the current 5B’s “source change identification, evidence reliability, generality, and paid call recovery.” These problems can lead to underreporting of source changes, lack of real support for market conclusions, inability to reuse common processes for the second skill, or permanent stuck research records. Passing automated tests cannot eliminate these product and logic defects.

## 2. Blocking level issues

### The result of this processing

- `FIX-5B-001`: The original response, the full normalized body, and the short excerpt hash have been separated; the template change record is `metadata_changed`, and the excerpt body change record is `changed`.
- `FIX-5B-002`: The path evidence capability, `independence_group` and this text correlation access control have been added. The three paths of the current first version directory are all clearly `context_only`, and can only return an undetermined judgment.
- `FIX-5B-003`: A versioned market research registry has been added with locked skills, precise skill pack version, capability scope, current user goals, and optional readiness assessment; second test skill does not require modifications to the core service.
- `FIX-5B-004`: The persistence attempt, stage audit, 5-minute lease, startup recovery, `recovery_required`, unknown charge worst accounting and explicit end interfaces have been added. Recovery will not generate a second model call.
- Validation: Full local offline under Node 24.14.0 `release-readiness` successful, including 53 backends, 12 frontends, production builds, desktop/mobile E2E, contract drift-free and key scanning for ¥0.

### FIX-5B-001: Source change detection may silently miss reports

**Problem Status**

`apps/api/src/cloud_study_api/market_research.py` also saved:

- `raw_response_sha256`: Hash of the complete HTTP response;
- `content_sha256`: Sanitized hash of an excerpt of up to 2000 characters.

However, the old and new source comparison uses `content_sha256`, which does not use the full response hash.

**Why this is an error**

As long as the first 2000 characters of the web page remain unchanged, subsequent text may be recorded as `unchanged` even if there are important changes. This is in direct conflict with the following project requirements:

- Source changes must not be silently ignored;
- The system should continuously track knowledge and market changes;
- Records of changes must be traceable;
- 5B Completion standards require source changes, failures, and conflicts to form a trusted closed loop.

**May affect**

- New jobs, policies, statistics, or deleted content cannot be discovered when it is located later in the page;
- Users will see an incorrect "no change" status;
- Subsequent AI synthesis will not be triggered;
- Historical auditing preserves a certain but incorrect judgment.

**Suggested repair directions**

1. Use the complete response hash as the first basis for judging changes in the original content;
2. Separately save the normalized text hash to reduce page noise such as navigation and timestamps;
3. Log an explicit "metadata or template changed" status when the change is fully responsive but the normalized body is unchanged;
4. The full page content must not be represented solely by a truncated excerpt hash;
5. Add automated testing for the scenario of "the first 2000 characters are the same and the latter are changed".

**Completion Standard**

- Text changes anywhere on the page will not be incorrectly marked as `unchanged`;
- The uses of raw hashes, normalized hashes, and excerpted hashes are clearly distinguished in the contract and documentation;
- Add positive and negative example tests and enter `release-readiness`;
- The historical record still retains the original hash and change determination basis.

### FIX-5B-002: The current source cannot reliably cover the three paths of employment, order taking, and productization.

**Problem Status**

Currently in the official source directory:

- National Bureau of Statistics: macro background of the three paths;
- Statistics portal of the Ministry of Human Resources and Social Security: macro background of employment;
- Home page of China Public Recruitment Network: the only direct signal for employment;
- Data portal of the Ministry of Industry and Information Technology: macro background of the three paths;
- There is no direct signal source for order taking and productization.

Runtime verification requires that `supported` or `conflicted` contain at least one `direct_signal`. Therefore, order taking and productization cannot be concluded under the current catalog.

On the other hand, the China Public Recruitment Network was crawled from the homepage of the website, not the job query results for "Junior C++ Backend" or "Algorithm Application Engineering". The code only verifies the source ID, path label and `evidence_role`, but does not verify whether the target position actually appears in this excerpt.

**Why this is an error**

The current implementation creates two opposing risks simultaneously:

1. Order taking and productization can only return `indeterminate` in the long term, which is inconsistent with the decision of "the first version covers three paths";
2. Even if there is no target position on the employment homepage, it may still be referenced by the model because of the static `direct_signal` label, leading to a conclusion that appears to meet the rules but actually has no direct job evidence.

Additionally, "two independent sources" are currently only counted as distinct `source_id`, with no independent institutions, data owners, or common upstream groupings. Two pages from the same institution can be mistakenly viewed as two independent sources.

**May affect**

- Market research results appear structured, but the evidence does not support the conclusions;
- Employment paths may produce false positives;
- Order acceptance and productization may never be determined;
- Users cannot reliably compare the three paths based on the results;
- Conflicts with the rule that "important conclusions should be cross-verified by two independent high-quality sources as much as possible."

**Suggested repair directions**

1. Define observable direct signals and allowed official acquisition methods for each path;
2. For employment, use official job search results, official data interfaces or reviewable job records instead of the homepage of the website;
3. When there is no qualified direct source for order taking and productization, `indeterminate` must be clearly maintained and shall not be claimed to be covered;
4. Add `independence_group`, data owner or common upstream identifier for the source;
5. Verify that the excerpt referenced in the conclusion contains observable signals relevant to the target scope;
6. Paths that cannot be reliably verified should display "Current source system does not support judgment" in the UI instead of a general display of "Market research has covered".

**Completion Standard**

- The meaning of “covered” for the three paths is consistent with the actual evidential capacity;
- Each conclusion in `supported/conflicted` cites successfully obtained and relevant evidence;
- The independence of two sources is no longer determined solely by different IDs;
- Deterministically returns `indeterminate` when only macro background is present;
- The test covers untargeted positions, double pages from the same organization, path mismatch, source withdrawal and direct signal loss.

### FIX-5B-003: 5B hardcodes algorithms into common market research processes

**Problem Status**

Current 5B services:

- Fixed reading `readiness/sources/official-cn-market-v1.json`;
- Fixed reading `deepseek-v4-flash-budget-v1.json`;
- Fixed task description for generating “market signals related to algorithmic skills”;
- `market_research_runs` No `skill_id`, exact skill pack version, `capability_scope_id`, user goal selection or readiness assessment reference saved;
- The page displays the latest global research, rather than research corresponding to current skills, ability ranges, and goals.

**Why this is an error**

The project has been identified:

- Complete the algorithm first, but the bottom layer must be a reusable general learning engine;
- New skills are expanded through independent skill packs;
- The first skill must not be hard-coded into a common process;
- Market recommendations must relate to actual evidence of competency, skill range and the user's current goals.

When adding a second skill to the current structure, the market research business code and database must be modified, rather than just adding a new skill package or versioned directory.

**May affect**

- The second skill cannot be reused for 5B;
- An algorithmic study may be misrepresented to other skills or other areas of ability;
- There is no precise traceable relationship between the goals and evidence of 5A and the market results of 5B;
- Historical records cannot answer "Which skill version, capability range, and user target did this study target?"

**Suggested repair directions**

1. Establish a versioned market research directory registry;
2. Each study clearly targets `skill_id`, skill package version, capability scope, user target and market scope version;
3. Put the "research topic" and allowed paths into the managed directory instead of hard-coding it in the service prompt;
4. Pages select or display research by current goals and capabilities;
5. Keep DeepSeek, budgeting, source acquisition, etc. as common infrastructure and algorithms only as the first managed instance.

**Completion Standard**

- There is no need to modify the 5B core service code when adding a second test skill;
- Each study can be traced back to precise skill versions, competency areas, user goals, source directories and budget strategies;
- It is not allowed to use the study of one skill for another skill;
- API, OpenAPI, TypeScript Contracts, Migrations, and E2E all cover these locking relationships.

### FIX-5B-004: Paid calls or process exceptions may permanently freeze the research

**Problem Status**

After paying comprehensively to obtain the execution rights, research into `synthesis_in_progress` and reserve the worst-case fees. The calling code only explicitly captures `MarketResearchError`. DNS, TLS, underlying HTTP exceptions, unexpected exceptions, process crashes, or machine reboots can occur after state is written.

Currently there are no:

- Enforce lease or timeout periods;
- Recovery or reconciliation at startup;
- User cancels entry;
- Administrator-style local recovery entry;
- Conservative expense accounting and failure audits for unknown anomalies;
- Distinguish between "sent but unknown response" and "not yet sent" states.

**Why this is an error**

There is a unique constraint on activity studies. The legacy `synthesis_in_progress` continues to block new research and may permanently tie up the budget. Users can neither continue nor safely determine whether charges have been incurred.

**May affect**

- Research is permanently irreversible;
- Subsequent source checking and synthesis are blocked;
- The budget always shows as reserved;
- Expenses are actually incurred but there are no audit results;
- Users may attempt to manually modify the database, compromising audit integrity.

**Suggested repair directions**

1. Add immutable attempt recording and execution lease for paid calls;
2. Clearly record stages such as `claimed`, `dispatch_started`, `response_received`, `accounted`;
3. Unknown exceptions are conservatively recorded at the worst-case cost and enter a clear final state;
4. When the API starts, identify legacy calls that have exceeded the lease and enter a recovery state that requires user review;
5. Do not automatically retry and do not automatically pay again;
6. Provide local, explicitly confirmed closing or reconciliation processes;
7. Test process interruptions, DNS/TLS exceptions, database submission failures, and response parsing exceptions.

**Completion Standard**

- There is no permanent unrecoverable `synthesis_in_progress`;
- If it is unknown whether a fee will be charged, it will not be recorded as zero fee;
- The recovery process does not generate a second model call;
- Active research unique locks can eventually be released through an auditable process;
- Concurrency, crash recovery and budget calculation tests passed.

## 3. Important questions

### The result of this processing

- `FIX-5B-006`: Back-end preview and actual comprehensive request reuse the same purification material; the interface displays the sending and exclusion categories, and can confirm deletion of excerpts and trigger comprehensive failure one by one.
- `FIX-5B-007`: Keep the original error after an API that changes state fails, and reload the overview and audit history; mobile E2E verification can see the failure final state without manual refresh.
- `FIX-5B-008`: Alembic `0008` separates the request and response models; missing or inconsistent responses are stopped and conservatively billed with a hard cap of ¥0.20 per time.
- `FIX-5B-009`: Governance checks add owner independent groups, path declarations, and refresh policy consistency, with critical protections demonstrated by service-level positive and negative example testing.
- `FIX-5B-010`: Playwright uses independent offline FastAPI hosting; desktop overlay success, manual acceptance, deletion and invalidation, mobile overlay model inconsistency, failed status refresh and conservative accounting.
- Verification: Complete `release-readiness` under Node 24.14.0 successful, including 57 backends, 13 frontends, production builds, desktop/mobile E2E, contract parity, and key scans; fees and real external access are both 0.
- `FIX-5B-005`: Source directory `1.2.0` has been fixed with a 24-hour cooldown after failure, manual bypass is not allowed in the first version, and a successful refresh is maintained for 7 days; source-by-source access and successful snapshots, API/UI countdowns, and audits have been implemented.

### FIX-5B-005: Access to official sources can be repeated immediately after failure or blocking

**original problem status**

The 7-day source refresh interval only refers to the previous record of `status == completed`. The `blocked` and `failed` studies do not involve interval judgment and are not activity studies.

**Impact**

- Users can repeatedly access all official sites immediately after source failure;
- It is also possible to perform crawling from the same source repeatedly after a network or price failure;
- Inconsistency with Controlled Frequency, Site Terms and Friendly Access Principles;
- It is possible to create a large number of historical records with the same content but different states.

**Suggested repair directions**

- Record "the most recent source access attempt" and "the most recent successful source snapshot" separately;
- Use clear, versioned manual cooling rules after failure without silent retries;
- Allows users to view failure reasons but does not allow bypassing cooldowns by creating a new study;
- Tested separately for recent access time by source, overall study time, and manual exceptions.

**Completion Standard**

- Failure or blocking prevents unlimited repeated access to official sources;
- Successful refresh intervals and failure cooling rules are clearly visible in the UI, contracts and audits;
- Do not log access failures as "no change".

**Repair results**

- Save `access_attempted_at`, access results and `successful_snapshot_at` separately by source. Deleting the excerpt will not erase the original access evidence;
- Successful sources are refreshed at a 7-day interval, and failed sources are cooled down at a 24-hour interval; there are no manual exception parameters or interface entries;
- For partial failures, only the failed source is accessed after 24 hours, and immutable snapshots are reused for sources still within the success window;
- Overview contracts and interfaces display recent access by source, latest successful snapshot, next allowed time, and overall remaining time;
- Positive and negative examples cover immediate retry, 23 hours and 59 minutes, 24-hour boundary, partial failure reuse, 7-day access control and audit fields after model failure, and offline E2E display rules and no bypass boundaries.

### FIX-5B-006: The actual material cannot be seen before outgoing confirmation, and the interface cannot perform excerpt deletion.

**Problem Status**

The interface requires the user to confirm "Send the minimum official excerpt after purification to DeepSeek", but before confirmation, it only displays the number of available sources, and does not display the source ID, excerpts, restrictions and data categories actually prepared to be sent this time.

The backend implements the excerpt deletion API, but currently the frontend does not have a corresponding operation entry, and the interface is not encapsulated in the API client.

**Impact**

- Users cannot fully understand the content of this outsourcing;
- The form of "successive confirmation" exists, but the level of knowledge is insufficient;
- Users cannot execute the declared content removal policy through the normal product interface;
- The deletion capability only exists in the API documentation and does not constitute a complete user closed loop.

**Suggested repair directions**

1. Display a preview of the final purification material before outgoing confirmation;
2. Clearly display the categories of data that will not be sent and those that will be sent;
3. Provides explicitly confirmed entry for excerpt deletion by source;
4. Recalculate the number of available sources after deletion and prevent failed synthesis;
5. Do not save complete outgoing materials or keys in audit events.

**Completion Standard**

- Users are able to inspect each actual outbound material before sending;
- Users are able to delete excerpts from the interface and see comprehensive failure results;
- Desktop and mobile E2E covers preview, delete, confirm and cancel.

### FIX-5B-007: The frontend may continue to show the old state after the backend fails

**Problem Status**

The frontend `runAction` only updates `overview.latest_run` and the history if the request succeeds. If a price verification failure, timeout, or other backend error has changed the study to `failed`, the frontend only displays the error text and still retains the old `synthesis_pending` state.

**Impact**

- The page may continue to display invalid comprehensive buttons;
- The user will only get a state conflict after clicking again;
- Fees, failure codes and audit status cannot be displayed in a timely manner;
- Users need to manually refresh the page to see the true status.

**Suggested repair directions**

- For failed requests that may change the backend status, re-obtain overview and history after error handling;
- Distinguish between "the request did not reach the backend" and "the backend returned failure after processing";
- Keep the original errors while refreshing the latest research status;
- Added front-end tests for price failure, timeout, usage out-of-bounds, and comprehensive format errors.

**Completion Standard**

- After the backend status changes, the frontend will not continue to display the old operation entry;
- Error messages, failure codes, budget credits and latest audits can be viewed simultaneously;
- Failure status E2E passed.

### FIX-5B-008: No verification of actual model identification in DeepSeek response

**Problem Status**

The request is fixed to send `deepseek-v4-flash`, and the research also locks this model, but the response parsing does not check the `model` field in the response.

**Impact**

- Unable to prove that the supplier return record is consistent with the locked model identification;
- Supplier routing, model aliasing, or unexpected response changes cannot be unambiguously discovered;
- The models in the audit only reflect request configurations, not necessarily response claims.

**Suggested repair directions**

- Verify response `model` with the exact identification rules allowed by the lock model;
- Save both the request model and the validated response model;
- When inconsistent, it will enter the failure or manual review state and will not be accepted silently;
- Price and model validation must use the same locked budget strategy.

**Completion Standard**

- Responses that are inconsistent with the model cannot enter the manual acceptance process;
- Tests cover missing, incorrect, and allowed response model identifiers.

### FIX-5B-009: 5B governance check focuses on the existence of strings and cannot prove that the logic is correct

**Problem Status**

`check:external-call-boundary` mainly reads the source text and checks whether several key strings appear, such as `external_ai_disabled`, `RobotFileParser`, `synthesis_in_progress`.

`check:market-sources` only requires that there be at least one direct signal for employment, and does not require direct signals for order acceptance and productization, nor does it check source independence and actual content relevance.

**Impact**

- When the guard string exists but is in the wrong branch, the check may still pass;
- The surface of the source directory covers three paths and can be passed through, and the ability to discover evidence is insufficient;
- `release-readiness` Success can easily be misunderstood as that the product logic is correct.

**Suggested repair directions**

- Keep static governance checks but move key assurances into service-level behavioral tests;
- Test outbound shutdown, sequential confirmations, price changes, budget concurrency, model locks, source withdrawal and crash recovery one by one;
- Governance checks verify that each path’s evidence capability statement is consistent with the source catalog;
- Establish structured contracts for source independence, direct signals, and scope.

**Completion Standard**

- Tests fail when critical protection logic is removed or moved;
- Just adding a string does not make the check pass;
- When the market directory cannot support a certain path, governance checks require that the path be explicitly declared undecidable.

### FIX-5B-010: E2E only covers the market research empty state and does not cover the real state machine

**Problem Status**

The current Playwright process only goes to `/market-research`, which verifies the budget, source name, history fold area, and the "Check Official Market Source" button is disabled without an archive.

It does not cover:

- DeepSeek profile creation;
- Outgoing main switch;
- Source check success, partial failure, and complete blocking;
- Preview of outgoing materials;
- price failure;
- AI synthesis successes and failures;
- Manual acceptance and rejection;
- Source excerpts are deleted and synthesized invalid;
- Frontend status refresh after backend failure.

**Impact**

"Desktop and mobile E2E passed" can only prove that the empty page can be rendered, but cannot prove that the 5B user closed loop is available.

**Suggested repair directions**

- Build 5B state machine E2E using fully offline stand-ins;
- Desktop and mobile cover at least one success process and key blocking process;
- Not accessing sources of truth or calling paid models in E2E;
- Screenshots or assertions on loading, error, empty, blocking, review, and delete states.

**Completion Standard**

- 5B main state transitions are covered by E2E;
- No services, ports, databases or external requests will remain after the test is completed;
- E2E proves a complete offline vertical process, not just an empty state.

## 4. Problems that are inconsistent with the original intention of the project or the project statement

### FIX-PROJECT-001: Current diagnostic is called "adaptive", actual problem order is fixed

**Problem Status**

The README writes the current capability as "Adaptive Diagnostic Interviewing, Minimal Closed Loop Completed".

But for every question in `algorithm@0.2.0`:

- `answered`；
- `skipped`；
- `uncertain`

All go to the same next question. The current diagnosis adds remediation activities based on partially structured answers, but does not dynamically select the next most valuable question based on existing answers, nor does it stop early when enough information is available.

**Why it is inconsistent with the original intention**

The original intention of the project requires:

- AI selects the next most valuable question based on known information;
- Dynamic, progressive interviews;
- Stop when enough information is available;
- Avoid fixed questionnaires and meaningless repetitive questions.

The current implementation belongs to "fixed question sequence + post-remediation mapping" and cannot be equated to the completion of adaptive interviews.

**Suggested repair directions**

- Short-term revision document to accurately describe current capabilities as a "minimum closed loop for deterministic diagnosis";
- A truly adaptive problem selection protocol, stopping conditions and audit basis will be designed in the future;
- Adaptive implementations must still retain skip, uncertainty, correction, and display of problem causes;
- There should be a deterministic safety fallback when external AI is not enabled, but it cannot be disguised as dynamic AI interviews.

**Completion Standard**

- The current document no longer claims in advance that adaptive capabilities are complete;
- After actual implementation, testing proved that different answers would produce different problem paths or stop early;
- Select Save for each question to explain the reason.

### FIX-PROJECT-002: cppreference incorrectly marked as official documentation

**Problem Status**

The Algorithm Skills Pack marks cppreference's `source_type` as `official_documentation`, but cppreference is not an official ISO C++ standard or C++ Standards Committee document. Its `authority_rationale` clearly states that the key standard conclusions are still based on ISO C++.

**Impact**

- Source type metadata is inconsistent with facts;
- Users may overestimate the official status of the source;
- Source prioritization and cross-validation logic may be affected by incorrect metadata.

**Suggested repair directions**

- Use accurate types of third-party references;
- Keep its higher-reputation description but not call it official;
- Key standard conclusions continue to be linked to ISO/committee public materials;
- After `algorithm@0.2.0` is locked, it cannot be modified in place and should be handled according to the immutability rules of the skill package.

**Completion Standard**

- Source type, publisher, and authoritative statement are consistent with each other;
- Modifications are completed through new skill pack patch versions or confirmed source repair processes;
- Historical references can still be reproduced.

### FIX-PROJECT-003: 5B verification records are inconsistent and the completion status needs to be corrected

**Problem Status**

There are different numbers of validations in the current document:

- `AGENTS.md` recorded 36 back-end tests and 9 front-end tests;
- The subsequent records of `TODO.md` include 44 back-end tests and 10 front-end tests.

At the same time, currently all 5B are still workspaces with uncommitted changes:

- Not submitted yet;
- Not pushed yet;
- There is no remote CI corresponding to this status;
- Verification of authentic sources and real DeepSeek smoke has not been performed.

The architecture document has correctly stated that "the code implementation and local release readiness verification can only be said to be completed", but some `已完成` status can easily make readers understand that the real market closed loop has been completed.

**Impact**

- Subsequent agents cannot determine which verification is the most recent fact;
- Local history results may be mistaken for current workspace results;
- There is a semantic conflict between "5B completed" and "the true closed loop has not yet been verified".

**Suggested repair directions**

1. Clarify the submission or workspace summary, time and command corresponding to each verification;
2. Mark the old 36/9 record as being replaced by the 44/10 record, or explain the sequence of verifications;
3. Split "code vertical slicing completed", "local offline verification completed", "remote CI completed" and "real smoke verification completed" into independent states;
4. No real smoke verification will be performed until the blocking issue in this document is resolved;
5. After fixing, rerun a full verification of the current code and log fresh evidence.

**Completion Standard**

- `AGENTS.md`, `TODO.md`, README, architecture documents and Git status descriptions are consistent;
- Each “passed” can be traced back to a specific commit, run, and result;
- Uncommitted workspaces are not described as having passed remote CI;
- Continue to be explicitly marked as unverified when the real call is not executed.

## 5. Suggested repair sequence

It is recommended to implement in the following order to avoid rework after making the interface or real call first:

1. Fix `FIX-5B-001`: Full content change detection;
2. Fix `FIX-5B-002`: three-path evidence capability, direct signal and independent source;
3. Fix `FIX-5B-003`: Skill, ability range and user target version locks;
4. Fix `FIX-5B-004`: Paid call lease, crash recovery and conservative accounting;
5. Fixes `FIX-5B-005` and `FIX-5B-008`: access to cooling and response model verification;
6. Fix `FIX-5B-006` and `FIX-5B-007`: informed outgoing, deletion of entries and status refresh;
7. Enhanced `FIX-5B-009` and `FIX-5B-010`: governance checks and full offline E2E;
8. Correct product representation and provenance metadata for `FIX-PROJECT-001` to `FIX-PROJECT-003`;
9. Run full local `release-readiness`;
10. Verify remote GitHub Actions after committing and pushing;
11. Only when all the above results are successful and reconfirmed by the project owner will the real paid smoke verification be performed.

## 6. Boundaries that must not be breached during the repair process

- 5C may not be implemented to fix 5B;
- No 4B, Docker, WSL, or user code execution may be implemented;
- `algorithm@0.2.0` must not be automatically modified;
- Do not increase market scope, model or budget without authorization;
- No access to unapproved sources;
- DeepSeek must not be actually called unless the project owner confirms it step by step after the repair and offline verification are completed;
- The source homepage, macro statistics or model memory shall not be packaged into specific positions, orders, customer budgets or product needs;
- Completion of a fix must not be equated with the user having mastered the algorithm or having the ability to deliver it in real terms.

## 7. Closing conditions for this document

Issues in this document may be marked complete in `TODO.md` only if both of the following conditions are met:

1. The corresponding implementation has been completed;
2. Commensurate backend, frontend, contract, migration, governance and E2E validation success;
3. The current workspace or submitted verification evidence can be reviewed;
4. Documentation status is consistent with Git, code, and verification results;
5. No circumventing problems by relaxing evidence, privacy, fees, or skill-pack immutable boundaries;
6. Real invocation issues still require successive authorization from the project owner.
