# Learning execution, practice, and evidence

**English** · [简体中文](learning-execution.md)

> Status: 4A Passed PR #2 Merged into `main@953d2d2`, merged remote CI passed
> Confirmation date: 2026-07-28
> Scope of application: local single-user verification, algorithm skill package `0.2.0` draft, restricted learning execution preview
> Not included: code execution, real AI evaluation, formal mastery conclusions, branch unlocking and monetization recommendations

## 1. Decision confirmed

The project owner has confirmed:

1. The fourth milestone is to implement 4A first; 4B has been independently confirmed and implemented on 2026-08-01;
2. Added `algorithm@0.2.0` draft and retained `algorithm@0.1.0`;
3. `0.1.0` has been referenced by diagnosis and planning preview, these historical references must not be changed through in-place modification;
4. `0.2.0` uses new diagnostics and does not migrate `0.1.0`'s answer; the main entrance is switched to `0.2.0`, `0.1.0` is only used as read-only history;
5. `0.2.0` Adds structured diagnostic signals to select deterministic rules to supplement basic activities; free text still does not automatically determine whether it is right or wrong;
6. 4A only collects limited or pending evidence, and cannot draw a conclusion that the current scope is overall up to standard;
7. 4A only completes a complete end-to-end slice of the shared curriculum entrance of the algorithm;
8. The first three entry units each include study and a representative exercise, comprehensive evidence examination responsible for interpretation, bilingual code text, transfer, error correction and short works;
9. 4A's small works only save structured instructions, reflections and code texts, and do not upload files or read arbitrary local paths;
10. The review strategy must first complete the research on authoritative sources before forming a versioned strategy; the first version does not allow custom review intervals;
11. There is at most one non-final state learning execution for each precise version of the skill package; enter after the initial content is completed
    `retention_pending`, you can enter `completed` only after completing the specified delayed retest;
12. The fourth milestone code implementation must wait for the third milestone Draft PR to be merged before starting from the updated
    `main` creates an implementation branch;
13. The third milestone remote CI has passed and progress documents can be synchronized accordingly.
14. `0.1.0` Close the new entrance immediately; existing active diagnostics and unsaved plans are frozen as read-only, and clear reasons and audit events are recorded;
15. `0.2.0` is prohibited from being modified in place after it is first referenced by persistent diagnosis, planning or learning records; subsequent content changes must release a new patch version;
16. Allow the user to explicitly select any history `saved_preview` when creating a learning execution, but must warn that it may no longer reflect the latest diagnostics;
17. After the learning execution enters the final state, the user is allowed to explicitly confirm and reuse the same immutable plan to create a new execution record;
18. After the delayed review fails, `retention_pending` is retained, and error correction and new review are added; `completed` only means that this process is completed, and `ended` cannot be recovered;
19. The mastery display is split into evidence levels and to-do marks, and the original evidence cannot be overwritten with a single status;
20. Ordinary self-reported correction chains only generate limited evidence; `supported` error correction evidence can only be generated through deterministic preset error tasks;
21. 4A does not provide the ability to pass independent manual review; the user’s judgment based on the scale still belongs to `self_review`;
22. Source change processing for 4A ends with deterministic metadata differences and `source_review_pending`, with no substantive impact reports or supplementary units generated;
23. Mixed rules are used for activity promotion: reading confirmation can be completed, deterministic exercises must pass or complete the error correction path, and text activities that cannot be automatically determined can continue after the structure is submitted effectively.

Code submitted by users in 4A is only saved as untrusted text and is not compiled, interpreted or executed, nor sent to external AI.

4B is an independent isolated code run stage. The project owner has confirmed installation or use of Docker, WSL, new locked runtimes, and user code execution within confirmed boundaries; any expansion of scope must still be reconfirmed.

## 2. Goal

The fourth milestone 4A establishes the following minimum closed loop:

1. The user completes the diagnostic preview of `algorithm@0.2.0`;
2. Users generate, modify and save planning previews bound to this diagnosis;
3. The system creates immutable learning execution locks from the saved plan;
4. Users complete learning, practice and evidence checking according to daily adjustable tasks;
5. History is retained for every commit, revision, self-assessment and certainty check;
6. The system relates evidence to six mastery dimensions on explicit scales;
7. The system arranges error correction tasks and interval review based on actual completion status;
8. The learning panel displays current evidence, strength of evidence, gaps, and next steps;
9. Restricted previews may not generate formal mastery conclusions or unlock algorithm branches.

Structured diagnostics can only influence activity selection using explicit options, states, and deterministic rules. The system must display the reasons for selecting a certain supplementary activity, allow users to correct structured responses, and maintain a record of planning changes when responses change.

This milestone validates the general learning execution engine rather than completing an entire algorithm course.

## 3. Non-target

4A is not implemented:

- Docker, WSL, containers or other user code execution environments;
- C++ compilation, Python execution, performance benchmarks or hidden tests;
- Real-life calls to OpenAI, DeepSeek or Moonshot AI;
- Automatically evaluate whether free text is correct;
- Upload files, compressed packages or any local path;
- Unlocking the four branches of the algorithm;
- A complete course on the common backbone of the entire algorithm;
- Formal skill package activation;
- "Full mastery" or a mastery statement of unlimited scope;
- Employment, order taking, productization or income advice;
- Backend resident scheduling service;
- Internet deployment and account system.

## 4. Version and historical boundaries

### 4.1 Reserved `algorithm@0.1.0`

`algorithm@0.1.0` continues to remain in the registry, maintaining existing lifecycle state and availability. Its diagnostics, source directories and planning templates are no longer modified in place.

The registry adds `intake: open | closed` that is orthogonal to the life cycle and `availability` for the skill package version. `0.1.0` Set to `intake: closed` to continue allowing reading of history content but denying the creation of new diagnostic, planning, or learning executions.

When migrating:

- The activity diagnosis of `0.1.0` enters `ended`, and the end reason is recorded as `version_intake_closed`;
- The `draft` plan of `0.1.0` enters the read-only final state `frozen_preview`;
- Saved or rejected plans remain in their original status;
- All automatic conversions write audit events and do not modify answers, planning units, or source history.

Existing `0.1.0` diagnostic sessions and planning previews continue to be accessible read-only. They may not be silently overwritten to `0.2.0`, nor may new content be disguised as original content.

In the event of a security, legal, or data integrity incident with `0.1.0`, only confirmed `availability: suspended` processes should be used and a full audit retained.

### 4.2 Added `algorithm@0.2.0`

`algorithm@0.2.0` Keep:

- `state: draft`；
- `availability: available`；
- `intake: open`；
- Only local restricted previews are allowed;
- Not used for official plans and branch unlocks.

`0.2.0` Must have its own diagnostic definition, planning template, source directory, learning activities, assessment scales and review strategies.

The user needs to explicitly create a new `0.2.0` diagnostic preview. The system may not reuse or copy `0.1.0`'s answer. The main diagnostic entrance is switched to `0.2.0`, and the existing `0.1.0` records can only be viewed through the read-only history entrance.

`0.2.0` can be adjusted as an unreferenced draft until it is first referenced by a persistent diagnostic, planning, or learning record. The first reference must save both the manifest and all managed content digests; from this point on, any digest changes for the same version number must be rejected by application startup and governance checks. New versions such as `0.2.1` must be released for repairs, changes in review strategies or changes in teaching content. You cannot rely solely on recording snapshots to cover up content drift in the same version.

### 4.3 Immutable learning lock

When creating a learning execution record from a saved plan, you must lock:

- Diagnostic Session ID;
- Planning Proposal ID;
- Root skill pack ID and exact version;
- Accurate versions and content summaries of all delivered skill dependencies;
- manifest summary;
- The path, type and summary of all cited content files;
- Summary of source directory;
- Planning unit snapshot;
- Summary of learning activities and scales;
- Exact version of the engine protocol;
- Runner protocol version;
- Operational capability summary, where 4A explicitly records `code_execution: disabled`;
- Creation time and preview markers.

The learning lock must not be modified after creation. Subsequent changes to the skill package can only affect newly created learning execution records.

## 5. Common trunk entrance sliced lengthwise

4A only covers the following entrance ranges:

1. Programming basics and dual language expression;
2. Complexity analysis language;
3. Arrays and chain structures;
4. Comprehensive evidence examination at the entry stage;
5. Delayed review variant;
6. Error cause and correction records.

The first three units each contain only source-supported learning activities and one representative exercise. The Comprehensive Evidence Examination is responsible for collecting interpretation, bilingual implementation text, transfer, error correction, and short work evidence. Delayed review is responsible for producing evidence of retention.

Each entry unit in 4A must not be expanded into its own complete six-dimensional evaluation loop. The fourth milestone verifies an end-to-end vertical slice, not the entire course content.

The same knowledge point should be explained in C++ and Python:

- Grammar and expression;
- How to use the standard library;
- Differences in memory and data structure semantics;
- Reasonable performance differences;
- The current preview cannot be verified by actual operation.

## 6. Skill pack content contract

The general engine may not hard-code algorithm questions, answers, scales, or review intervals. It is recommended to add the following managed content to the skill pack:

- `learning_definition`: Learning units, activity sequence, prerequisite relationships and estimated time;
- `assessment_definition`: tasks, allowed submission types, and gauge references;
- `rubric_definition`: standards, evidence dimensions, judgment methods and evidence strength;
- `review_policy`: review interval, failure post-processing and strategy version;
- `mastery_scope`: The clear range of abilities that this skill package version can evaluate.

The corresponding JSON Schema must:

- Undeclared fields are prohibited;
- Use stable ID;
- Verify cross-file references;
- Verify that the activity diagram has no breaks and loops;
- Verify that each assessment criterion is associated with at least one mastery dimension;
- Verify that all learning activities and assessments can be traced back to their source;
- Verification completion criteria are observable;
- 4A declarations of executable scorers or runtime configurations are prohibited.

## 7. Learning activities

4A recommends supporting the following common activity types:

| Type | Example | 4A verification method |
| --- | --- | --- |
| `study` | Read conceptual summaries supported by sources | Once the record is completed, it is not considered as evidence. |
| `explanation` | Explain the trade-off between arrays and linked lists | Scale-guided user review, evidence marked limited |
| `structured_check` | Arrangement complexity or manual tracking of status | Definitive answer or structure check |
| `code_text` | Submit C++ and Python implementation text | Only save text, do not execute |
| `transfer` | Choose data structures for unfamiliar scenarios and explain why | Scale-guided user review |
| `correction` | Fix preset error cases or your own original attempts | Pre-built error cases can be deterministically checked; normal readme chains only verify structure |
| `project_evidence` | Description of common main entry small works | Save structured notes, reflections, and code text and do not accept file uploads |
| `review` | Delayed emergence of concepts or migration variants | Created according to versioned review strategy |

Activity completion only indicates process progress. Only activities that satisfy the scale and produce an auditable record will form evidence of mastery.

The event promotion rules are:

- `study` is completed after the user confirms reading, but does not generate proof of mastery;
- `structured_check` must pass, or complete a correction path associated with the failure that can be deterministically verified, before it can advance;
- `explanation`, `code_text`, `transfer` and `project_evidence` can be advanced after the submitted content passes field, length and structure verification, but can only form limited or pending review evidence;
- The comprehensive evidence check must complete all required submissions and deterministic checks in order to advance learning execution from `active` to `retention_pending`;
- Textual content that cannot be determined automatically shall not be described as correct just because it is allowed to advance.

## 8. Submission, revision and evaluation

### 8.1 Append submission

Submit in append mode:

- Each submission generates an independent attempt;
- Submitted content cannot be overwritten;
- The correction must refer to the attempted being corrected;
- Attempts that are no longer on a currently valid path remain for audit;
- Drafts can be modified before submission, but only new revisions can be added after submission;
- All content length and structure are verified at API boundaries.

### 8.2 Assessment methods

4A only allows:

- `deterministic`: deterministic results for structured questions;
- `self_review`: User’s self-evaluation recorded according to a clear scale;
- `review_pending`: Future human, Runner, or supported AI evaluator review required;
- `not_executable`: The code text did not run and cannot be proven to run correctly.

4A does not create `runner`, `ai` or independent human review results. The project owner's scale judgment on the submitted content is still recorded as `self_review` and cannot be disguised as an independent manual review.

### 8.3 Strength of evidence

Each piece of evidence records at least:

- Corresponding capability scope and standards;
- Master the Dimensions;
- source activity and attempt;
- assessment methods;
- results;
- strength of evidence;
- time of creation;
- scale version;
- Whether it has been superseded by subsequent amendments;
- Whether a delayed review is required.

4A Use the following strengths of evidence:

- `limited`: Self-evaluation or unexecuted code text;
- `supported`: Deterministic structure check, or error correction result through deterministic verification of preset error cases;
- `retained_limited`: Representative tasks can still be completed after the specified interval, but the verification method is still limited by 4A.

`verified` and unrestricted `retained` are reserved for future confirmed quarantine runners, controlled human review, or rule-compliant AI evaluation. 4A Neither type of evidence shall be produced.

Even if the structure of the error reason and revision text that the user attempts to submit is complete, it can only generate `limited` error correction evidence. The comprehensive evidence check of the common backbone entrance must include at least one preset error correction task with known error points and deterministic decision rules for users to generate `supported` error correction evidence.

## 9. Six-dimensional evidence display

The learning panels display respectively:

- understand;
- Operation;
- migration;
- works;
- maintain; maintain;
- Correction.

Each dimension is split into two orthogonal fields.

Level of evidence `evidence_level`:

- `none`: No evidence yet;
- `limited`: There is self-evaluation, general error correction chain or non-implementation text evidence;
- `supported`: Deterministic structure checking or deterministic error correction task support exists.

The to-do tag `review_flags` can contain both:

- `manual_review_pending`: Future manual, Runner or AI review required;
- `retention_due`: Need to confirm retention through delayed review;
- `source_review_pending`: There are candidates for review in the source.

Aggregation uses only evidence that has not been superseded by subsequent revisions. To-do markers may not overwrite or delete existing evidence levels; source candidate and review due may appear simultaneously with `limited` or `supported`.

4A does not provide `scope_criteria_met` or any overall compliance status. Aggregation can only display the evidence level, to-do mark, evidence quantity and limit, and cannot manually write "Mastered" separately.

Code execution is disabled, so operations, works, and hold dimensions can only reach limited evidence or pending review status. The interface must continually display this restriction.

## 10. Review and daily tasks

### 10.1 Source-supported deterministic strategies

4A uses simple, interpretable, versioned deterministic review rules, but no specific review intervals are currently confirmed. Before implementing review scheduling, you must:

1. Search peer-reviewed studies, authoritative textbooks, or professional organization materials;
2. Record the source, version or publication date, and retrieval date;
3. Try to cross-validate key conclusions using two independent high-quality sources;
4. Form candidate `review_policy`, describing rules, scope of application, limitations and strength of evidence;
5. Policies are subject to deterministic validation as part of a versioned skills package.

Create an earlier correction or review task when:

- Structured check failed;
- User tag is uncertain;
- The user discovers an error in the original interpretation or implementation;
- Follow-up tasks expose gaps in front-end capabilities.

Source change candidates only add the `source_review_pending` mark and do not automatically create teaching correction or review tasks in 4A.

The first version only allows users to adjust the daily available time and does not allow custom review intervals. Specific intervals and conversion rules must be tested for certainty after being written to `review_policy`; subsequent modifications must release a new policy version.

`review_policy`, although it has its own policy ID and version, is still part of the skill pack's managed content. Policy changes must be accompanied by the release of a new skill pack patch version; already created diagnosis, planning, and learning executions continue to use the original locking policy. After authoritative source research has resulted in a candidate strategy, the rationale, limitations, and behavioral implications must be demonstrated and confirmed to the project owner before being written into the version of the skills package to be cited.

### 10.2 About two hours a day

The Daily Task Generator targets a capacity of 120 minutes, but cannot assume users will complete it strictly every day.

The ordering suggestions are:

1. Review due;
2. Error correction that blocks subsequent learning;
3. Core activities of the current unit;
4. Non-blocking expansion activity.

Unfinished tasks are postponed and recalculated and are not recorded as capability failures. Task adjustments must preserve the reasons for the changes.

4A does not require a background resident scheduler. When a user opens the learning page or starts today's learning, the system generates a queue based on the current local time and historical completion records.

## 11. Data model suggestions

Recommended addition via new Alembic migration:

- `skill_version_content_locks`: Manifest and managed content summary when the skill package version is first persistently referenced;
- `learning_runs`: Learning execution record and status;
- `learning_run_locks`: Immutable version, content and protocol lock;
- `learning_unit_instances`: Planning unit snapshot and execution status;
- `learning_activities`: Activity instance, sequence and estimated time;
- `activity_attempts`: Append submission and revision relationship;
- `activity_evaluations`: Scale version, methods, and results;
- `mastery_evidence`: Dimensions, Standards, Strengths and Sources;
- `mastery_snapshots`: Evidence-derived grade and to-do mark display snapshot;
- `review_tasks`: expiration time, policy version and status;
- `learning_events`: Create, submit, revise, evaluate, reschedule and close audits.

Recommended key constraints:

- There can be at most one non-final state learning execution record for the same exact skill package version;
- `(skill_id, skill_version)` There is at most one first reference content lock, and subsequent loading summaries must be consistent with it;
- The learning execution status uses `active`, `retention_pending`, `completed` and `ended`;
- `active` and `retention_pending` are both non-final states;
- After the first round of activities is completed, you can only enter `retention_pending` from `active`, but cannot directly enter `completed`;
- Only after completing the delayed review and generating corresponding retention evidence can you enter `completed`;
- Keep `retention_pending` when the delayed review fails or the user mark is uncertain, add error correction activities and create a new review task according to the same locking policy;
- `completed` only means that this learning execution process is completed, and does not mean that any ability range has been mastered;
- The user may explicitly end a `active` or `retention_pending` record into an unrecoverable `ended`, but may not delete historical locks, attempts, evaluations, evidence, and audit events;
- After `completed` or `ended`, the user can explicitly confirm and reuse the same `saved_preview` to create a new execution record; the new record must have an independent ID, immutable lock and audit chain;
- Learning execution must reference the plan in `saved_preview` state;
- The learning lock cannot be updated after it is created;
- The attempt revision number is unique within the same activity;
- evidence must refer to evaluation and attempt;
- The review task must record the policy version;
- The status field uses database constraints;
- Deletion of learning execution records must not cascade the deletion of version locks that are still referenced by the audit.

Specific table structures should be reviewed again through migration design and testing before implementation.

## 12. API Boundary Recommendations

It is recommended to add:

- `POST /learning-runs`
- `GET /learning-runs/active?skill_id={skill_id}&skill_version={skill_version}`
- `GET /learning-runs/{run_id}`
- `POST /learning-runs/{run_id}/today`
- `POST /learning-activities/{activity_id}/attempts`
- `POST /learning-activities/{activity_id}/attempts/{attempt_id}/corrections`
- `POST /activity-attempts/{attempt_id}/self-review`
- `GET /learning-runs/{run_id}/evidence`
- `GET /learning-runs/{run_id}/reviews`
- `POST /review-tasks/{review_id}/start`
- `POST /learning-runs/{run_id}/end`

All learning execution responses must explicitly include:

- `is_preview`；
- `code_execution`；
- Skill packs and strategy versions;
- current evidence limitations;
- Whether it exists needs manual review;
- Evidence levels and coexisting to-do flags;
- Whether the selected plan predates the latest diagnosis or plan;
- Next allowed actions.

MUST be rejected when creating a learning execution:

- Unsaved, rejected, frozen or non-existent plans;
- `0.1.0` planning requested for `0.2.0` learning records;
- Skill pack is not available;
- Skill pack version `intake` has been closed;
- Inconsistent content summaries or registration forms;
- non-local suppliers;
- Attempting to enable code execution or external AI;
- A non-final state learning execution record already exists.

Users can explicitly select any historical `saved_preview` under the same exact skill pack version, without requiring it to be the latest diagnosis. The response and confirmation interface must display the diagnosis time bound to the plan, the plan save time, whether there are newer diagnoses or plans, and unresolved source candidates. Historical plans remain locked to their original diagnoses and may not be rebinded; the user's explicit selections and obsolete prompts must be written to the learning execution audit event.

## 13. The impact of source changes on learning evidence

When a provenance check yields a candidate change, 4A only generates a deterministic metadata difference and appends the `source_review_pending` flag to the affected standard. It must not immediately override learning locks, activities, attempts, assessments, existing evidence or levels of evidence.

The user's acceptance of the source change candidate only confirms that the candidate is worthy of subsequent review. Because 4A prohibits external AI and has no independent human content review capabilities, 4A does not generate substantive content impact reports, supplemental learning units, or version migrations.

In the future, new skill pack versions, creation of version-locked supplemental learning units, or explicit migrations will only be released after a confirmed AI or independent human review process can explain the content of the changes, necessity, effort and recommended insertion location, and again with user confirmation. Original content, evidence, candidates, user decisions and all audit records must be retained.

When a user rejects a candidate, the decision and reasons are also preserved. No source change can silently improve or decrease mastery judgment.

## 14. Front-end process

The learning panels are recommended to be presented in the following order:

1. Today’s tasks and estimated total time;
2. Current activities and reasons for scheduling;
3. Complete standards and scales;
4. Submit, correct or self-assess actions;
5. The evidence produced this time;
6. six-dimensional evidence state;
7. Source and version lock;
8. Review next time.

Must cover:

- There is no `0.2.0` diagnostic;
- Diagnosis is still ongoing;
- There are no saved plans;
- Select historical planning and its obsolescence tips;
- The learning execution has not yet been created;
- There are no tasks due today;
- Submission success and failure;
- The evidence is subject to review;
- Evidence levels and multiple to-do marks exist at the same time;
- Still in `retention_pending` after failing the delayed review;
- Clearly confirm and reuse the plan after the final state;
- Code execution is turned off;
- The source failed, is pending review, or has changed;
- Skill package suspended;
- desktop and mobile layouts;
- Keyboard operation, focus, `aria-live` and reduced animation.

Interfaces must not use a single green check or percentage to indicate that an entire ability has been mastered.

## 15. Privacy and Security

Boundaries of 4A:

- All data is saved locally in SQLite;
- No activities, responses or codes are sent to external AI;
- Do not read any local path of the user;
- Do not accept file uploads;
- No code execution;
- Do not pass code to FastAPI dynamic imports, `exec`, or child processes;
- Input, skill pack content, and source metadata are considered untrusted;
- API limits text length and allowed fields;
- The log only saves necessary structured events and does not copy complete code and sensitive content.

4A does not increase ongoing API fees. The amount of SQLite data will grow with the attempt and audit history, but currently the priority is to retain traceable records within the scope of a single user.

## 16. Validation and CI

When implementing the fourth milestone, at least add local checks:

- `check:learning-content`: Learning definition and activity diagram;
- `check:assessment`: tasks, scales and evidence dimensions;
- `check:review-policy`: Review strategies and deterministic transformations;
- `check:mastery-policy`: Aggregation status cannot be claimed beyond authority.

The corresponding GitHub Actions stability check recommendations are:

- `curriculum-graph`
- `assessment-contract`
- `mastery-policy`

These checks must have local equivalent commands before entering CI and `release-readiness`.

Automated tests cover at least:

- `0.1.0` Close new entrances, activity diagnosis and draft planning are frozen and historical content does not drift;
- `0.2.0` After the first persistent reference, the content summary change of the same version was rejected;
- `0.2.0` Registry, content summaries and cross-file references;
- Any history `saved_preview` can be explicitly selected, with complete auditing of out-of-date prompts and selections;
- Learning locks are immutable;
- attempt to append revision;
- Correction chains and retention of old evidence;
- Completing an activity does not equate to meeting mastery criteria;
- 4A does not generate `scope_criteria_met`, `verified`, or unrestricted `retained`;
- The six-dimensional evidence level and multiple to-do marks are aggregated independently and do not cover each other;
- Ordinary self-report error correction only produces limited evidence, and only deterministic preset error tasks can produce supporting evidence;
- 4A's `self_review` cannot be written as an independent manual review result;
- Code text is not executed;
- After completing the first round of activities, enter `retention_pending`, which can only be completed after delayed review;
- If delayed review fails, keep `retention_pending` and add error correction and review tasks;
- Only one `active` or `retention_pending` learning execution can exist for the same precise skill package version;
- Retain all history after explicitly ending learning execution;
- After the final state, the same plan can be reused to create independent new records with explicit confirmation;
- Different activity types are implemented according to the confirmed mixed propulsion rules;
- Review intervals and rescheduling after missed tasks;
- 4A source changes only generate deterministic metadata differences and to-do flags, and do not generate substantial impact reports or supplementary units;
- Database upgrade and downgrade compatibility;
- OpenAPI and TypeScript contracts are drift-free;
- Full E2E for desktop and mobile;
- No services, processes or listening ports remain after the test exits;
- Full local `release-readiness`;
- Remote GitHub Actions after push.

## 17. Implementation sequence (completed)

The following implementation sequence has been completed. 4A was finally merged through PR #2, and after the merge, GitHub Actions ran `30420229605` successfully; 4B was later independently authorized on 2026-08-01.

The order of implementation:

1. Retrieve and record authoritative sources of review strategies to form versioned candidate strategies;
2. Add the registry `intake`, the first reference content lock and the skill package Schema corresponding to this architecture document;
3. Create `algorithm@0.2.0` draft, new diagnostics, and shared curriculum entry content;
4. Added structured diagnostic signals, remediation mapping, mixed progression rules, activity diagrams, scales, and review strategy checks;
5. Added `0.1.0` freezing and learning execution database migration, upgrade, and downgrade tests;
6. Implement learning locks, activities, attempts, assessments, evidence and review services;
7. Add API and regenerate contract;
8. Implement today’s mission and six-dimensional evidence interface;
9. Added backend, frontend and desktop/mobile E2E;
10. Run full local `release-readiness`;
11. Update root directory `TODO.md` and real progress record in real time;
12. Submit, push, complete PR review and merge after confirmation by the project owner.

Page logic that only serves fixed algorithmic questions must not be implemented before the content contract and deterministic check are established.

## 18. 4A Completion Standards

Only when the following conditions are met at the same time can 4A be said to be completed:

- `algorithm@0.2.0` draft passes all warehouse governance checks;
- `0.1.0` The new entrance is closed, the activity record is safely frozen, and the content and historical references remain unchanged;
- `0.2.0` cannot be modified in place after the first persistent reference;
- `0.2.0` A new diagnostic must be completed, structured diagnostic signals impact remediation activities with deterministic rules, and demonstrate scheduling reasons;
- Any historical saved plan of `0.2.0` can be explicitly selected and create an immutable learning execution lock after the expiration prompt;
- Can complete longitudinal slicing of a shared curriculum entrance;
- After the first round of activities is completed, it will enter `retention_pending`, and it will end as `completed` after the delayed review is successful;
- If the delayed review fails, the review state remains. After the final state, the plan can be clearly confirmed and reused;
- Attempts, revisions, assessments, evidence and review records are traceable;
- The six-dimensional evidence level and to-do mark are displayed independently, and the completion progress will not be packaged as mastery;
- Ordinary self-reported error correction and user self-evaluation will not be packaged as certainty or independent manual review evidence;
- Source changes do not generate material impact reports, supplemental units, or migrations in 4A;
- 4A does not produce evidence of overall scope compliance, proven code capability, or unrestricted maintenance;
- All code commits are explicitly marked as not executed;
- No external AI requests;
- No file uploading and reading from arbitrary local paths;
- Desktop, mobile, empty, loading, error and restricted states are verified;
- All local and remote must be checked successfully.

"4A implementation completed" does not mean that the algorithm skill package has been activated, nor does it mean that the user has mastered the common backbone entrance to the algorithm.

## 19. 4B Baseline Confirmed

The project owner separately authorized 4B on 2026-08-01 and confirmed:

1. Use personal Docker Desktop, WSL2 backend, and Linux containers without enabling Kubernetes or Windows containers;
2. The C++ learning runtime is GCC 15.2.0, and the Python learning runtime is 3.14.3;
3. Historical Runner `1.0.0` reserved, 4B requests and results use the strict `1.1.0` protocol;
4. At most one task can be executed at the same time; compilation limit is 15 seconds, 768 MB, 1 CPU, 64 processes, execution limit is 3 seconds, 256 MB, 1 CPU, 32 processes;
5. Source code, single standard input and combined output are each up to 64 KiB;
6. Use digest locking the image during the exercise phase and force `--pull=never`, and release a new runtime version when updating;
7. The container is disconnected by default, non-root, and has a read-only root file system, allowing only restricted temporary workspaces; all capabilities are removed, privilege escalation is prohibited, and the default seccomp is maintained;
8. Do not mount Docker Socket, database, credentials, warehouse or any user path; still do not accept file uploads;
9. In case of timeout and exception, the task container and temporary resources must be terminated and deleted; only resources with Yunyixue-specific labels will be processed during recovery;
10. When all lock tests pass, the Runner only generates `verified` for the operation range explicitly covered by the task; delay
    The corresponding `retained` is generated only when the Runner passes the retest. This evidence does not indicate overall mastery and does not automatically discharge the 5Cs.

4B instructional content released as new `algorithm@0.2.1` draft. `algorithm@0.2.0` If there is no modification in place, the existing diagnosis, planning and learning records will not be automatically migrated.

The source metadata repair of 2026-08-04 continues to follow the same rules: `algorithm@0.2.1` is not modified in place, a new draft of `algorithm@0.2.2` is added and cppreference is marked as a community maintenance reference; 0.2.1 historical records continue to be readable, and the new diagnosis, planning and learning entrance is switched to 0.2.2.

The installation and real verification of this machine were completed on 2026-08-01. After the project owner enabled firmware virtualization and restarted, WSL 2.7.11, Docker Desktop 4.84.0, and Engine 29.6.2 were installed; the Docker/WSL data root directory used `D:\CloudStudy\DockerData`. Based on the measured occupancy of accurate mirroring and non-sparse VHDX, the project owner adjusted the data root hard budget from 5 GB to 6 GB, and the threshold of at least 8 GB available before installation remained unchanged; during real verification, the data root occupied 5.256 GB. GCC 15.2.0 and Python 3.14.3 completed the version verification according to the summary. `pnpm check:runner-live`'s ten C++/Python, security, resource upper limit and failure cleanup probes all passed. This result only proves the native Runner infrastructure boundary and does not produce evidence of user capabilities and does not automatically authorize or remove 5C access control.
