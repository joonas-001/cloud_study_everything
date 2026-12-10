# Learning platform gap analysis

**English** · [简体中文](github-open-source-gap-analysis.md)

> Status: Research baseline, does not constitute implementation authorization
> Search date: 2026-08-27 (Asia/Shanghai)
> Yunyixue baseline: `codex/milestone-7f@fbda1d9`
> Scope of application: follow-up product planning, technology selection, competitive product tracking and upstream maintenance
> Not applicable to: revenue forecasting, licensing legal advice, unconfirmed code introduction or external service enablement

## 1. Summary of conclusions

There is no mature open source project found that also covers the complete closed loop of Yunyixue:

`诊断 → 版本化计划 → 学习执行 → 隔离练习 → 六维证据 → 延迟保持 → 目标与市场实验`

Existing projects often cover only part of them:

- LearnHouse and Open edX are good at course production, operation and platform expansion;
- Bloom, OpenTutor, and ChatTutor are good at AI tutoring, material import, or interactive presentation;
- Oppia specializes in interactive teaching with branching and instant feedback;
- freeCodeCamp, Exercism specializes in programming exercises, projects, and observables;
- Kolibri specializes in offline-first content distribution and operation in low-connection environments.

Yunyixue's current main advantage is not the amount of content or AI dialogue, but evidence boundaries, immutable skill packages, restricted Runners, privacy and cost gates, and single-user private deployment. The most obvious differences are:

1. The algorithm content is still sliced vertically, and has not yet formed a deep enough shared curriculum and four branches;
2. Diagnosis and review still use fixed rules, and a calibrated individual adaptive closed loop has not yet been formed;
3. Lack of mature content import, editing, note-taking, retrieval and knowledge organization workflows;
4. The first batch of real AI learning adapters have not yet entered a usable closed loop;
5. Strong evidence data has not yet formed a competency profile that is easy to understand, exportable, and available for real-person review;
6. There is a lack of long-term learning analysis, strategy calibration and upstream competitive product tracking mechanisms.

Multi-tenancy, payments, public communities, certificates, or SEO should not be prioritized going forward. These features do not match the current decisions of "project owner only, free verification, and completion must not be equated with mastery."

## 2. Research methods and boundaries

### 2.1 Sample selection

The samples are divided into four groups:

| Group | Choose purpose | Project |
| --- | --- | --- |
| Comprehensive learning platform | Compare course production, operations, analytics, and scaling capabilities | LearnHouse、Open edX、Kolibri |
| Adaptive or AI tutoring | Compare personalized explanations, material introduction and learning interaction | Bloom、OpenTutor、ChatTutor、Oppia |
| Proof of programming mastery | Compare exercises, projects, tests and presentation of results | freeCodeCamp、Exercism |
| Yun Yixue | as a baseline to be compared | This warehouse |

The search revealed a large number of low-star demo warehouses with names containing “AI personalized learning platform”. They often only have chat, course generation, or quiz pages, and lack ongoing maintenance, licensing, migration, testing, and evidence boundaries, and therefore do not serve as primary benchmarks. Warehouse popularity is only used to discover candidates and is not used as evidence of product quality or educational effectiveness.

### 2.2 Verification method

- Read the GitHub repository page, original README and LICENSE;
- Record the default branch, commit, and last commit date observable at the time of retrieval;
- Only the functions that are publicly stated to be supported are marked as "clearly available";
- “No evidence has been seen” does not mean that the project must not have the capability;
- No candidate project code is installed, run, copied or imported;
- The GitHub public API was subject to shared export flow restrictions at the time, and submission information was cross-checked through Git, GitHub submission pages, and read-only page mirrors. Dynamic numbers may change, so the number of stars is not written into the decision condition.

### 2.3 License boundaries

This repository's own code and documentation use PolyForm Noncommercial License 1.0.0. The licenses in the table below only represent the root-level declaration of the candidate repository and do not mean that all its content, dependencies, models, datasets, or enterprise functions are licensed under the same license.

Special attention:

- The AGPL project's network usage and derivative work obligations need to be evaluated individually and cannot be directly copied into this repository;
- The software and course content of freeCodeCamp are not under the same license boundary, and the course cannot be copied just because the code adopts BSD-3-Clause;
- Exercism's website warehouse clearly calls it an internal warehouse and does not encourage forking or reuse. No root-level open source license has been found, so it is only used as a reference for open source products and not as a source of reusable open source code.
- This article is not legal advice. Any code, design assets, courses or data still need to be verified on a file-by-file basis and confirmed by the project owner before being introduced.

## 3. Candidate Project List

### 3.1 The first level: closest to the current direction of Yun Yixue

| Project | Retrieval time baseline | Root level license | Comparable ability | Key differences from Yunyixue |
| --- | --- | --- | --- | --- |
| [LearnHouse](https://github.com/LearnHouse/learnhouse) | `dev@e103541`; last submitted 2026-08-24 | AGPL-3.0; Enterprise features licensed separately | Next.js + FastAPI; courses, block editor, assignments, discussions, analytics, AI, code execution in 30+ languages, certificates, self-hosted CLI, backups and diagnostics | The platform has far stronger production and operation capabilities; it is oriented to organizations and multiple users. The public statement does not demonstrate the Yunyi science-style evidence level, delay retention, immutable skill package and market experiment access control. |
| [OpenTutor](https://github.com/zijinz456/OpenTutor) | `main@baf2dc4`; last submitted 2026-08-25 | MIT | Local-first, self-hosted, PDF import, structured notes, flashcards, quizzes, AI tutor, FSRS, knowledge graph, cognitive load prompts; Next.js 16 + Python | The closed loop from materials to learning workspace is more complete; Yunyixue’s evidence audit, isolated code verification, source version lock and target experiment are more stringent |
| [Bloom](https://github.com/Li-Evan/Bloom) | `main@31718b9`; last submitted 2026-06-08 | MIT | Generate syllabus, teach lesson by lesson, adjust the next lesson after reading comments and feedback, including evaluation and summary; Web uses React + FastAPI | AI personalized teaching path is more direct; public explanation does not demonstrate deterministic capability evidence, restricted Runner, content source governance and delayed maintenance access control |
| [Oppia](https://github.com/oppia/oppia) | `develop@cdb7bd0`; last submitted 2026-08-27 | Apache-2.0 | You can create and share interactive explorations, using branched conversations to simulate one-on-one tutoring, allowing learners to get feedback while doing it. | Interactive course creation and feedback models mature; not centered around external AI, personal skills evidence, or employment experimentation |

### 3.2 The second level: key capability benchmarks

| Project | Retrieval time baseline | Root level license | Comparable ability | Key differences from Yunyixue |
| --- | --- | --- | --- | --- |
| [freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp) | `main@6b17123`; last submitted 2026-08-27 | Software BSD-3-Clause; course has separate content boundaries | Large-scale structured programming courses, interactive exercises, workshops, labs, reviews, quiz, must-do projects, exams and certifications | The content scale, project chain and public results are much stronger; certification is mainly for course completion and examination, and is not equivalent to Yunyixue's fine-grained timeliness, independence and maintenance of evidence. |
| [Kolibri](https://github.com/learningequality/kolibri) | `develop@501ade7`; last submitted 2026-08-27 | MIT | Offline priority, self-hosting, teaching and content distribution for unstable network environments | Offline package, synchronization and deployment maturity are stronger; not AI individual planning, algorithm practice or monetization preparation system |
| [Open edX](https://github.com/openedx/edx-platform) | `master@bae59d9`; last submitted 2026-08-27 | AGPL-3.0, some files may be excepted | Mature LMS/CMS, micro front-end, plug-in hooks, LTI and other platform integration, course operation and large-scale deployment | The ecological, standard and operational capabilities are far stronger, but the complexity, multi-user assumptions and operation and maintenance costs are not suitable for direct transplantation to current single-user products. |
| [ChatTutor](https://github.com/HugeCatLab/ChatTutor) | `main@7d9e905`; last submitted 2026-01-09 | AGPL-3.0 | AI electronic whiteboard, mathematical canvas, mind map and multi-model configuration | STEM visualization is more interactive; not a complete diagnostic, curriculum, evidence and retention system |

### 3.3 Open source code but cannot be regarded as a reusable open source platform

| Project | Retrieval time baseline | Conclusion | Still worth watching |
| --- | --- | --- | --- |
| [Exercism website](https://github.com/exercism/website) and [C++ track](https://github.com/exercism/cpp) | Website `main@16bb79f`; last submitted 2026-08-21 | The website warehouse is clearly a public internal warehouse. PR is not accepted, local operation is not supported, and reuse is not encouraged. "You can see the source code" must not be mistakenly written as "reusable open source" | C++ track uses versioned canonical tests, example solutions, and topic metadata; the product also provides language tracks, automatic analysis, and instructor feedback, making it an important product reference for algorithm exercises and human review processes. |

## 4. Capability comparison matrix

Legend: `●` is clearly supported by public materials; `◐` is partially supported, has different goals, or is currently subject to access restrictions; `—` is not clearly evidenced by this verification material, and it cannot be concluded based on this that the project does not exist at all.

| Project | Local/self-hosted | AI personalization | Content production/import | Adaptive Diagnosis/Review | Executable programming exercises | Evidence of traceability | Source/content version management | Target/market closed loop |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Yun Yixue | ● | ◐ | ◐ | ◐ | ● | ● | ● | ◐ |
| LearnHouse | ● | ● | ● | ◐ | ● | ◐ | — | — |
| OpenTutor | ● | ● | ● | ● | — | ◐ | — | — |
| Bloom | ● | ● | ● | ● | — | ◐ | — | — |
| Oppia | ◐ | — | ● | ● | — | ◐ | — | — |
| freeCodeCamp | ◐ | — | ● | ◐ | ● | ● | ◐ | ◐ |
| Kolibri | ● | — | ● | — | — | ◐ | ◐ | — |
| Open edX | ● | ◐ | ● | ◐ | ◐ | ◐ | ◐ | — |
| ChatTutor | ● | ● | ◐ | ◐ | — | — | — | — |
| Exercism | ◐ | — | ● | ◐ | ● | ● | ● | ◐ |

The meanings of the four `◐` in Yunyixue table:

- AI personalization: Supplier profiles, privacy and session lock boundaries are in place, but the learning process is still dominated by local deterministic adapters;
- Content production: There is a versioned skill package and source directory, but content editing, file import, note-taking and retrieval capabilities are insufficient;
- Adaptive: diagnosis is a fixed question sequence, review is a `1、2、4、7、15` day fixed strategy;
- Target/Market: The framework and restricted employment experiments are implemented, but current evidence of real job search actions is still blocked, and real market model validation is also subject to fees, 30-day intervals, and sequential confirmations.

## 5. Yun Yixue’s current unique or more rigorous abilities

The following capabilities do not form the same complete portfolio in the public description of the candidate projects and should continue to be retained and not weakened in order to catch up with the number of features:

1. **Evidence Levels and Boundaries**: Readme, Structural Verification, Deterministic Runner, Human Reviewer, and Delayed Hold are not lumped together;
2. **Immutable Skill Pack**: Locks the manifest and managed content digest after the version is first referenced by the persistence record;
3. **Runner protocol anti-counterfeiting**: The server independently verifies the runtime, image, complete test, exit code, output and security statement, and does not trust the top layer `passed`;
4. **Conversation locking and outgoing minimization**: Supplier, model, and credential references are not switched silently within the conversation, and outgoing can be turned off;
5. **Fees and Stop Conditions**: Market research has daily, monthly, single budget, price change stop and prohibition of automatic recharge rules;
6. **Goals are not realized by default**: Users can choose pure learning, examination or customized goals, and are not forced to enter the employment or income path;
7. **Real action boundary**: The system only generates local materials and records the results of the user's manual execution externally;
8. **Single-user Private Deployment**: Tailscale, precise account whitelisting, encrypted backups, and remote Runner permission isolation have been proven in real life.

These capabilities are Yunyixue’s product moat and are also return conditions that must continue to be met when introducing AI, imported content or plug-ins in the future.

## 6. Gap List and Prioritization

Priority meaning:

- `P0`: The core closed loop that directly affects “whether you can truly learn the algorithm”;
- `P1`: Significantly improve daily efficiency and learning quality, but it should be promoted after the core closed loop is stabilized;
- `P2`: Valuable, but core resources should not be preempted in the current single-user stage;
- `不建议`: Conflicts with confirmed product direction, unless project owner changes decision later.

### 6.1 P0: Supplement the learning effect first, not the platform scale first

| No. | gap | Reference project | current facts | Suggested acceptance direction |
| --- | --- | --- | --- | --- |
| GAP-P0-01 | Insufficient depth and coverage of algorithmic content | freeCodeCamp、Exercism | `algorithm@0.2.2` is still a vertical slice of the shared curriculum entrance, and the four branches of engineering, interview, competition, and theory have not yet formed a complete path | First complete the common core capability map, sufficient deterministic exercises, migration tasks and stage access control, and then unlock each branch one by one; no copying of third-party course content is allowed |
| GAP-P0-02 | Diagnosis remains a fixed sequence | Oppia、Bloom、OpenTutor | Answer correction and remedial mapping are supported, but topics will not be dynamically selected based on information value or stopped early. | Versioned topic selection protocols, information gain or deterministic substitution rules, stopping conditions, explanation audits, fallback paths, and offline tests are all enabled before they are passed. |
| GAP-P0-03 | Review is still at fixed intervals | FSRS Orientation for OpenTutor | Currently fixed for `1、2、4、7、15` days; the warehouse has listed the adaptive forgetting model as pending confirmation | Accumulate real review data first, and then confirm the target recall rate, cold start, parameter update, calibration indicators, privacy and fallback; it cannot be directly claimed that FSRS is optimal for algorithm skills |
| GAP-P0-04 | Strong evidence, but insufficient user-facing explanation and migration value | freeCodeCamp、Exercism | There are six dimensions of evidence, timeliness, independence and blocking markers, but there is a lack of a unified scoped capability profile | Generate exportable Capability Scope—Task—Verifier—Runtime—Date—Limitations report; Certificate of Completion may not be used as a substitute for Maintenance or Overall Mastery |
| GAP-P0-05 | Lack of learning effect analysis and strategy calibration | Oppia, mature LMS | A large number of events and evidence have been saved, but they are mainly used for status access control. Trends, error patterns and strategy effect analysis have not yet been formed. | First define the indicators that are not exaggerated: attempts, corrections, intervals, retention, expiration and review status according to the scope of ability; it is forbidden to use the length of stay to pretend to be a learning effect |

### 6.2 P1: Complement the personal learning workbench

| No. | gap | Reference project | risk or gate | Suggested direction |
| --- | --- | --- | --- | --- |
| GAP-P1-01 | Missing material import and structured workspace | OpenTutor、LearnHouse | File content, copyright, malicious documents, prompt injection and source credibility | First do research on read-only restricted import: file type, size, parsing isolation, source records, content summary, manual confirmation and deletion; do not open any path for reading without authorization. |
| GAP-P1-02 | Missing block editing, notes, annotations, and full-text search | LearnHouse、Bloom | New dependencies, data migration, rich text security, and mobile complexity | Implement plain text/Markdown notes and managed retrieval first, then evaluate rich text collaborative editor; no real-time collaboration required in the single-user phase |
| GAP-P1-03 | Real AI learning and coaching has not yet closed the loop | Bloom、OpenTutor、ChatTutor | First model list, fees, privacy, vendor differences, session exceptions, and content correctness | Reuse existing supplier adapters and session locks, running one supplier/model at a time; AI can only suggest and explain, and cannot bypass deterministic or real-life evidence gates |
| GAP-P1-04 | Lack of knowledge graph navigation and pre-dependency visualization | OpenTutor、Exercism track | Automatic extraction may produce spurious dependencies | Taking the managed capability map in the skill package as the true value, the AI only generates candidates for review; showing "why learn this now" and blocking paths |
| GAP-P1-05 | Source changes cannot yet form a substantial impact analysis | Yun Yixue’s own 4A/5B boundary | Automatically rewriting content breaks immutable versions and historical traceability | Changes only enter pending differences; after manual acceptance, a new skill pack patch version is released, and the old plan impact scope and explicit migration selection are generated |
| GAP-P1-06 | Real person feedback entrance is weak | Exercise mentoring, Oppia community creation | Currently only the results of external human review are recorded; uploading sensitive certificates is not allowed | Prioritize improvements to managed scales, replicable review packages and results import, and do not build public communities; continue to prohibit sensitive attachments such as identity certificates |
| GAP-P1-07 | The self-hosted upgrade experience is still engineering-oriented | LearnHouse CLI、Kolibri | Auto-upgrades can break databases, skill pack locks, and rollback points | Add the "Check for Updates - Backup - Migration Drill - Manual Confirmation - Rollback" process to the existing launcher, preflight and encrypted backup, and do not perform silent upgrades. |

### 6.3 P2: Decide based on actual pain points of use

| No. | gap | Reference project | Why is it not the current priority? |
| --- | --- | --- | --- |
| GAP-P2-01 | Offline Web/PWA and offline synchronization | Kolibri | The current main scenario is private access to personal computers and Tailnet; first confirm the actual disconnection requirements and conflict handling rules |
| GAP-P2-02 | Education standards and plug-in ecology | Open edX | LTI, SCORM, xAPI, etc. mainly solve institutional system integration; currently there are no institutional customers or external LMS access control |
| GAP-P2-03 | Richer STEM canvases and visualizations | ChatTutor | Helps explain, but cannot replace algorithm exercises and evidence; prioritize reuse of lightweight, accessible code native illustrations |
| GAP-P2-04 | Public work page or verifiable sharing link | freeCodeCamp | Currently a private single-user system; sharing publicly introduces identity, revocation, privacy, and deployment boundaries |
| GAP-P2-05 | Multi-skill market and skill package ecology | Open edX、LearnHouse | It has been confirmed that the algorithm must be completed first and should not be expanded when the first technology is immature. |

### 6.4 Catch-up is currently not recommended

| Function | Main reference projects | Reasons for not recommending |
| --- | --- | --- |
| Multi-tenancy, classes, organizations and complex RBAC | LearnHouse、Open edX、Kolibri | Currently only used by the project owner, which will significantly increase permissions, migration and testing costs. |
| Payment, course sales and enterprise version functions | LearnHouse | Currently, verification is free and no paid functions are designed without authorization. |
| Automatically issue certificates | LearnHouse、freeCodeCamp | "Complete" cannot be packaged as "mastery"; if needed in the future, only proof with clear scope, date and evidence limits can be output |
| Public forums, leaderboards and social gamification | freeCodeCamp, Exercism, mature LMS | There are currently no community operation goals and will also introduce content governance, harassment, privacy and cheating risks |
| SEO, public landing pages and open registration | LearnHouse | Currently only Tailnet private access and precise single-account whitelisting are allowed |
| Direct access to any third-party plug-in or course package | Open edX Ecosystem | Third-party input is not trusted and may break licenses, content locks, runners, and egress boundaries |

## 7. Recommended subsequent update sequence

This section only gives the decision-making sequence and does not mean that code implementation has been authorized.

### Phase A: Learning Kernel Completeness

1. Release a new algorithm skill package version, expand the common backbone, and do not modify the referenced `0.2.2`;
2. Add certainty exercises, transfer tasks, error classification, and clear completion criteria for each competency area;
3. Establish a scoped competency profile and learning effect indicators;
4. Use real usage data to verify the shortcomings of the fixed review strategy, and then decide on the adaptive model.

### Phase B: Adaptive and AI Tutoring

1. First implement interpretable and reversible adaptive diagnosis;
2. Then connect to the confirmed real AI learning adapter;
3. AI output can only generate explanations, candidate plans, or content to be reviewed, but cannot directly improve the level of evidence;
4. Each call continues to perform minimum outbound shipments, cost estimates, step-by-step confirmations, and vendor/model lock-ins.

### Phase C: Personal Knowledge Workbench

1. Start with managed note taking, annotation and retrieval;
2. Then study file import and structured extraction;
3. Finally, evaluate knowledge graphs, rich text editing, and visual canvases;
4. Source, version, deletion and prompt injection protection are preserved at every step.

### Phase D: Extend interoperability as needed

Only after there are real cross-device, external LMS, work disclosure or second skill needs, evaluate PWA, education standards, sharing links and skill package ecology separately.

## 8. Continuous tracking and maintenance mechanism

### 8.1 Observation grouping

| Frequency | Project | Key observations |
| --- | --- | --- |
| Quick monthly check | LearnHouse、OpenTutor、Bloom、Oppia | Content workspace, AI coaching, adaptive paths, editors, learning analytics and deployment experience |
| Quarterly in-depth review | freeCodeCamp、Kolibri、Open edX | Course/Project Structure, Offline Capabilities, Standards, Plugins, Migration, Accessibility, and Operations at Scale |
| Quarterly reference checks | ChatTutor、Exercism | STEM interaction, language track, beta version, automatic analysis and real-person feedback; no direct reuse of website code |

Monthly checks only need to determine whether there are changes directly related to the current P0/P1 gap. Dependencies should not be upgraded or products changed in order to "stay in sync" when there are no relevant changes.

### 8.2 Fields that should be recorded for each review

| Field | Example or rule |
| --- | --- |
| `checked_at` | Use the full date for Asia/Shanghai |
| `repository` | Exactly `owner/repo`, follow the rename but keep the old name |
| `default_branch` | Don’t assume it must be `main` |
| `observed_commit` | Record full SHA; study text can display short SHA |
| `license_observed` | Exceptions for root-level licenses and content/enterprise functions; stop reuse evaluation when license changes |
| `maintenance_signal` | Recent commits, releases, archive status, and maintainer announcements are not judged by star alone. |
| `relevant_change` | Only changes related to the Yunyixue gap number are recorded |
| `evidence_url` | Stable links to README, documentation, release, PR or commit |
| `decision` | `watch`、`research`、`prototype_requested`、`rejected`、`adopted` |
| `reason` | Correspond to gaps, benefits, risks, dependencies, expenses and authorization status |

### 8.3 Gating before introducing any upstream implementation

1. Fixed precise commit or release, cannot rely on floating default branch;
2. Verify root and target file licenses, NOTICE, model/data licenses, and trademark restrictions;
3. Check for new dependencies, installation scripts, network access, telemetry, keys, and supply chain risks;
4. Description of which user data will be sent, saved and deleted;
5. Verify compatibility with Python 3.14.3, Node.js 24, pnpm, uv, and existing contracts;
6. Upstream code must not be allowed to enter the FastAPI process to execute user code or untrusted scorers;
7. Design migration, rollback, and historical content lock strategies;
8. Isolated prototypes or implementation branches are allowed to be established only after the scope is confirmed by the project owner;
9. Complete commensurate local inspections, desktop/mobile E2E, contract drift and sensitive information scanning;
10. Indicate the reasons for adoption, rejection, or continued observation in this maintenance record.

### 8.4 Recommended maintenance record format

```text
YYYY-MM-DD | owner/repo@commit | GAP-P?-?? | watch/research/rejected/adopted
变化：一句可核验事实
证据：稳定 URL
影响：对云奕学的收益、风险和是否需要新授权
```

## 9. Source of this baseline

The following links are the main basis for this judgment. Project features and licenses may change, and target submissions should be re-read when reviewing:

- LearnHouse: [Warehouse ](https://github.com/LearnHouse/learnhouse), [This submission ](https://github.com/LearnHouse/learnhouse/tree/e103541d01c341e8e08f13df0806878ed60c031c), [License ](https://github.com/LearnHouse/learnhouse/blob/dev/LICENSE)
- OpenTutor: [Warehouse ](https://github.com/zijinz456/OpenTutor), [This submission ](https://github.com/zijinz456/OpenTutor/tree/baf2dc4d22acb74f57c39b076fa98bbda813224c), [License ](https://github.com/zijinz456/OpenTutor/blob/main/LICENSE)
- Bloom: [Warehouse ](https://github.com/Li-Evan/Bloom), [This commit ](https://github.com/Li-Evan/Bloom/tree/31718b93f4142c5fef2e8f0a8645392d1c7c54e3), [License ](https://github.com/Li-Evan/Bloom/blob/main/LICENSE)
- Oppia: [Warehouse ](https://github.com/oppia/oppia), [This submission ](https://github.com/oppia/oppia/tree/cdb7bd010a026f473b40d6bca896e1ebb2e5ba2c), [License ](https://github.com/oppia/oppia/blob/develop/LICENSE)
- freeCodeCamp: [Warehouse ](https://github.com/freeCodeCamp/freeCodeCamp), [This submission ](https://github.com/freeCodeCamp/freeCodeCamp/tree/6b171230f95a377e3a9763c6d57dae5b17bb0bac), [License and content boundaries ](https://github.com/freeCodeCamp/freeCodeCamp/blob/main/LICENSE.md)
- Kolibri: [Warehouse ](https://github.com/learningequality/kolibri), [This submission ](https://github.com/learningequality/kolibri/tree/501ade7c351a24699fa2da6678580b258a40c2c3), [License ](https://github.com/learningequality/kolibri/blob/develop/LICENSE)
- Open edX: [Repository ](https://github.com/openedx/edx-platform), [This submission ](https://github.com/openedx/edx-platform/tree/bae59d903571d65cd4a72578030b4cf69a4e985b), [License ](https://github.com/openedx/edx-platform/blob/master/LICENSE)
- ChatTutor: [Warehouse ](https://github.com/HugeCatLab/ChatTutor), [This submission ](https://github.com/HugeCatLab/ChatTutor/tree/7d9e9052bc5abc5239f3a44f4754b3082f765317), [License ](https://github.com/HugeCatLab/ChatTutor/blob/main/LICENSE)
- Exercism: [Website warehouse and reuse warning ](https://github.com/exercism/website), [C++ track](https://github.com/exercism/cpp), [Official maintenance document ](https://github.com/exercism/docs)

## 10. Maintain records

- 2026-08-27: Established the first baseline of similar GitHub projects; completed verification of README, license, default branch or submission page for 8 open source samples and 1 open source code reference; no code, dependencies or external services were introduced.
