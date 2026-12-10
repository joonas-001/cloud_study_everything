# Milestone 8A capability map and curriculum specification

**English** · [简体中文](milestone-8a-learning-core-spec.md)

> Status: 8A Completed design candidate; does not mean `algorithm@0.3.0` content, code, or portal has been created
> Decision date: 2026-08-28 (Asia/Shanghai)
> Machine inspection specifications: `docs/architecture/milestone-8a-spec.json`
> Offline verification: `tools/validate_milestone_8a_spec.py`

## 1. Conclusion of the review for the project owner

The project owner authorizes the agent to complete the remaining decision review without reviewing each item. The review prioritized historical immutability, no elevation of evidence, no external fees, rollback, and current single-user scope, concluding as follows:

| decide | Adoption plan | Reasons for review |
| --- | --- | --- |
| M8-D03 | New `algorithm@0.3.0` draft | The Twelve Domains, Diagnostics and Assessment are all obvious extensions and cannot be disguised as `0.2.3` source patches |
| M8-D04 | Old version bytes, digests, records and evidence are all retained in the original version; choosing 0.3.0 must be re-diagnosed | Avoid copying evidence across versions or silently rewriting history; user preferences can be explicitly reused in the future with non-evidence rules |
| M8-D05 | Fully deterministic, interpretable, replayable; managed fixed sequence of fallbacks on failure | Does not rely on model memory, does not call external AI, the same state must get the same decision |
| M8-D06 | `1、2、4、7、15` day fixed strategy continues to be authoritative; candidate models only perform shadow evaluation | There is currently not enough personal calibration data to display or use pseudo-exact memory probabilities |
| M8-D07 | C++ is mainly used, Python is supplemented; common concepts are compared in two languages, and key operations are verified by Runner respectively. | Meet existing goals and lock in the runtime while avoiding extrapolation of one language's practices to another |
| M8-D08 | Local JSON, CSV, print view; no certificate issued, not public by default | Satisfies personal review and external real-person review, without expanding the scope of privacy and public sharing |
| M8-D11 | 8A documentation can be completed on the current draft; 8B will later build an independent branch from the latest `main` through mainline CI | `main@90e16e2` already contains 7F, but the warehouse has not yet recorded the post-merger CI run number; the code stage must be verified first |
| M8-D12 | Only 8A is authorized; 8B–8G continue to be authorized separately in phases | "No more review" only replaces the current round of decision interviews and does not extend to subsequent code, deployment or external action authorization. |
| M8-D13 | Use three Issue Forms, close blank issues, pinned guides, managed tags and TODO/Milestone mapping | Taking into account low-friction feedback and the current warehouse ledger, no in-product community is introduced. |
| M8-D14 | Only previewable text within the allowed list is generated; users can copy and submit by themselves; security issues must be addressed through a private entrance. | It is forbidden to study the text, code, credentials, private address, amount and log original text into the public issue |
| M8-D15 | Post-8D local development preview, post-8E local owner beta, post-8G separately licensed Tailnet private candidate | Each layer has backup, compatibility, rollback and acceptance access control; it will be launched publicly and continue to establish independent projects |

M8-D01, D02, D09, and D10 follow the plan confirmed by the project owner. So far, M8-D01–D15 have been decided, but only the 8A access control has been released.

## 2. Capability map boundary

Machine specifications are fixed at 12 domains, 46 competency ranges, and 34 learning units, subject to a content budget constraint of a maximum of 48 competencies and 36 units. Capability IDs, item-by-item dependencies, diagnostic signals, and remediation units are specified in JSON as unique 8A machine truth values.

| domain | Scope of ability | main preload | This common backbone does not include |
| --- | --- | --- | --- |
| P dual language programming | Control flow, function/I/O, C++/STL, Python container and runtime characteristics | None; remediate as needed after diagnosis | Advanced metaprogramming, framework development, complete language tutorials |
| M Essential Mathematics | Logic/sets, functions/relationships, induction/summation/logarithms, combination/probability | None; only need to be supplemented according to the algorithm | Complete discrete mathematics, advanced probability, and irrelevant calculus deepening |
| A Analysis and Correctness | Asymptotic analysis, situational assumptions, recursion, invariants/induction/counterexamples | Corresponding abilities of P and M | Advanced amortization, rigorous analysis of random algorithms, and deepening of complexity theory |
| L linear structure | Array, linked list, stack/queue/double-ended queue, structure selection | P、A | Concurrent containers, persistence structures, framework-specific containers |
| H Hashes and Sets | map/set semantics, conflicts/loads, application boundaries | L、A | Cryptographic hashing, distributed hashing, database index engineering |
| S Search and Sort | Linear/binary search, basic sorting, comparative sorting/stability, solution selection | L、A、R | External storage/parallel sorting, advanced string search |
| R recursion and divide and conquer | State/Basecase, Divide and Conquer/Recursion, Stack Risk/Iterative Transformation | P、M、A、L | All bounds proof of the main theorem, compiler-level recursion elimination |
| T-tree and heap | Representation, traversal, BST invariants, heap/priority queue | R、L、A | Advanced balanced tree, B-tree, persistence tree |
| G diagram basics | Modeling, BFS/DFS, topology/ring, shortest path, minimum spanning tree | L、H、T、A | Network flow, matching, advanced graph theory and competition topics |
| Y greedy | Greedy choice, exchange argument, wrong strategy counterexample | A、S、M | Collection of matroids, approximation algorithms, and competition skills |
| D dynamic programming | State/transition, calculation order, optimization, migration and counterexamples | R、A、Y | Shape compression, tree/digital DP, advanced optimization techniques |
| Q overall quality | Modeling, Testing/Debugging, Performance/Quality, Synthesis and Migration | P、A、S、G、D | Large framework, production operation and maintenance, automatic job search or commercial delivery |

The capability graph must be a directed acyclic graph. The general engine only understands stable IDs, leading edge sum strategies, and must not include algorithm-specific branch judgments such as `p-*` and `g-*`.

## 3. Diagnostic Protocol

### 3.1 Question bank and session budget

- Managed question bank 64-84 questions; prepare at least two independent signals for P, M, and A entrance capabilities with high blocking degree;
- A maximum of 36 questions or 50 minutes per session, whichever comes first will stop; abilities not covered are clearly marked `inconclusive`;
- The effective self-report and free text structure can only help in topic selection, but cannot be used as a positive signal of certainty;
- Skipping and "indeterminate" do not equal errors, nor do they enter negative counting;
- Questions, answers, difficulty, scope, sources, ambiguity review and response effects are all locked with the exact skill pack version.

### 3.2 Three ability states

| Status | deterministic conditions | Impact on planning |
| --- | --- | --- |
| `ready` | At least two independent deterministic forward signals, and the pre-capability is not `remediation_required` | Repeated explanations can be skipped, but stage inspections and delayed retests are retained. |
| `remediation_required` | A managed critical error occurred, or at least two independent negative signals | Arrange bound remediation units first; must not silently unlock downstream |
| `inconclusive` | Insufficient signal, readme/free text only, skipped/unsure, or session limit reached | Arrange a low-risk entry or supplementary examination and make it clear that no judgment can be made |

The order of topic selection is fixed as "Downstream blocking degree → Ability to distinguish between remediation and continuation → Reduce duplication → Stable question ID". Any corrupted state, unexplained juxtaposition, or rule anomaly rolls back the managed canned sequence and the reason is logged. Diagnostics only generate path signals, not `supported`, `verified`, `retained` or overall mastering.

## 4. Units, activities and evidence coverage

Planned content time for 34 units is 4,740 minutes, excluding diagnostics, optional remediation, stage checks, and delayed retesting. It takes about 40 pure content days based on about 120 minutes per day; the actual calendar also includes extensions, error corrections, and retests on days 1, 2, 4, 7, and 15, and no fixed completion date can be promised.

| domain | Number of units | Plan minutes | Required activities | Runner boundary |
| --- | ---: | ---: | --- | --- |
| P | 3 | 420 | Learning, active retrieval, deterministic questions, error correction, dual language transfer, retesting | Both C++ and Python must pass independently |
| M | 3 | 450 | Learning, active extraction, deterministic questions, proof/derivation, counterexamples, retesting | Mathematics itself does not force the Runner; run it when the algorithm task is embedded |
| A | 3 | 450 | Analysis, derivation, counterexamples, experimental code, migration, retesting | It only verifies that measurements and representative operations can be performed, and does not automatically determine complete proofs. |
| L | 3 | 420 | Structure selection, implementation, error correction, migration, retesting | The two languages validate representation operations and boundaries respectively. |
| H | 2 | 270 | Semantics, complexity conditions, implementation, conflict correction, retesting | Test duplicate keys, load assumptions, and bounded inputs |
| S | 3 | 420 | Tracking, implementation, stability counterexamples, selection, retesting | Fixed hidden test coverage bounds and complexity observable proxies |
| R | 2 | 270 | Status tracking, recursion, implementation, stack risk correction, retesting | Recursive and iterative versions are tested separately |
| T | 3 | 390 | Representation, traversal, invariants, implementation, migration, retesting | Traversal, BST, and heap are verified according to the precise operating range |
| G | 4 | 540 | Modeling, traversal, applicable conditions, counterexamples, implementation, and retesting | Graph representation, disconnection, loop, and weight conditions enter the test |
| Y | 2 | 270 | Selection, exchange of arguments, counterexamples, implementation, migration, retesting | Runner only proves the behavior within the test scope and does not prove greedy correctness. |
| D | 3 | 420 | State design, implementation, optimization, counterexamples, migration, retesting | Two languages independently test state, bounds and space optimizations |
| Q | 3 | 420 | Modeling, testing, debugging, performance, production, migration, retesting | Runner verifies the code scope; the correctness of the work still needs to be measured by real people |

Each domain must contain `study`, `active_recall`, `structured_check`, `correction`, `transfer`, and `review`. Only the deterministic structure check or preset error correction can generate at most `supported`; locking the Runner and passing the complete test can generate at most `verified` in the precise operating range; only passing the delayed retest in the same range can generate `retained`. Explanations, proofs, and valid textual structures of the work are only allowed to be advanced and no claims of correctness are made without independent human reviewers.

## 5. List of differences between C++ and Python

8B content must be explicitly overridden:

- Static vs. dynamic typing, integer ranges vs. Python arbitrary-precision integers;
- Value semantics, references/pointers, object lifetime and copy costs;
- `vector/string/map/unordered_map/set/priority_queue` and Python `list/dict/set/heapq/deque`;
- Iterator invalidation, subscript bounds, negative indexing, slicing, and container modification semantics;
- Sorting interfaces, stability guarantees, comparator/key functions and their constraints;
- Recursion depth, call overhead, input and output performance and memory layout;
- C++ compilation errors/undefined behavior and Python runtime exceptions;
- The same asymptotic complexity of the same algorithm does not mean that the constants, memory and safety bounds are the same.

Critical actions cannot be replaced by "another language passed". Continue to use Runner `1.1.0`, GCC 15.2.0, and Python 3.14.3 for the exact image summary; if 8B proves that changes to the protocol, runtime, or image are necessary, stop immediately and confirm otherwise.

## 6. Daily splitting and dynamic rearrangement

- Default target and hard cap are both 120 minutes; campaigns are 10–60 minutes, long units must be split;
- The order of priority is expiration retention, failure correction, blocking pre-emption, and new content;
- Introduce at most one new domain with high cognitive load per day;
- Incomplete, overdue or user suspension only triggers append-based rescheduling and is not recorded as a capability failure;
- The default upper limit can only be exceeded if the user explicitly selects and leaves a reason on the day, and the system is not allowed to form a long-term timeout default value;
- Rearranging cannot replicate evidence across exact skill versions, nor can it change a locked review strategy.

## 7. Four-branch access control

8D only implements access control and accurate entrance, and does not produce four-branch courses. Machine specifications list capability ranges separately for engineering, interview, competition, and theory; the common rules are:

1. Displays the satisfied, expired, missing and pending review ranges, but does not display the total mastery percentage;
2. Runner infrastructure probe, learning execution `completed`, self-assessment or AI assessment cannot be unlocked;
3. Engineering, interviews and competitions require representative operations `verified` and parts of `retained`;
4. Proofs and counterexamples of theoretical branches require independent real-person review according to the current managed scale;
5. Each entry must display "Does not indicate complete engineering ability/passed interview/competition level/complete theoretical training";
6. Branches are not selected by default when the user does not select a target.

## 8. Source matrix and content review

8A only identifies source families and does not claim that candidate pages have completed 0.3.0 content review. Existing 0.2.2 sources must also recheck version, access, licensing and applicable sections in 8B against the new capabilities.

| source family | Main purpose | 8A status |
| --- | --- | --- |
| Python 3.14 official tutorial | Python semantics, containers, and exceptions | Metadata already exists; 8B recheck |
| WG21 Public Materials | C++ standard semantics | Candidate; 8B Must verify exact material and copyright boundaries |
| cppreference | C++ Containers and Algorithms Reference | Community maintained reference; may not be marked official |
| MIT 6.006 | Analysis, structure, search, trees, graphs and design | Metadata already exists; 8B recheck |
| MIT Mathematics for Computer Science | Logic, Proof, Combination and Probability | Candidate; 8B Verification |
| Open Data Structures | Linear structure, hash, tree implementation and analysis | Metadata already exists; 8B recheck |
| Jeff Erickson Algorithms | Correctness, graphs, greedy, dynamic programming | Candidate; 8B Verification Version and License |
| NIST DADS | Terminology cross-check | Candidate; cannot bear the teaching conclusion alone |
| IES Guide and Interval Study Collection | Active retrieval, review and shadow assessment limitations | Some metadata already exists; new studies must be verified |

At least two sources per domain, and at least one authority tier 1 or 2. 25% review for content facts, 30% review for diagnostic questions, 30% review for source mapping; 100% review for Runner tasks and scales. Multiple problem solving, unwritten complexity assumptions, proofs/counterexamples, hidden tests, evidence levels and branch access control must be reviewed twice. A successful random review cannot overwrite the to-do list of unreviewed items.

## 9. `algorithm@0.3.0` Contract Difference Draft

8B The general contract should be published first before creating the draft skill pack. 8A only approves the following differences:

| contract | Common fields or files that need to be added | Compatibility policy |
| --- | --- | --- |
| manifest | `capability_graph`, `diagnostic_policy`, `content_coverage`, `branch_gate_policy` Content type | It is recommended to upgrade the manifest schema to `1.1.0`; the old `1.0.0` adapter continues to read |
| capability graph (new) | Stability Capability ID, Domain, Leading Edge, Exclusive Range, Diagnostic Signal, Remedial Unit | Cannot write algorithm ID to engine enum; must check references and DAGs |
| diagnostic definition | Question version, ability range, difficulty, signal, response effect, question selection reason code, early stopping qualification, source and ambiguity status | v2 recommended; old fixed sequence definitions continue to be enforced by v1 adapters |
| learning definition | Unit/activity capability scope, proactive extraction/proof metadata, language, daily splits, completion and evidence caps | The new field only affects 0.3.0; the old activity semantics remain unchanged |
| assessment/rubric | Precise competency scope, language, test set, independent review requirements and timelines | Upgrading old evidence to new scope is not allowed |
| branch gate (new) | Branches, required capabilities, evidentiary conditions, statute of limitations, blocking marks and restricted copy | Only the entrance status is calculated and no branch courses are created. |
| profile/export（8E） | Precise version, scope, evidence, timeliness, verification method, to-do, what can/cannot be proved | Defaults to local, does not contain sensitive text or public links |
| shadow review（8E） | Model/parameters/input versions, samples, predictions, fixed strategy results and `insufficient_data` | Isolated from authoritative tasks and evidence storage |

The candidate engine contract scope is recommended to be `>=0.4.0 <0.5.0`; the Runner protocol remains `1.1.0`. The proposal needs to be verified with the compatibility matrix at 8B and cannot amend existing contracts or registries at 8A.

The history policy is fixed at: 0.1.0–0.2.2 Bytes and digests remain unchanged; old records continue to be read and original locks are performed; 0.3.0 re-diagnosis; evidence, diagnosis and planning are not migrated; 0.3.0 lock immediately after being referenced for the first time by persistence. In future database migration, only nullable references or independent tables can be added. Old records must be completely retained after rollback. 8G is required for a real copy drill.

## 10. 8B–8G Effort, Cost, Risks and Stopping Conditions

The following are scope estimates, not duration or delivery commitments:

| stage | Estimated implementation volume | Add external costs | Main risks | Situations that must stop |
| --- | ---: | ---: | --- | --- |
| 8B Contents and Base | 80–140 hours | ¥0 | Content scale, source permission, contract compatibility, title ambiguity | The key conclusion has no source, old packages must be modified, and new dependencies are required, but Python 3.14.3 is not compatible. |
| 8C Adaptive Diagnosis | 30–50 hours | ¥0 | Uninterpretable rules, replay drift, damage recovery | The same state has different results, requiring model memory or external AI to continue. |
| 8D Learning Execution | 80–130 hours | ¥0 | Runner task volume, safe regression, evidence extrapolation, daily rescheduling | Protocol conflicts, image/security matrix changes, total scope exceeds budget |
| 8E Archives and Shadow Assessment | 40–70 hours | ¥0 | Privacy export, pseudo-accurate analysis, insufficient samples | Sensitive text is leaked, candidate prediction affects tasks/evidence, and samples cannot be estimated |
| 8F Issues Process | 25–40 hours | ¥0 | Public leakage, remote state drift | Diagnostic contains disabled fields, requires unauthorized remote write operation |
| 8G acceptance | 35–60 hours | ¥0 | History/migration/rollback defects, missing content review | No lossless rollback, full access, or real Runner revalidation failure |

Text and structured metadata target increments of no more than 100 MiB; reuse two existing Runner images without expanding the confirmed 6 GB Docker data root budget. If there are new images, cloud expansion, paid APIs, continued access from external sources, or new ongoing fee requirements, you must stop and obtain new authorization.

## 11. 8A Completion Standards

- M8-D01–D15 all have clear decisions and boundaries;
- 12 domains, 46 capabilities, 34 units, pre-DAG, diagnostic signals, remediation mapping and content budget can be verified offline;
- Each domain’s sources, activities, and evidence are fully covered, and the Runner is separated from the human review boundary;
- The rules for daily splitting, extension, error correction, fixed review and four-branch access control are clear;
- 0.3.0 Contract differences, old version compatibility and zero-evidence migration strategies are clear;
- 8B–8G The implementation volume, risks, costs and stopping conditions are clear;
- All postponed matters have independent numbers in `TODO.md`;
- `skill-packs/algorithm/versions/0.3.0` was not created, and the database, API, registry, dependencies, cloud or GitHub remote status was not modified.

Passing these standards only indicates that the 8A specification is complete, not that the common backbone course, diagnostic engine, or 0.3.0 has been implemented.
