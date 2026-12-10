# Milestone 5 career readiness and market research

**English** · [简体中文](monetization-and-continuous-update.md)

> Status: 5A and 5B have been merged and mainline verification has been completed; 5C has been authorized on 2026-08-01 and implemented according to the confirmed boundaries
> Update date: 2026-08-01
> Baseline: `origin/main@ec9fdc0`, 5C implementation branch `codex/milestone-5c`
> Scope of application: local single user, algorithm skills, user target selection and three paths of employment/order taking/productization
> This article does not constitute: authorization for external actions such as public release, cloud resource creation, or automatic delivery/contact/transaction.

## 1. Basis for formulation

The fifth milestone serves the overall closed loop of the project:

```text
诊断 → 学习 → 练习 → 项目 → 评估 → 复习 → 变现实验
```

The real foundation currently in place is:

- Milestone 3 already provides diagnostics, planning, provenance metadata checking, notifications, and AI vendor profiles;
- Fourth Milestone 4A has been merged into `main` via PR #2, both local and merged remote CIs were successful;
- 4A covers only one restricted end-to-end slice of the `algorithm@0.2.0` shared curriculum entrance;
- 4A's free text, code text and user self-evaluation can only form limited evidence and cannot prove that the content is correct;
- 4A does not yield a conclusion of overall `scope_criteria_met`, `verified` code capability or unlimited range of mastery;
- 4B has been merged through PR #6 and completed the ten security and resource limit verifications of the local real Runner;
- Runner infrastructure verification does not replace `verified`/`retained` evidence that the current user is within precise capabilities;
- 5B has confirmed to only use `deepseek-v4-flash`, mainland China first edition market scope, official primary sources and hard budget;
- Projects may not suggest that users provide services beyond their capabilities without sufficient evidence, nor may they guarantee jobs, orders, or income.

Therefore, success at the fifth milestone does not mean "start making money immediately." It starts by reliably distinguishing between:

1. The evidence is clearly insufficient and a capability gap should be returned;
2. The evidence, sources or review status are insufficient for judgment and should be returned to pending;
3. Recommendations for the next step are only allowed to be formed within clear scope and gated restrictions.

Current real 4A data likely falls into the first two categories. This is the correct safe result, not a failure.

## 2. Confirmed boundaries

The project owner has confirmed:

1. Complete the 4A PR review, merge, and mainline validation before confirming the scope of the fifth milestone; this gate has been met.
2. Allows 5A lookahead without external calls.
3. 5B must wait for all four types of decisions to be confirmed:
   - The first AI models;
   - Target market scope;
   - Source acquisition and update scheme;
   - Cost budget and stopping conditions.
4. Real action experiments must use both locked 4B Runner evidence and external human reviewers, not one or the other;
5. The 4A's of text submission, self-assessment, structural verification, and limited evidence are not a substitute for true delivery gatekeeping.
6. The initial authorization only included 5A; the project owner subsequently authorized 5B separately on 2026-07-29, and 5C separately on 2026-08-01;
7. The current goal is selected by the user at runtime, and can be exams, pure learning, employment, order taking, productization, or other goals; the system must not default to the user's desire to monetize.

The "5A's without external calls" are clearly stated in this article:

- No external AI is called;
- Not accessing Market APIs, remote web pages, RSS or other remote sources;
- Not send emails, messages or platform requests;
- No cloud resources or paid resources are created;
- Does not execute user code;
- No files are uploaded, and any local path of the user is not read;
- Only use synthetic market snapshots that already have local evidence, versioned deterministic rules, and significant markers.

This work has been authorized by the 5A business code implementation.

## 3. Stage splitting

### 3.1 5A: Local deterministic readiness and comparison base

5A builds contracts, storage, evidence gating, synthetic market snapshots, and three-path comparisons without making any external calls.

It has to prove two things:

- The system can use reproducible rules to reject monetization suggestions that have insufficient evidence or cannot be judged;
- The system can go through the comparison process when the synthetic fixture meets the test strategy, but it does not treat the fixture as a real market fact.
- The system can return "monetization is not applicable" for exams, pure learning, and other non-monetary goals, instead of forcing a job search recommendation.

5A does not demonstrate that real market demand exists, nor does it authorize the creation of real algorithm delivery experiments.

### 3.2 5B: Real market research and continuous updates

5B taps into confirmed sources of truth and AI vendors to maintain freshness, conflicts, failures and content update recommendations.

The four decisions of 5B have been confirmed by the project owner and are currently implemented only to the following extent:

- `deepseek-v4-flash` of DeepSeek official API, other models or vendors may not be switched;
- Mainland China, mainly Chinese, covering primary C++ back-end, algorithm application engineering, small and medium-sized customer orders, and Chinese individual developers/algorithm learners;
- Access only primary official public sources from government, regulatory, standards organizations or data owners;
- Monthly ¥5, daily ¥0.50, single ¥0.20, automatic recharge is prohibited, and will stop when the official price changes or cannot be verified.

### 3.3 5C: Minimal experimentation and learning reflow

5C is responsible for the local experiment plan, result recording, review and learning reflow suggestions after user confirmation. The first version only enables entry-level C++ back-end and algorithm application employment paths in the Chinese market in mainland China; order taking and productization continue to retain the common contract, but are explicitly disabled.

The draft is allowed to exist when the evidence is insufficient. Local approval requires the presence of all six-dimensional evidence and no blocking marks; recording real job search actions also requires that the operation dimension is at least `verified`, the maintenance dimension is `retained`, the migration and work dimensions each have the latest version of external real-person review, and it is bound to the currently accepted market research under the same goal, ability scope and precise skill package version.

## 4. 5A Actionable Goals

### M5A-001: Establish a universal contract

Add a new versioning contract, covering at least:

- `user_goal`: The target currently selected by the user and its applicability;
- `readiness_policy`: readiness strategy;
- `market_evidence_snapshot`: Market Evidence Snapshot;
- `path_comparison`: Comparison of employment, order taking and productization;
- `readiness_evaluation`: a reproducible evaluation;
- `decision_reason`: Stable reason code, evidence references and restrictions;
- `synthetic_fixture_metadata`: Synthetic data tags and usage.

The contract must:

- Use stable IDs and semantic versions;
- Clarify applicable skills, competency scope and paths;
- Cite precise skill packages, strategies, evidence and snapshot versions;
- Distinguish between facts, user narratives, inferences, synthetic data, and unverified information;
- Don’t hard-code algorithmic skills, a single job site, or an order-taking platform into a common engine;
- Does not contain unconfirmed vendor parameters required for real external calls.

Evidence of acceptance:

- JSON Schema verification passed;
- Positive examples, negative examples and cross-field constraint tests passed;
- DEACT ENTER LOCAL INSPECTION, CI AND `release-readiness`;
- OpenAPI is drift-free with generated TypeScript artifacts.

### M5A-002: Implementing evidence aggregation and readiness access control

The readiness service only reads persisted local data:

- Clarify the scope of capabilities;
- six-dimensional evidence hierarchy;
- Manual review, hold review and source review flags;
- Evidence time;
- Skill pack, planning, and learning to enforce version-accurate locks.

Suggested status:

- `not_applicable`: The user is currently selecting exams, pure learning or other non-monetary goals;
- `not_ready`: The evidence is clearly insufficient;
- `review_required`: There is blocking review, conflicting or expired information;
- `comparison_ready`: Only local comparisons are allowed to be generated;
- `experiment_ready`: The policy allows the request to create an experiment.

5A enforces the following conservative rules for real users:

- Non-realizable targets do not enter the market snapshot and three-path comparison;
- Before confirming the real threshold, the real user `experiment_ready` will not be output;
- 4A completion status cannot replace six-dimensional evidence;
- `limited` or `supported` cannot be promoted to `verified`;
- Pending manual, hold or source review marks cannot overwrite the original evidence, but can block subsequent status;
- Each assessment saves a snapshot of the input, policy version, results, reason code and time;
- Same input and version must give the same result.

Acceptance scenario:

- Insufficient evidence returns specific gaps;
- The specific blocking items will be returned to the review;
- Old evidence is not considered current evidence;
- The corrected evidence produces a new assessment and does not overwrite the old assessment;
- Current 4A real records will not qualify for real algorithm delivery.

### M5A-003: Creating a synthetic market snapshot and three-path comparison

5A uses fixed, prominently labeled synthetic snapshots and does not use real-time market data.

Prepare at least six types of fixtures:

1. For non-realizable targets, market comparison is not applicable;
2. Insufficient evidence of competency;
3. Market snapshot expires;
4. High quality source conflicts;
5. Key conclusions cannot be verified;
6. Satisfying the test strategy, a three-path comparison can be generated.

All three paths use the same top-level dimension:

- Matching of current competency evidence;
- Missing evidence of ability, retention and work;
- Synthetic evidence of market demand and its freshness;
- entry time, cost and maintenance burden;
- External commitment and delivery risks;
- Privacy, security, platform, legal or tax matters;
- Reversibility and failure costs;
- Current uncertainty.

The comparison results allow:

- One path is more suitable as the next research object;
- Multiple paths are close, decided by the user;
- None of the three paths are suitable for current startup;
- There is insufficient evidence to make a recommendation.

Not allowed:

- Masking path differences with arbitrary total scores;
- Package synthetic job numbers, prices or demand as real market facts;
- Guaranteed jobs, orders, income or return on investment;
- Create externally executable experiments directly from comparison results.

### M5A-004: Establishing immutable storage and auditing

New versioned storage is added through SQLAlchemy 2 and Alembic, supporting at least:

- Readiness Strategy Version;
- Synthetic market snapshots and structured facts;
- Evidence citations and conflicts;
- Readiness Assessment Snapshot;
- Three-path comparison snapshot;
- User’s acceptance, rejection or deferral of comparison;
- Complete audit event.

Constraints:

- Application startup must not use `create_all`;
- Saved evaluations and comparisons may not be recalculated or overwritten in place;
- New strategies generate new records;
- Do not modify the `algorithm@0.2.0` manifest or managed content;
- Do not overwrite 4A’s activities, attempts, evidence or audit history;
- SQLite data files and test databases must not be submitted.

The migration must cover:

- Empty database upgrade;
- Existing 4A database upgrade;
- Supportable downgrades;
- Unique constraints, foreign keys, and state constraints;
- Old records can still be reproduced after the policy is upgraded.

### M5A-005: Implementing local APIs and interfaces

The local API provides at least:

- Save and read the user's currently selected target;
- List the range of abilities that can be assessed;
- Get a readiness assessment and reasons;
- List synthetic market snapshots;
- Generate and read three-path comparison;
- Save the user’s decision to accept, reject or postpone;
- View version and audit history.

All write interfaces must verify:

- current status;
- Strategy version;
- evidence snapshot;
- Skill package precision lock;
- Synthetic data labeling;
- User clear action.

The interface displays at least:

- Current user targets and whether market comparisons apply;
- Current scope of capabilities;
- Six dimensions of evidence, grade, time and review marks;
- Readiness status, reason code, and next gap;
- Side-by-side comparison of employment, order taking, and productization;
- Synthesis tags, versions, freshness, and uncertainty for each conclusion;
- The persistent reminder that “Jobs, orders, or income are not guaranteed”;
- External call closed state;
- Causes of blocking in 5B and real delivery experiments.

Must verify:

- desktop and mobile layouts;
- Keyboard operations and focus order;
- Text scaling and motion reduction;
- Empty, loading, error, insufficient evidence, pending review, expired, conflict status;
- There is no dead entry when external calls are closed;
- The interface does not display test fixtures as real market information.

### M5A-006: Establish governance inspection and release access control

Add a new stable local entrance. Suggestions include:

- `check:market-sources`: Market snapshot, citations, freshness and conflict contracts;
- `check:monetization-policy`: Readiness policy, reason code and evidence permissions;
- `check:external-call-boundary`: 5A There is no external call or external action entry.

The check must be implemented locally before adding GitHub Actions and `release-readiness`.

Automated tests cover at least:

- Current 4A limited evidence will not be promoted to qualify as true delivery;
- Completion progress is not a substitute for evidence of competency;
- Insufficient evidence will not generate an ultra vires service recommendation;
- Blocking flags block disallowed states;
- Synthetic data cannot leak into real patterns;
- Compare the basis for reservations, limitations and uncertainties;
- Inputting the same version gives deterministic results;
- Evaluate and compare historical immutability;
- 5A requests do not access the network;
- The test does not execute code, read any local paths, or send messages;
- OpenAPI, TypeScript contracts and database migration testing;
- Backend, frontend, desktop and mobile E2E;
- No services, ports or external requests will remain after the test is completed;
- Full local `release-readiness` and remote CI successful.

## 5. 5A user flow

```text
选择当前目标与明确能力范围
        │
        ▼
读取本地六维证据、复核标记和版本锁
        │
        ▼
目标适用性门禁
├── not_applicable ─> 展示能力证据与学习缺口，不生成市场比较
└── 变现相关目标
        │
        ▼
确定性准备度门禁
├── not_ready ───────> 展示证据缺口和下一项学习/评估建议
├── review_required ─> 展示待复核、过期或冲突
└── comparison_ready
        │
        ▼
读取显著标记的合成市场快照
        │
        ▼
并列比较就业、接单、产品化
        │
        ▼
用户接受、拒绝或延后该比较
        │
        ▼
保存不可变结果和审计
```

5A ends here, no real experiment is created, no external calls are made.

## 6. 5B Goals and Hard Access Control

5B has unblocked product decisions and implemented them with the following boundaries:

1. Directory of Managed Real Market Sources;
2. Licensed source checking and versioned snapshots;
3. Freshness, change, inaccessibility, indecision, and conflict states;
4. external AI-assisted synthesis of purified, traceable materials;
5. Description of the impact of the content after user review;
6. Suggestions for patch versions of new skill packs or supplementary learning units;
7. Do not modify the learning plan or skill package before user confirmation;
8. True cost, shipping category, supplier and model audits.

Unblocking 5B must be done simultaneously:

| decide | What needs to be clear |
| --- | --- |
| `AI-001` | Only calls DeepSeek official `deepseek-v4-flash`; other vendors retain configuration boundaries but are not executable 5B |
| `MARKET-001` | Mainland China and Chinese language; the first version of employment, orders and product audiences have been locked |
| `CONTENT-001` | Official origin whitelist, HTTPS hosts, robots, response sizes, short snippets, and failure status are managed |
| `BUDGET-001` | Monthly ¥5, daily ¥0.50, single ¥0.20; 50%/80% alarm, hard limit, price abnormality and insufficient balance stop |

5B shall not:

- Replace market sources with model memory;
- Bypass robots, login walls, captchas or terms of access;
- Record access failure as "no change";
- Silently switch vendors or models;
- Continue the request when external sending is closed;
- Downgrade dependencies to Python 3.14.3 for compatibility;
- Modify the referenced `algorithm@0.2.0` in place.

### 5B Runtime Integrity Constraints

- Versioned market research registry maps skill instances to managed source directories and budget policies; core services do not fix algorithmic themes or file paths;
- Each study locks the skill ID, exact skill pack version, capability scope, current user target, optional readiness assessment, source directory and budget policy ID, version, summary, and full snapshot; refuses to continue if context does not match;
- Separate hashes are saved for the original HTTP response, the full normalized body, and the outgoing excerpt of up to 2000 characters; original template changes are logged separately from body changes, and short excerpt hashes must not represent full page changes;
- Each path explicitly declares the `conclusive_supported` or `context_only` evidence capability. The three paths in the current first version directory are all `context_only`: it covers the confirmed research scope, but does not have qualified direct signals of target positions, order requirements or product requirements, so `indeterminate` is returned deterministically;
- Paid synthesis preempts `synthesis_in_progress` via a SQLite atomic write transaction and counts the worst-case cost reservation before calling;
- The same study can only have one persistent comprehensive attempt; `claimed`, `dispatch_started`, `response_received`, `accounted` stages to append audit event traces;
- attempt uses a 5-minute lease from the locking budget. When starting or reading the overview, it is found that the expired call will enter `recovery_required` and will not be retried; when sending has been started but the charge is unknown, the worst-case cost will be conservatively recorded. The user can explicitly confirm the end and retain the audit;
- DeepSeek requests are constructed by independent adapters, and business services do not directly assemble supplier HTTP requests;
- The number of requested UTF-8 bytes is used as the conservative upper bound of the token before sending out. If it exceeds 50,000, it will not be sent;
- When all three paths in the directory have only `context_only` capabilities, the request adopts `limited_background_v1`: the model can only return per-path context summaries, source IDs, uncertainties, and overall constraints, but cannot return path status, content impact recommendations, revenue judgments, or external actions. Backend determinism fixes all paths to `indeterminate` and content impact to `no_change`;
- The response goes through HTTP/type, response model, usage, content extraction, JSON, restricted protocols, and backend canonical structure validation. Invalid content audit does not save the original text, unknown key name or unknown value, but only saves the protocol, failure stage, managed key identification, missing keys, unknown key number, verification category, content length/hash and known token/fee;
- As long as the response usage is verifiable, the actual token and calculation fee must be saved even if the content verification fails; failures that have been dispatched shall not be recovered as pre-dispatch failures, nor shall they be automatically retried;
- The backend generates the interface preview and final comprehensive request with the same purified material structure; users can check the source ID, owner, applicable path, restrictions and actual short excerpts before confirming each time, and clearly see the data categories that will be sent and those that will not be sent;
- Users can confirm deletion of saved excerpts item by item on the interface. Deletion recalculates available material and explicitly invalidates pending reviews or historical syntheses that rely on the excerpt; deletion events only save the source ID, reason, and hash retention;
- The request model and the response statement model are saved and displayed separately; response models that are missing, overlong, or not equal to `deepseek-v4-flash` are not allowed to enter the manual acceptance process, and because the cost cannot be reliably estimated, they are conservatively billed according to the hard upper limit of a single study;
- `supported` and `conflicted` must declare from the catalog that the path has the capability of deterministic evidence, and cite at least two sources successfully obtained this time from different `independence_group`; at least one of them must be the direct source of the actual target observable signal in this text. `indeterminate` must be returned when there is only macro background, two pages from the same institution, or the content is irrelevant;
- Official portal pages may serve as background, but may not be described as direct evidence of specific positions, orders, customer budgets, or personal product needs;
- Source retraction prevents deletions in progress and explicitly invalidates pending review or historical synthesis; historical output and events continue to be retained for auditing;
- The managed source directory `1.2.0` separately records the latest access attempt and the latest successful snapshot per source; it will take 7 days after successful access to be accessed again, and it will be cooled down for 24 hours after failure. There is no manual bypass in the first version. When some sources fail, only expired sources will be accessed after the cooldown, and existing snapshots will be reused for sources still within the successful refresh window;
- The official price must be checked item by item from the `deepseek-v4-flash` column of the same HTML table, and cannot be replaced by other models or historical numbers; the price list may use `rowspan` to add grouping columns such as "price", the parser must first locate the price tag, and then read adjacent prices in the relative order of the model in the table header. It is forbidden to assume that all rows use fixed absolute column numbers;
- `pricing_changed_or_unverifiable` can only be restored to `synthesis_pending` with independent explicit confirmation when there is no synthesis attempt, no dispatch/response evidence, token and actual/accounting costs are both 0, and there are still no less than two outbound materials. The recovery event retains the original failure code and does not call the model; after that, external AI transmission still needs to be confirmed separately;
- After a failed response that changes the backend status is returned, the interface retains the original error and reloads the overview and audit history; network failures that do not reach the backend are not disguised as refreshed status;
- APIs and interfaces to view recently researched and sanitized audit events that do not preserve keys or complete outgoing material;
- Playwright uses a separate offline test host: the official page, price page, credentials, and model responses are all in-memory aliases. The desktop process covers outbound preview, paid synthesis, manual acceptance, excerpt deletion and comprehensive invalidation; the mobile process covers inconsistent response models, conservative accounting and original page status refresh after failure. The test host does not access real sources or DeepSeek.

## 7. 5C goals and experimental access control

Local experiment recording models for 5C include:

- Clarify the scope of capabilities and target audience;
- Evidence and gaps in the chosen path;
- a single, observable hypothesis;
- time, cost and stopping conditions;
- Actions that the user is prepared to perform on their own;
- Services or features that will not be provided;
- Platform, legal, tax, privacy and copyright issues;
- Observable results and review date;
- Strategies used, market snapshots and skill pack versions.

Confirmed status:

```text
draft
├── 用户拒绝 ───────────────> rejected
├── 门禁失效 ───────────────> blocked
└── 用户明确确认 ───────────> approved
                              │
                              ▼
                            active
                 ├── 暂停 ──> paused ──> active
                 ├── 停止 ──> ended
                 └── 完成 ──> completed
```

- `approved` does not mean that the external platform has been executed;
- `completed` only indicates the end of the experiment, but does not indicate income;
- The final state and all history must be preserved;
- Enter `blocked` or `paused` when the access control is invalid;
- Re-evaluate evidence, market freshness and record user confirmation before recovery.

Access control is divided into two levels:

1. `local_ready`: There is at least one item of six-dimensional evidence, and there are no blocking marks such as source, retention, and manual review listed in the policy; users are allowed to review and approve local plans.
2. `action_ready`: Based on `local_ready`, the operation dimension within 90 days is at least `verified`, and the maintenance dimension is `retained`; the external real-person review of the migration and work dimensions within 90 days must be accurately bound to the current competency scope and use a managed scale, and be bound to the same goal, accurate skill package manifest and the same context market research accepted within 7 days. Any future dates are invalid.

The external human reviewer only saves the relationship between the reviewer and the user, managed capability scope ID, scale and version, conclusion and time, and does not save identity certificates or sensitive attachments. User self-assessments, AI reviews, free text ranges, unregistered scales, text length, structure checks, single simple quizzes, or course completion status are not substitutes.

The product only generates local plans, checklists, and copywriting drafts, and records actions that users have completed manually outside the product. It may not log into external platforms, and may not automatically deliver, contact, publish, contract, collect payments, or trade. Each action recording requires the user to explicitly confirm that it has been completed outside the product; when the version, source, goal, or evidence becomes invalid, the activity experiment is blocked or paused.

Income records are optional local records, the amounts are hidden by default and attachments are not saved. The record includes currency, total amount, platform fee, direct cost, paid amount, date and verification status; revisions are only appended, and JSON/CSV export must be explicitly confirmed. Privacy deletion clears sensitive values ​​and retains audit tombstones without amounts. Income does not in any way reflect mastery, nor is it used to guarantee future income.

## 8. Learning and content update backflow

Gaps identified by experiments or market research can only lead to recommendations to be confirmed:

- New diagnostic issues;
- Correction, review, or project assignments;
- Supplementary study units;
- replan;
- Market source review;
- Pause a path.

Recommendations must describe reasons, evidence, estimated effort, and planned impact. Before the user confirms, he must not:

- modify existing plans;
- Cover existing evidence;
- Modify the locked skill package;
- Automatic insertion of supplementary units;
- Automatic transfer learning execution.

Changes in source or instructional content require the release of a new skill pack version. `algorithm@0.2.0` remains immutable.

## 9. Identify non-goals

Milestone 5 does not include:

- Guaranteed employment, orders, income or return on investment;
- Automatic delivery, application, publishing, contact, listing, pricing, payment collection or contract signing;
- Make legal, tax, labor or investment decisions for users;
- Unconfirmed calls to external scrapes or paid models;
- Treat a single platform, sample, or AI output as a complete market;
- Treat 4A Limited Evidence as Qualifying as True Delivery;
- Automatically overwrite learning locks, mastery evidence, or current plans;
- Bypassing the 4B Runner protocol or using infrastructure probes as evidence of personal competency;
- Adaptive forgetting curve model;
- Internet deployment, account system or public brand release.

## 10. Implementation sequence

### 5A

1. Read `AGENTS.md` and `TODO.md` again;
2. Build an independent 5A implementation branch from the latest verified `main`;
3. Start by adding local governance checks and contracts;
4. Implementation readiness, market snapshot and comparison schemas;
5. Designing Alembic migrations and immutable snapshots;
6. Implement evidence aggregation and conservative state access control;
7. Added prominently marked synthetic fixtures;
8. Realize deterministic three-path comparison;
9. Implement APIs and generate OpenAPI/TypeScript contracts;
10. Implement desktop and mobile interfaces;
11. Added zero external calls, backend, frontend and E2E testing;
12. Run full `release-readiness`;
13. Update TODO and real progress;
14. It is up to the project owner to decide on commits, pushes and PRs.

### 5B

Four external decisions have been confirmed and the 5B implementation tasks are carried out in the following order:

1. Confirm source lists and access permissions;
2. Confirm vendor adapter and model capabilities;
3. Confirm external dispatch and budget access control;
4. Complete contract testing with a controlled double;
5. Access to sources of truth and AI;
6. Completion failure, conflict, deletion and fee stop scenarios;
7. Verified locally and remotely.

### 5C

1. Solidifying employment priority strategies, experimental plans, real-person reviews, income revisions and learning repatriation contracts;
2. Added Alembic migration, append events and access snapshots;
3. Implement draft, approval, start, pause, resume, end and completion state machines;
4. Realize external real-person review, user action records, results, income and learning return;
5. Implement native APIs, desktop/mobile interfaces, and explicit privacy prompts;
6. Validate all boundaries with governance, backend, frontend, E2E, contracts and sensitive information checks.

## 11. Stage Completion Criteria

### 5A completed

5A can be said to be completed only if the following conditions are met at the same time:

- Contracts, migrations, deterministic services, APIs, and interfaces form a local vertical slice;
- Users can choose either realizable or non-realizable goals, and non-realizable goals will not be forced into market comparison;
- Current 4A evidence of authenticity will not be promoted to qualify as genuine delivery;
- Synthetic fixtures are prominently marked and cannot be leaked as true market facts;
- The three paths can be compared, or none of the three paths are suitable;
- All results retention policies, evidence, snapshots and versioning basis;
- There is no external network, AI, external actions, code execution, file upload or arbitrary path reading;
- Desktop, mobile, empty, loading, error and blocked states are verified;
- Full local `release-readiness` and remote CI successful;
- The documentation clearly states the segregation of 5B from 5A, and the independent evidence boundaries of 5C and 4B.

### 5B completed

Sources of truth and models are required to form an auditable closed loop within confirmed budgets, and source failures, expirations and conflicts are not silently ignored.

Vertical slicing of code, contracts, migrations, and interfaces has been completed; source access uses a versioning rule of 7 days for success, 24 hours for failure, and no manual bypass. 2026-07-30 has actually visited the public pages of the National Bureau of Statistics and the Ministry of Industry and Information Technology, and sent two purified short excerpts to `deepseek-v4-flash` after confirmation by the project owner. The supplier returned HTTP 200 and the model identifier matched, but the content did not pass the original JSON/business structure verification, so an adoptable synthesis was not formed; the system did not retry or switch models, and ¥0.003597 was conservatively calculated based on the verifiable usage.

This failure promotes staged diagnosis of `limited_background_v1` and privacy security: the backend rather than the model fixes `indeterminate / no_change`, invalid responses do not save the original text, and known tokens/fees must still be accounted for. Fixed Node 24.14.0 Full Offline `release-readiness` Passed 60 backend tests, 14 frontend tests, production build, desktop/mobile E2E, contract parity and secret scan; 0 new charges and real external access. This evidence still does not amount to a new real vendor call being made after the fix, and the 30-day paid call interval must not be bypassed.

### 5C Completed

Only when the following conditions are met can the local implementation of 5C be completed:

- Employment-first strategies, versioned contracts, migrations, services, APIs, and interfaces form a vertical slice;
- The order-taking and productization contracts are retained but the server refuses to create them;
- Drafts can be saved when evidence is insufficient, and local approval and real action records use different gates;
- Real Action must meet both Lockdown Runner Evidence and Managed Human Review within 90 days, Accepted Market Research within 7 days of the same exact skill version;
- The product only records the actions manually completed by users externally, and there is no automatic delivery, contact, publishing or transaction entrance;
- Income is hidden by default, revision and addition, export confirmation, privacy deletion leave tombstones and do not change the evidence in hand;
- Learning backflow is only a suggestion to be confirmed, and the plan, skill package or evidence will not be rewritten before acceptance;
- Backend, frontend, production build, desktop/mobile E2E, governance, contract drift-free and sensitive information checks passed.

The overall completion of the fifth milestone does not mean that the user has the ability to obtain employment, receive orders or productize products, nor does it mean that the user has obtained jobs, orders or income.

## 12. Still to be confirmed

The following decisions can still materially impact product behavior, privacy, or rework:

1. When to enable order-taking or productization paths, and their independent evidence strategies;
2. Whether to expand beyond the Chinese market in mainland China;
3. Source Repair Whether a new patch version of the algorithm skill pack is released, and whether the patch only fixes the source or includes teaching changes.

These matters remain pending or blocked until confirmed, and recommendations shall not be used to replace the project owner's decision.
