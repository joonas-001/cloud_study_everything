# Milestone 8 algorithms learning core

**English** · [简体中文](milestone-8-learning-core.md)

For the current implementation, see the [8A specification](milestone-8a-learning-core-spec.en.md), the [8B](milestone-8b-validation.en.md), [8C](milestone-8c-validation.en.md), [8D](milestone-8d-validation.en.md), [8E](milestone-8e-validation.en.md), [8F](milestone-8f-validation.en.md), and [8G](milestone-8g-validation.en.md) validation records, and [project status](../project-status.en.md).

> Historical plans: The on-page stage restrictions record the authorizations at each stage when they were formulated. 8G follow-up technical acceptance has been completed.
> `algorithm@0.3.0` The entrance remains closed. See [8G Acceptance Record ](milestone-8g-validation.en.md).
> Date of formulation: 2026-08-28 (Asia/Shanghai)
> Baseline established: `codex/milestone-7f@1b0482a`; 7F merged baseline confirmed to be `main@90e16e2`
> Research basis: `docs/research/github-open-source-gap-analysis.md`,
> `docs/research/github-issues-workflow.md`
> Currently prohibited: modifying referenced skill packages, automatic migration history, calling real external AI, importing arbitrary files, changing cloud services,
> Open access, expand capacity, add paid resources, or describe process completion as mastery

## 1. Milestone conclusion

The eighth milestone is proposed to be named "Completeness of Algorithm Learning Kernel". It prioritizes resolving `GAP-P0-01` to `GAP-P0-05` in the GitHub similar project gap analysis:

1. Expand the common backbone of the algorithm from vertical slicing at the entrance to a versioned path that can actually be continuously learned;
2. Upgrade fixed problem sequences into deterministic adaptive diagnosis that are transparent, interpretable, and reversible;
3. Establish a scoped competency file so that the evidence is understandable, exportable, and can be handed over to real people for review according to a managed scale;
4. Establish learning effect analysis that does not pretend to be mastery of length of stay or completion rate;
5. Establish shadow assessment and calibration gates for future individualized review, and do not directly replace fixed strategies when data is insufficient;
6. Establish a low-friction, desensitizable, and traceable GitHub Issues feedback and release verification closed loop.

The Eighth Milestone does not connect to real AI tutors, does not import PDF or any files, does not build a rich text editor, and does not add multi-user, payment, certificate, in-product public community, open registration or educational institution integration functions. These capabilities are P1/P2 or conflict with current product decisions and should be retained for subsequent independent milestones and authorizations. The repository GitHub Issues is only used for project maintenance and does not mean that the product has been publicly launched or a user community has been established.

## 2. Basis for formulation

### 2.1 Current capability baseline

`algorithm@0.2.2` currently has only four learning units:

- Programming basics and dual language expression;
- Complexity analysis language;
- Arrays and chain structures;
- Comprehensive evidence examination at the entry stage.

It has proven that the following infrastructure is available:

- Immutable skill packs, manifests, and managed content summaries;
- deterministic diagnostic remediation mapping;
- Learn to execute state machines, append commits, and historical auditing;
- Six-dimensional separation of evidence, to-do and evidence levels;
- Locked Runner verification for C++ and Python;
- Fixed delay review and same-scope Runner retest;
- Desktop, mobile, private deployment, backup and release access.

But it is clearly just a vertical slice, and it cannot be used to claim that the common backbone is complete, the four branches have been unlocked, or that users have mastered the algorithm.

### 2.2 Inspiration from similar projects

| Reference project | Methods of reference | The parts of Milestone 8 that are not copied |
| --- | --- | --- |
| freeCodeCamp | Lessons, exercises, projects, reviews and stage checks form a continuous path | Certificate of completion does not replace evidence of scope retention; course content may not be reproduced |
| Exercism | Versioned canonical tests, language tracks, topic metadata, and human feedback processes | Open source code of the website does not mean reusable open source; do not copy the internal website implementation |
| Oppia | Based on answer branches, feedback while doing, and interpretable teaching paths | Do not build a public course creation community, and do not regard branch completion as mastery |
| OpenTutor | FSRS, knowledge prerelationships, and local-first learning workspaces | Do not directly enable FSRS when the calibration data of this project is missing, and do not allow any file to be imported. |
| Bloom | Adjust the next lesson after giving feedback from lesson to lesson | The eighth milestone does not call external AI, nor does it allow AI to improve the evidence level |
| LearnHouse | Content production, learning analytics, and self-hosted upgrade experience | Does not introduce multi-tenancy, payments, certificates, SEO, enterprise features or AGPL code |

## 3. Goal

### 3.1 Product goals

After the eighth milestone is completed, users should be able to:

1. Re-complete programming, mathematics and algorithm pre-diagnosis on the new algorithm skill package version;
2. Get a diagnosis that explains why you asked the next question, why you stopped, and why you need remediation;
3. Continuous learning of the common backbone in deferrable and reschedulable tasks of approximately two hours per day;
4. Complete source-supported exercises, deterministic coding tasks, and migration tasks using C++ primarily and Python as a supplement;
5. Check the evidence, time limit, verification method, backlog and limitations of each capability scope;
6. Export local capability files for your own review or submit them to external real-person review;
7. See trends for attempts, errors, runner verification, delayed retests, and evidence expiration, but not fake mastery percentages;
8. Continue to use the confirmed fixed review strategy when data is insufficient, while having candidate adaptive models evaluated only in shadow mode.

### 3.2 Project goals

- Universal learning engines must not hard-code algorithm units or capability IDs;
- New skill pack versions must not modify `0.1.0`, `0.2.0`, `0.2.1` or `0.2.2`;
- All new abilities, units, activities, questions, Runner tasks, scales, and sources must enter a versioned contract;
- Diagnostic topic selection and stopping decisions must be replayed deterministically and reasons preserved;
- Evidence aggregation must be calculated based on precise skill versions, competency ranges, verification methods, and timeliness;
- The historical records will continue to be readable and will not be automatically migrated, downgraded or improved due to the release of new versions;
- Local and CI continue to call the same set of warehouse commands;
- No added external calls, cloud resources or ongoing costs.

## 4. Non-target

Milestone 8 specifically does not include:

- OpenAI, DeepSeek, Moonshot AI, or other real AI learning conversations;
- Import PDF, Word, web pages, videos or any local path of the user;
- AI automatically generates and directly publishes courses, exercises, answers or ability dependencies;
- Rich text block editor, real-time collaboration, classes, organizations, multi-tenancy and complex RBAC;
- Automatic certificates, rankings, forums, social, payment, course sales or SEO;
- LTI, SCORM, xAPI or external LMS integration;
- Automatic delivery, contact, posting, contracting, transaction or other external actions;
- Automatically enable order taking or productization experiments;
- Open Internet access, open registration, domain name purchase, expansion or new paid resources;
- Directly declare mastery through browsing time, task completion, single test, AI evaluation or self-evaluation;
- Pseudo-accurate indicators such as "memory rate" and "mastery probability" are displayed to the user before calibration.

## 5. Recommended common backbone scope

The shared curriculum should cover the bases shared by the four future branches to avoid duplication of teaching in Engineering, Interview, Competition and Theory branches. It is recommended that the following twelve competency areas be established; the exact number of units and question sizes are confirmed in 8A:

| competency domain | minimum range | representative observable evidence |
| --- | --- | --- |
| P: Basics of dual language programming | C++ basics, STL, Python containers, functions, input and output, bounds and complexity differences | Dual-language applet, boundary testing, implementation difference explanation |
| M: Essential Mathematics and Logic | Propositional logic, sets, functions, induction, summation, logarithms, basic combinations and probability | Applications in deterministic questions, derivation steps, and algorithm analysis |
| A: Algorithm analysis and correctness | Asymptotic analysis, worst/average cases, loop invariants, inductive proofs, time and space | Complexity derivation, counterexamples, correctness explanation |
| L: linear structure | Array, linked list, stack, queue, deque | Structure selection, Runner implementation, migration tasks |
| H: Hashes and Sets | Hash tables, collisions, loads, sets and map semantics | Solution selection, implementation, complexity condition description |
| S: Search and sort | Binary division, basic sorting, comparison sorting, stability, lower bound intuition | Runner tests, sorted selection, and counterexamples |
| R: Recursion and divide and conquer | Recursive state, recursion, divide and conquer design, stack risk | Recursive/iterative implementation, recursive analysis, boundary processing |
| T: Tree and Heap | Binary tree, traversal, BST, heap, priority queue | Traversal and heap operations, structural invariants explanation |
| G: Graph Basics | Applicable conditions for representation, BFS, DFS, topology, shortest path and minimum spanning tree | Graph modeling, Runner implementation, algorithm selection |
| Y: Greedy | Greedy choice, commutative argument, counterexample | Correctness Argument and Failure Strategy Correction |
| D: dynamic programming | State, transition, boundary, sequence, space optimization | State design, dual language implementation, migration tasks |
| Q: Integrated modeling and quality | Problem modeling, testing, debugging, performance measurement, code readability | Comprehensive works, variant tasks, external real-person scales |

Scope control rules:

- Each domain only teaches content common to the four branches; advanced competition skills, engineering frameworks, interview routines and theoretical deepening are left in the branches;
- Mathematics is only supplemented according to algorithm needs and does not establish a complete mathematics curriculum that is divorced from tasks;
- Each competency domain contains at least learning, active retrieval, deterministic practice, transfer or production, error correction, and delayed maintenance paths;
- Not every free text can be automatically determined. Only deterministic structures, locked Runners or managed real-person reviews can produce corresponding `supported`, `verified` or `retained` evidence;
- Branch unlocking must rely on clear ability ranges and stage access control, and cannot rely on total progress percentage.

## 6. Skill pack and version strategy

### 6.1 Recommended solutions

It is recommended that the extended common backbone be released as a `algorithm@0.3.0` draft, as it is not a small-scale source fix for `0.2.2`, but a significant extension of the scope of competency mapping, diagnostics, curriculum, assessment, and learning execution.

`0.3.0` is still a draft and does not automatically mean official, complete or verified due to version number changes. It is up to the project owner to decide whether to switch new diagnostic, planning and learning portals to this version only after the Section 15 completion criteria are met.

### 6.2 History processing

- `0.1.0` to `0.2.2` keep bytes and digests immutable;
- Existing diagnosis, planning, learning, evidence, experimentation and market research continue to be bound to the original precise version;
- `0.2.2` Started or completed learning executions are not automatically migrated;
- The user must re-diagnose when selecting `0.3.0`;
- The history of the old version will continue to be readable and will not become incorrect or invalid due to the emergence of the new version;
- If you need to reuse old plans or evidence, you can only display its version, time and restrictions according to existing rules, and cannot copy it into a new version of evidence;
- `0.3.0` is locked immediately after being referenced by the persistent record for the first time, and subsequent content changes are released to `0.3.1` or higher.

### 6.3 Content source

- Each competency domain has at least one authoritative or high-quality source that directly supports the teaching conclusion;
- For language semantics, primary sources such as Python, ISO C++ or implementation documents are preferred;
- Algorithm teaching can use open university courses, open versions of official textbooks, standards organizations and high-quality academic materials;
- cppreference continues to be marked as a community-maintained reference and cannot be rewritten as an official standard;
- Similar projects on GitHub can only provide product methods and cannot replace the source of algorithmic content;
- Do not copy candidate program courses, questions, answers, tests, design assets or code;
- Source changes will still generate pending differences, and locked skill packages cannot be modified in place.

## 7. 8A–8G stage split

Each stage must be confirmed individually. Completion of the previous phase does not automatically authorize the subsequent phase.

| stage | Name | main deliverables | Main access control |
| --- | --- | --- | --- |
| 8A | Capability Maps and Content Specifications | Twelve domain capability map, pre-dependencies, source matrix, activity/evidence coverage matrix, question volume and time budget, version and migration decisions | Only design, contract draft and offline verification will be done; no new entries will be released. |
| 8B | Skill Packs and Content Base | New skills package draft, common schema, source catalog, diagnostic question bank, learning units, scales and governance checks | Do not modify historical versions; all content sources are traceable; no external AI is called |
| 8C | Deterministic Adaptive Diagnostics | Question metadata, question selector, stopper, explanation audit, recovery and fixed sequence rollback | Same state must replay same decision; no model memory; future dates and corrupted states rejected |
| 8D | Common backbone learning and execution | Daily tasks, deterministic exercises, bilingual runners, bug fixes, migrations, artifacts, stage checks, and branch gatekeeping | By default, it does not exceed about two hours in a single day; the Runner safety boundary and evidence boundary are not reduced. |
| 8E | Competency Profiles and Calibration Basics | Local competency profile, JSON/CSV/Print view, learning effect analysis, review candidate shadow assessment | No automatic certificates are issued; no public sharing; candidate models do not affect tasks, evidence, or user conclusions |
| 8F | Issues feedback and release preparation | Issue Forms, pinned guides, managed tags, desensitized diagnostic previews, repeat/triage/validation processes, and private security portals | No automatic submission or upload; sensitive text is not allowed to enter Issues; remote writing operations must be confirmed separately |
| 8G | Complete acceptance and entry decisions | Migration/rollback, historical compatibility, content sampling, desktop/mobile E2E, full release access control, real runner re-inspection and owner acceptance | After passing, it is still up to the project owner to decide whether to open the new `0.3.0` entrance and close the old entrance. |

## 8. 8A: Capability map and content specifications

8A is the only stage of the eighth milestone that can be formulated in advance without touching production operation capabilities. Suggested delivery:

1. Capability ID, definition, pre-dependency and non-inclusion scope of the twelve capability domains;
2. Diagnostic signals, remediation rules, and continuation learning thresholds for each competency area;
3. Learning units, activity types, sources, completion standards and evidence dimension coverage matrix;
4. List of implementation differences between C++ and Python and the scope in which Runner must be used;
5. About two hours of task splitting rules, overdue and dynamic rescheduling rules every day;
6. Stage checkpoints and four branches to unlock the range of abilities required;
7. Content size budget to prevent a skill package version from being too large to be reviewed;
8. Random review plan for content accuracy, item ambiguity, Runner test and scale;
9. `algorithm@0.3.0` Differential design of manifest, schema and historical migration;
10. Implementation volume, risks, costs, and discontinuation conditions for 8B–8G.

8A Do not create real learning records, do not switch the default entrance, do not modify the database, do not call external AI, do not install new dependencies, and cannot interpret the "design completion" of the competency map as the course content has been completed.

8A `docs/architecture/milestone-8a-learning-core-spec.md` and machine-checkable `docs/architecture/milestone-8a-spec.json` have been formed. Precise capability IDs, pre-maps, units, budgets, diagnostic signals, source matrices, and deferred tasks are true to machine specifications for 8A; candidate sources must still be individually authorized and re-verified before 8B implementation.

## 9. 8B: Skill Pack and Content Base

8B After obtaining separate authorization, create a new draft skill package that is unexecutable or has no open entrance according to the confirmed specifications of 8A:

1. Add common contracts for capability nodes, pre-dependencies, diagnostic question metadata and activity coverage;
2. Create `algorithm@0.3.0` directory, manifest, source directory, diagnostic question bank, learning unit, assessment, scale and Runner task definition;
3. Write and review in batches according to 8A's content budget, but do not allow actual diagnostic, planning, or learning records to reference that version until the content is complete and locked;
4. Establish source, active extraction, deterministic practice, error correction and delay maintenance paths for the twelve domains respectively;
5. Fixed runtimes, precise image summaries, test sets, and capability scope for the C++ and Python tasks that need to be performed;
6. Added content coverage, dependency graph, question ambiguity, answer consistency, Runner contract and algorithm hard-coding checks;
7. The default entry continues to point to the currently allowed version, and `0.3.0` will not be automatically opened after 8B is completed;
8. Do not copy courses, questions, answers, tests, or code from GitHub candidate projects.

Content structure verification can only prove that the managed document complies with the contract, but cannot prove that the free text teaching explanations are all correct. 8B The results of source review and content review must be recorded. Content that has not yet been reviewed remains clearly to be processed and cannot be covered by the success of the governance inspection.

## 10. 8C: Deterministic adaptive diagnostic design

### 10.1 Question metadata

Each diagnostic question records at least:

- Accurate skill package version and question version;
- Capability scope and prerequisite capabilities;
- Difficulty levels and question types;
- Observable signals and their evidentiary limits;
- How to update the status of correct, wrong, skipped, uncertain and corrected respectively;
- Explainable reasons for choosing this question;
- Sources, answers, feedback and ambiguity review status;
- Whether it is allowed as a basis for early stopping.

### 10.2 Topic selection rules

The first version recommends a deterministic rules engine instead of an LLM:

1. Ask first the programming, math, and complexity questions that will block most subsequent domains;
2. When the status of a certain ability is uncertain, give priority to questions that can distinguish between “remedial” and “continuable”;
3. Competencies that have been confirmed by sufficient independent signals are not asked repeatedly;
4. After the user corrects the answer, recalculate from the affected capabilities and all downstream dependencies;
5. Skipping and uncertainty cannot be regarded as errors, but `inconclusive` or supplementary questions will be retained;
6. Stop when the time or question limit is reached, and clearly show which abilities are still unable to be judged;
7. Rules cannot choose to safely return to a managed fixed sequence on the next question, do not guess or call external models.

### 10.3 Stop conditions

It can only be ended if one of the following conditions is met at the same time:

- All portal required capabilities have been classified as `ready`, `remediation_required`, or explicitly `inconclusive`;
- The time or question limit confirmed by the project owner is reached;
- The user actively terminates;
- The session timed out or a fatal exception occurred.

Diagnostic output can only represent "available signals for current path decisions" and cannot produce `verified`, `retained` or overall mastery.

## 11. 8D: Learning Execution and Branch Access Control

### 11.1 Daily tasks

- The default task budget is approximately 120 minutes;
- When actual completion is less than planned, unfinished tasks can be additionally postponed and reordered, and the extension will not be recorded as a capability failure;
- The daily priorities are expiry retention, failure correction, current front-end capabilities, and normal new content;
- Do not stack multiple new domains with high cognitive load on the same day;
- Users can pause, end or select historical accurate planning, the history and reasons must be retained.

### 11.2 Activities and Evidence

| Activities | minimum completion rule | highest automatic evidence that can be produced |
| --- | --- | --- |
| Read or present | User confirmation | No evidence of correctness is generated by confirmation |
| Certainty choice/structural questions | Precise rules pass or managed error correction pass | `supported`, only within the scope of question ability |
| C++/Python code | Locked Runner and full deterministic test passes | `verified`, only within the mission operation range |
| Explanation, proof, transfer, work text | You can continue after the structure is valid | You cannot claim that the content is correct without real human review. |
| Managed external human review | Current scales, scopes, relationships, conclusions, and dates are valid | Form corresponding independent verification records according to existing policies |
| Delayed retest | Runner or managed review passed in the same scope and runtime boundary | `retained`, only within the corresponding ability range |

### 11.3 Branch unlocking

8D only establishes branch access control and accurate entrances, and does not require the completion of the four branch contents within the eighth milestone. The branch entrance must:

- Show the required common backbone capability range;
- Separately display existing evidence, expired evidence, pending review and missing capabilities;
- All capabilities are not required to be at the same level of evidence, but the rules must be versioned and interpretable;
- User capabilities cannot be unlocked due to a successful infrastructure runner probe;
- It cannot be automatically unlocked due to the overall learning execution of `completed`;
- When the user does not select employment, competition, theory or engineering goals, the branch will not be selected for the user by default.

## 12. 8E: Competency Profile, Analysis and Review Shadow Assessment

### 12.1 Scoped capability profile

Suggested competency profiles include:

- Skill, exact version, ability range, and human-readable name;
- Evidence dimensions, levels, generation methods, dates, validity periods and verifier types;
- Runner protocol, runtime version, and image summary, but not user keys or sensitive bodies;
- Associated tasks, test coverage, debugging, migration, artifacts, and delayed retesting;
- Labor, hold, source and version backlog;
- “What can be proven” and “what cannot be proven”;
- JSON, CSV and local print view export.

"Algorithm Master", "Full Mastery" or automatic certificates may not be generated without scope and restrictions. Public links are not created by default.

### 12.2 Learning effect analysis

Allowed to display:

- The number of attempts, successes, failures, uncertainties, and corrections for each ability area;
- The time from first learning to deterministic passing, from failure to corrected passing;
- Delayed retests for due, overdue, passed and failed tests;
- Changes in level of evidence, timeliness, and reasons for blocking;
- The deviation between planned tasks and actual completion is used for rescheduling rather than punishment.

Do not display or infer:

- Use page dwell time, clicks or content completion rate to calculate and grasp;
- There is no calibration basis for learning efficiency rankings, intelligence scores, or success probabilities;
- Use income, job search results or external actions to infer mastery;
- Silently merge records into a percentage with cross-skill or cross-version records.

### 12.3 Review of Candidate Shadow Assessments

The eighth milestone recommends only shadow assessment:

- Confirmed fixed `1、2、4、7、15` day policy continues to dictate real missions;
- The candidate model reads minimal local review results and outputs internal predictions that do not affect the task and evidence;
- The user interface does not display uncalibrated memory probabilities;
- Pre-define comparison metrics, minimum samples, cold start, missing data and failure fallback;
- Candidate models, parameters, input fields and code versions are all locked;
- When the sample is insufficient, the conclusion is fixed to `insufficient_data`;
- Future skill pack versions will not be able to switch strategies until the offline calibration report is completed and new authorization from the project owner is obtained.

## 13. 8F: GitHub Issues Feedback and Release Preparation

8F refers to the low-friction feedback method of `xingkongliang/skills-manager@8f34bf1`, but is redesigned according to Yunyixue's evidence, privacy, authorization and single-user boundaries. See `docs/research/github-issues-workflow.md` for detailed verification.

### 13.1 Submission entrance

Three GitHub Issue Forms are recommended:

| Type | Required key points | automatic labeling |
| --- | --- | --- |
| Defect report | What happened, desired behavior, minimum recurrence, impact, version, desensitization diagnosis | `type:bug`、`status:needs-triage` |
| Features or improvements | Problem to be solved, desired behavior, why it is needed now, boundary conflicts, acceptance criteria | `type:enhancement`、`status:needs-triage` |
| Content or evidence issues | Exact skill version, ability/activity/source ID, question type, minimum evidence, expected handling | `type:content`、`status:needs-triage` |

Empty Issues are closed by default. Security issues must not create a public issue and should be directed to GitHub Private Vulnerability Reporting by `SECURITY.md`. The single-user stage does not require opening Discussions; if you are not sure whether it is a bug, you can still submit it and change the type after triage.

### 13.2 Four-step process within the application

```text
设置 → 系统状态 → 报告问题
  → 本地生成允许列表诊断
  → 用户预览、删除可选字段并确认复制
  → 打开预填 GitHub Issue，由用户自行检查和提交
```

The system may not automatically create, submit, comment on or upload Issues. Opening the browser is an external action explicitly triggered by the user; on failure, only local copyable text is retained and no silent retry is performed.

### 13.3 Diagnosing allowed lists and prohibited content

Allowed fields only include app version/commit, non-identifying system summary, web/API health, database schema revision, page route, action type, exact skill pack version, runner protocol/runtime/enabled state, feature switch state, request audit ID, reason code, time, and managed structured event name.

The following content is not allowed in Issues, screenshots, clipboard diagnostics or attachments:

- Credentials, username, email, Microsoft/GitHub/Tailscale identity, private IP/URL, and any local path;
- Diagnostic answers, learning answers, code, artifacts, transfer tasks, body of evidence, and human review of sensitive materials;
- AI prompts/responses, market excerpts, revenue amounts, contracts, billing and banking materials;
- SQLite data, backup keys, raw logs, crash memory dumps, and infrastructure secrets.

The first version does not provide complete log zip upload. The diagnosis must be fully previewed before being sent out, and the user can delete all optional fields; turning off external sending does not prevent the generation of local diagnoses, but it must not bypass the user's choice to open or submit the GitHub page.

### 13.4 Tags, Milestones and Lifecycle

Managed tags contain at least type, status, priority, zone, and `known-issue`, `duplicate`, `regression`. Label semantics and colors need to be recorded in versions to avoid drift such as mislabeling function requests as bugs in reference project samples.

```text
needs-triage
  → needs-info / duplicate / rejected-with-reason
  → accepted
  → blocked / in-progress
  → needs-verification
  → closed
  → regression 时 reopen
```

- Search title, reason code, and capability/activity ID before submission;
- Duplicate issues are associated with the original Issue and the context is not lost through reconstruction;
- `needs-info` If there is no supplement for 14 days, it can be closed manually and reserved for reopening; the first version will not be closed automatically at a scheduled time;
- Accepted implementation issues must be bound to a GitHub Milestone, `TODO.md` number, and precise stage;
- `accepted` does not equal implementation authorization, and GitHub Issues cannot expand the scope of `AGENTS.md` or `TODO.md`;
- PR can use `Closes #...`, but there must be testing, acceptance evidence and restrictions before merging;
- When the defect reoccurs, priority is given to reopening and marking `regression`.

### 13.5 8F Deliverables

- Three Issue Forms and the configuration of closing the blank Issue;
- `SECURITY.md` and private security reporting portal;
- A bilingual guide on "How to submit high-quality questions" in Chinese and English;
- Managed tag dictionary, GitHub Milestone and TODO mapping rules;
- Desensitization diagnosis that can be previewed, deleted, and only copied but not submitted within the application;
- Three automated process tests for bugs, functions, and content/evidence;
- Duplicate, needs-info, reopen, PR closing and release validation rules;
- Negative tests and key scans that prove diagnostics do not contain prohibited fields.

Creating remote tags, GitHub Milestones, pinning Issues, turning on Private Vulnerability Reporting, or submitting real test Issues are all external write operations. The 8F code authorization itself does not automatically authorize these actions and must be explicitly confirmed again when implemented.

## 14. Data, APIs and Security Boundaries

### 14.1 New data that may be needed

8A Design first and not migrate immediately:

- Versioned capability nodes and dependency edges;
- Diagnose question metadata, selection decisions and stop decisions;
- Capability range status and its raw signal;
- Reasons for task rescheduling;
- Capability profile export event;
- Review shadow prediction and offline evaluation results;
- Reporting problem diagnosis generates textless audit events with user replication confirmation.

All decisions and revisions remain appended. Deleting the capability profile export file does not delete the original audit and evidence records within the product.

### 14.2 Privacy and external calls

- The eighth milestone only processes local existing data and warehouse managed content by default;
- Do not send diagnostic answers, code, work, evidence or review results to external AI or remote sources;
- Do not read any local path of the user;
- Exports are explicitly triggered by the user and are saved by default in a user-selected location;
- Amounts, credentials, market excerpts and irrelevant conversations are not allowed into the capability profile;
- Logging continues to be minimal, with no logging of user code, free text bodies, or keys;
- GitHub Issue diagnosis can only be previewed and copied by users, and attachments are not automatically sent or uploaded.

### 14.3 Runner

- Continue to use Runner `1.1.0` unless 8A certifies that a new protocol must be released;
- It is forbidden to pull the image during the exercise, and the runtime and image lock precise summary;
- Disconnected, non-root, read-only root, restricted temporary file system, no capabilities, privilege escalation prohibited, and default seccomp remain unchanged;
- Do not mount Docker Socket, database, credentials, warehouse or any user path;
- New tasks must verify UTF-8 byte caps, full test set, output truncation, resource limits, and sanitization;
- Cloud infrastructure probes continue to not be used as personal evidence of users.

## 15. Completion standards

### 15.1 8A completed

- The capability map, pre-dependencies, sources, activities, evidence and duration coverage matrix are complete;
- There is no duplication of teaching in the twelve domain ranges and four branch boundaries;
- `algorithm@0.3.0` The differences between `algorithm@0.3.0` and historical versions, migration and rollback plans are clear;
- Adaptive diagnostics, capability profiles, analytics and shadow assessment protocols form testable specifications;
- 8B–8G Effort, risk, expense, and stopping conditions documented;
- 8B cannot be authorized until the project owner confirms all Section 16 decisions.

### 15.2 8B–8F stages completed

- Corresponding contracts, migrations, services, APIs, interfaces, governance and negative tests are complete;
- New skills pack content features sources, completion criteria, scope of evidence, and immutable summaries;
- There is no regression of algorithm IDs being hardcoded into a common engine;
- Historical versions and history remain readable and are not automatically migrated;
- No external calls, new charges, public actions, or unauthorized cloud changes were incurred;
- Completion only indicates delivery of that phase and does not automatically authorize the next phase.

8F must also prove that template fields, diagnostic previews, prohibited field scans, duplicate associations, and state transfers comply with Section 13; without remote write authorization, you can use local fixtures and test warehouse contracts to complete code acceptance, but you cannot write simulation results as if the remote GitHub settings have taken effect.

### 15.3 8G completed

- All managed content, dependency graphs, sources, evaluations, scales and Runner task governance checks of the new version pass;
- Diagnostic selection and stop decisions can be replayed deterministically, with fixed sequence fallback in effect;
- Common backbone representative paths complete E2E on desktop and mobile;
- Real Runner security/resource matrix re-passing in local and authorized environments with zero project container residue;
- The ability file export does not contain keys, amounts, irrelevant text or pseudo-mastery conclusions;
- Shadow evaluation does not affect the real task, evidence, or interface conclusions;
- Issues diagnosis does not contain study text, code, credentials, income, private address or any local path;
- Database upgrade, downgrade, backup recovery and historical compatibility verification passed;
- Full `release-readiness`, production build, contract drift-free and secret scan passed;
- The project owner completes real-use acceptance and decides whether to switch the default entrance;
- Portal switching does not automatically close old versions that still need to be serviced by historical references.

2026-09-01 Technical acceptance has met the current 8G inspection items except "Remote Source Substantial Review" and "Project Owner Entry Decision". For detailed evidence, see `milestone-8g-validation.md`. Because `M8B-002` was not authorized and not executed, the current recommendation is to keep `algorithm@0.3.0` closed; this recommendation does not interpret technical access success as a source conclusion or entry authorization.

## 16. Project owner determines status

| No. | Status | decide | Plan or unconfirmed status |
| --- | --- | --- | --- |
| M8-D01 | Confirmed | Eighth Milestone Theme | Only "complete the algorithm learning kernel" and maintain the feedback closed loop; P1 knowledge workbench and real AI will be left to subsequent independent milestones |
| M8-D02 | Confirmed | common backbone scope | Using the twelve competency domains in Section 5, 8A then determines the units and question volume |
| M8-D03 | Confirmed (agent review) | New skill pack version | New `algorithm@0.3.0` draft; still 8A boundary without creating or switching portals |
| M8-D04 | Confirmed (agent review) | historical migration | Old versions, records and original evidence versions are retained; select 0.3.0 to re-diagnose and not migrate evidence |
| M8-D05 | Confirmed (agent review) | adaptive diagnostics | Fully deterministic, interpretable, replayable, external AI is 0, exception fallback managed fixed sequence |
| M8-D06 | Confirmed (agent review) | Review strategies | Fixed `1、2、4、7、15` day policy continues to be authoritative; candidates only do shadow evaluations that do not affect tasks or evidence |
| M8-D07 | Confirmed (agent review) | language strategy | C++ is mainly used, Python is supplemented, common concepts are compared in two languages, and key operations are verified by Runner respectively. |
| M8-D08 | Confirmed (agent review) | Competency Profile | Local JSON, CSV, and print views; no certificates are issued, no disclosure is made by default, and no sensitive text is leaked |
| M8-D09 | Confirmed | Branch processing | Only establish accurate access control and entrance, and do not complete the four-branch course at the eighth milestone; the four branches will be established as follow-up independent to-do projects one by one. |
| M8-D10 | Confirmed | external capabilities | Real AI, file import, full rich text, user-installable universal plug-ins, paid and public features all excluded; internal managed modular adapters retained, deferrals entered `TODO.md` |
| M8-D11 | Completed | Implement baseline | `main@90e16e2` merged push CI `32806434805` with 22 successes in total; 8B built independent branches from this precise mainline |
| M8-D12 | Confirmed (agent review) | Authorization method | Only 8A is authorized; 8B–8G continue to be authorized individually in phases |
| M8-D13 | Confirmed (agent review) | Issues process | Three Issue Forms, closing blank issues, pinned guides, managed tags and TODO/Milestone mapping |
| M8-D14 | Confirmed (agent review) | Issues Privacy and External Actions | Only previewable text within the allowed list is generated. Complete log attachments are not supported and are not automatically submitted; remote writing operations must be confirmed separately. |
| M8-D15 | Confirmed (agent review) | Online rhythm | Local development preview after 8D, local owner beta after 8E, separately authorized Tailnet private candidate after 8G; public launch with separate access control |

## 17. Implementation sequence and stopping conditions

Recommended order:

```text
M8-D01…D15 已确认
  → 8A 能力图与规格（已完成）
  → 另行授权 8B
  → 8B 技能包与内容底座
  → 8C 确定性自适应诊断
  → 8D 共同主干学习执行
  → 8E 能力档案与校准基础
  → 8F Issues 反馈与发布准备
  → 8G 完整验收与入口决定
```

The current phase should be stopped and reported if any of the following situations occur:

- Required Python dependencies Python 3.14.3 is not supported;
- Node.js 24, pnpm, uv or Runner security baseline changes required;
- Discover that external AI, remote sources, or new paid resources must be called upon to continue;
- New content lacks acceptable sources or unclear license boundaries;
- General-purpose engines have to hard-code algorithmic capabilities;
- It is necessary to modify the bytes or summary of the referenced skill package;
- Historical records cannot be retained losslessly or database migration cannot be rolled back reliably;
- Adaptive rules cannot be interpreted or replayed deterministically;
- The candidate review model has insufficient samples, cannot be estimated, or fails to calibrate;
- Capability files can reveal sensitive text, credentials, amounts, or produce misleading conclusions;
- Issues diagnosis, screenshots or attachments will reveal the study text, code, credentials, private address, amount or local path;
- Need to create remote tags, Milestones, Issues, comments or modify GitHub repository settings without confirmation;
- Real Runner safety matrix, resource margin, container cleanup or rollback capabilities fail.

## 18. Online suggestions

### 18.1 Current status

Yunyixue has completed the private launch of 6D single-user Tailnet. The current "go live" is not to deploy servers from scratch, but to decide when to let the new learning kernel of the eighth milestone enter the local real data, private cloud candidate and default entry. Public Internet services remain unlicensed.

### 18.2 The eighth milestone is enabled in layers

| Hierarchy | earliest condition | Allowable range | not allowed |
| --- | --- | --- | --- |
| Local development preview | 8D orientation test passed | Synthetic data, temporary databases, representative diagnostics, and Runner processes | Real history migration, cloud deployment, default entrance switching |
| Local Owner Beta | 8E Complete local `release-readiness`, backup recovery and history compatibility passed | Native copy, clear Beta marking, manual user selection `0.3.0` | Automatic migration, closing old versions, affecting cloud live data |
| Tailnet private candidate | 8F completed and 8G online pre-inspection passed; additional deployment authorization obtained | Single account whitelist, function switch is turned off by default, encrypted backup, rollback candidate | Public access, scaling, real AI, email or access from unauthorized sources |
| private default version | Candidate Observation and Acceptance Passed; Project Owner Explicitly Confirms | Switch the new diagnosis/planning/learning portal to `0.3.0`, and the old version will continue to serve the history | Interpret switching as user control or public release |

It is recommended that private candidates be observed for at least 14 days and truly cover: one complete diagnosis, one plan save, at least two capability areas, one C++ and one Python Runner, one post-failure correction, one delayed retest, one capability profile export, and an Issue process from reporting to verification closure. It cannot pass just by "running for 14 days" when the time is up but there is insufficient coverage; it cannot pass when the coverage is complete and there are P0 data, security, evidence or rollback issues.

### 18.3 Public launch

It is not recommended to go public directly at the end of the eighth milestone. Public launch requires at least a separate "Public Release Preparation" access control and confirmation:

- Product goals expand from a single owner to which users, whether registration is allowed and who is responsible for support;
- Identity, access control, Runner abuse prevention, quotas, current limiting and data isolation;
- Privacy Policy, Terms of Service, Content and Third-Party Licenses, Removal and Data Export;
- Security reporting, vulnerability response, logging, monitoring, backup and disaster recovery responsibilities;
- External AI, sources, mail and ongoing expense budgets, or clear continuation of closure;
- Maintenance capabilities and response rules for GitHub Issues/security reports;
- No unresolved P0/P1 data loss, security, misidentification, or rollback issues in private daily use for at least 30 days.

Therefore, the most appropriate rhythm is: after 8G, do a private candidate for 14 days before deciding whether to switch to the personal default version; the public launch is not bound to a certain date, nor does it happen automatically when the eighth milestone is completed.

## 19. Recommended boundaries with subsequent milestones

If the eighth milestone is completed, it can be discussed separately later:

- Milestone 9: Personal knowledge workbench, including managed notes, annotation, retrieval, content import research and knowledge graph display;
- Milestone 10: Real-life AI learning coaching, including vendor model validation, fees, privacy, session protocols, and content review;
- Algorithm branch milestones: the four branches of engineering, interview, competition and theory are released one by one and are not stacked at the same time;
- Evaluate PWA, educational standards, public sharing, or secondary skills only after a real need emerges.

These are boundary suggestions only and do not constitute authorization for the establishment and implementation of the ninth, tenth, or branch milestones.

## 20. Maintain records

- 2026-08-27: Developed the eighth milestone draft based on GitHub's gap analysis of similar projects; no modifications to skill packages, databases, APIs, dependencies, servers or external services.
- 2026-08-28: Added GitHub Issues feedback stage and hierarchical rollout suggestions for adapting `skills-manager`; no remote issues, tags, Milestones have been created, and GitHub settings or cloud deployment have not been modified.
- 2026-08-28: Project owner authorizes 8A and confirms M8-D01, D02, D09, D10. Real AI, personal knowledge workbench, file import, complete rich text, universal plug-in platform, four-branch courses and product expansion are all reserved as clear follow-up to-dos; 8A will not be started and 8B–8G will not be implemented until the remaining decisions are confirmed.
- 2026-08-28: The project owner authorizes its agent to review the remaining decisions and implement 8A directly. M8-D03–D08, D11–D15 have been confirmed according to the principles of historical immutability, non-elevation of evidence, zero external costs and rollback; forming a machine specification of 12 domains, 46 capabilities, 34 units, 4,740 minutes of content budget, offline verifier, contract differences and deferred task list. No 0.3.0 skill packs, database migrations, APIs, dependencies, entry points, external calls, or remote GitHub write operations have been created.
- 2026-08-29: After the merge of `main@90e16e2` and merged push CI `32806434805`, a total of 22 items were successful, and the project owner authorized 8B. Only building independent branches from the mainline and implementing 8B content base are unlocked; 8C–8G, portal switching, external calls, cloud changes, and GitHub remote write operations are still not authorized.
- 2026-08-29: 8B The static draft of `algorithm@0.3.0` that has established a general contract and closed the entrance; the remote source substantive review, the mandatory second review and the real Runner full recheck have not been executed due to boundaries and remain in TODO. Structural access control should not be interpreted as proof of correctness of all teaching content, operational evidence, or user mastery.
- 2026-08-29: 8B full local `release-readiness` successful, covering 121 backends, 1 skipped as expected, 43 frontends, production build, 22 E2Es, contract parity and secret scan; this result does not lift the above backlog or 8C gate.
- 2026-08-29: Project owner individually authorizes 8C. Independent branches implement fully deterministic adaptive topic selection, capability three-state, 36-question/50-minute stop, explain audit, corrective recalculation, process restart recovery, same state replay, managed fixed sequence rollback, and future/damaged state rejection; there is no opening 0.3.0, adding dependencies or migrations, calling external services, running real Runners, writing GitHub remote status, or changing the cloud. 8D–8G still require separate licensing.
- 2026-08-30: 8C full local `release-readiness` passed 126 backend, 1 skipped as expected, 43 frontend, production build, 22 E2E (6 skipped by range), contract parity and secret scan. After isolating E2E and using the production origin `/api` rewrite, WebKit repeatedly navigates through for a long time; this test fix does not change the production network or deployment configuration.
- 2026-09-01: Project owner separately authorizes 8G. Secondary content review, migration round trip, Issues privacy regression, real Runner ten-item matrix and 22 tasks/66 tests, official desktop/mobile/tablet/WebKit E2E and complete `release-readiness` all passed; two diagnostic content issues were corrected. The remote source substantive review is not authorized, and 0.3.0 continues to be closed, waiting for the final entry decision of the project owner; no real repository, remote GitHub, Tailnet candidate or cloud has been documented.
