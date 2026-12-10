# Skill pack architecture

**English** · [简体中文](skill-pack-system.md)

> Status: Approved by project owner
> Applicable to: Skill Pack Registration, Governance, Dependencies, Compatibility, Lifecycle, and Executable Scorers
> Current Stage: Local Single-User Authentication

## 1. Goal

The skill package system must simultaneously meet the following goals:

- Decoupling skill content and learning engine;
- The registry and file system are strictly consistent;
- The learning plan can be reproduced stably;
- Dependencies can be declared between skill packages, but implicit upgrades are not allowed at runtime;
- The learning engine can determine and verify backward compatibility when upgrading;
- New skill packages and status changes must go through clear automated access control and manual authorization;
- Skill package code, graders and verification scripts must not enter the FastAPI main process for execution;
- The current single-person project can be run simply, and there is no need to overturn the governance model when the team expands in the future.

## 2. Warehouse structure

The suggested structure is as follows:

```text
apps/
├── web/
└── api/
contracts/
├── api/
├── skill-pack/
└── runner/
skill-packs/
├── registry.yaml
└── algorithm/
    └── versions/
        └── 0.1.0/
            ├── manifest.yaml
            ├── curriculum/
            ├── assessments/
            ├── sources/
            └── tests/
runtimes/
├── cpp-basic/
├── python-basic/
└── ml/
tools/
└── skill-pack-cli/
docs/
└── architecture/
```

`skill-packs/<skill-id>/versions/<version>/manifest.yaml` is the only manifest file for a skill pack version. There is no longer another `manifest.yaml` placed at the root of the skills directory that may conflict with the version manifest.

## 3. Registry and file system consistency

### 3.1 One-to-one correspondence

`registry.yaml` must list every skill pack version in the warehouse, including `draft`, `validating`, `active`, `deprecated`, and `archived` versions.

Each registration item contains at least:

```yaml
id: algorithm
version: 0.1.0
path: skill-packs/algorithm/versions/0.1.0
state: draft
manifest_sha256: "..."
```

The registry and file system must satisfy set equality:

```text
registry 中的 (id, version)
==
skill-packs/*/versions/*/manifest.yaml 中的 (id, version)
```

### 3.2 Startup and loading verification

`skill-pack-cli validate-registry` must be executed in sequence:

1. Verify `registry.yaml`’s own Schema;
2. Check whether `(id, version)` is unique;
3. Check whether the registered path is within `skill-packs/` and prohibit path traversal;
4. Check whether the corresponding `manifest.yaml` exists;
5. Check whether the directory name, registration item, ID and version in the manifest are completely consistent;
6. Check the checksum of manifest and content files;
7. Reverse scan the file system and reject unregistered skill pack versions;
8. Parse the complete dependency graph;
9. Verify that the life cycle status is consistent with the registration information;
10. Generate deterministic registry snapshots.

For the repository built-in registry:

- Merging is prohibited when CI verification fails;
- When development, test, and production launch verification fails, the API must refuse to launch;
- When a file is detected to be modified during operation, inconsistent content must not be hot loaded.

For remote third-party registries that may be introduced in the future, only invalid remote skill packages will be refused to be loaded and isolated, and a third-party package will not be allowed to cause the entire core service to exit.

The isolation process must:

1. Save the original package to a non-executable, read-only quarantine;
2. Calculate and save content summary, source, signature status and failure reasons;
3. Prevent quarantined packages from entering the active registry, Runner, or FastAPI import paths;
4. Present quarantine reports to users and provide controlled viewing or export access to the original package;
5. Create secure sanitized review materials for the user's current AI selection;
6. Recommendations by AI to reject, fix, request more evidence, or adjust teaching arrangements;
7. It is up to the user to decide whether to enter the repair process;
8. The fixed package must go through the full verification and approval process again as a new candidate.

Any prompt words, executable code, or unsanitized full text in the quarantine package must not be placed directly into the AI's high-privilege system context. Material sent to external AI remains subject to minimizing outgoing and conversation model locking rules.

## 4. Submit, approve and activate permissions

### 4.1 Current single-user stage

- Project owners can submit, approve and activate skill packages;
- AI can generate drafts, tests, and review comments, but it cannot approve its own modifications, nor can it mark skill packages as `active` on its own;
- State changes must be completed through version-controlled changes, and direct modifications to the running database are not allowed to bypass review.

### 4.2 Future team roles

The following roles are recommended:

| role | Permissions |
| --- | --- |
| Contributor | Commit or modify `draft` via branches and PRs |
| Skill Owner | Review specific skill content, sources and assessment criteria |
| Runtime Owner | Audit Runners, Scorers, and Runtime Environments |
| Release Manager | After all access control passes, the approval status enters `active` |
| Security Owner | Audit executable content, dependencies and emergency deactivation |

The author of the same change cannot be the only active approver.

### 4.3 Git warehouse enforcement measures

After connecting to GitHub in the future, you should:

- Protect the `skill-packs/`, `contracts/`, `runtimes/`, deployment configuration, and `CODEOWNERS` files themselves in `.github/CODEOWNERS`;
- Protect the default branch;
- Force all changes to go through PR;
- Require Code Owner approval;
- Requires the latest commit to pass all required status checks;
- Prohibit administrators from bypassing critical rules;
- Apply additional protection to release tags or release lists.

The actual GitHub username and team name have not yet been provided, so a real `CODEOWNERS` entry cannot currently be generated.

## 5. Skill package dependency and locking

### 5.1 Dependency type

It is necessary to distinguish:

- `skill_dependencies`: Competencies, courses, or assessments provided by other skill packages;
- `runtime_profiles`: C++, Python, PyTorch and other running environments required to perform exercises;
- `engine_contract`: The learning engine protocol version required by the skill package.

The three types of dependencies cannot be mixed.

Example:

```yaml
skill_dependencies:
  - id: data-structures
    version: ">=1.2.0 <2.0.0"

runtime_profiles:
  - id: cpp-basic
    version: "1.1.0"

engine_contract:
  version: ">=1.0.0 <2.0.0"
```

### 5.2 Parsing rules

When selecting a skill package for a new learning plan, the dependency resolver must:

1. Parse the complete directed dependency graph starting from the root skill package;
2. Detect circular dependencies;
3. Detect missing dependencies;
4. Detect version range conflicts;
5. Select candidates only from versions allowed for new initiatives;
6. Resolve each transitive dependency into an exact version;
7. Record content checksums for each skill package and runtime environment;
8. Generate an immutable plan lock file.

If there are loops, missing or version constraints that cannot be satisfied at the same time, the creation of the learning plan must be rejected, and dependencies cannot be ignored or approximate versions selected.

### 5.3 Plan lock file

Each learning plan saves the complete dependency tree, not just the root skill package:

```yaml
plan_id: "..."
root:
  id: algorithm
  version: 1.0.0
packages:
  algorithm:
    version: 1.0.0
    sha256: "..."
  data-structures:
    version: 1.4.2
    sha256: "..."
runtimes:
  cpp-basic:
    version: 1.1.0
    image_digest: "sha256:..."
engine_contract: 1.3.0
runner_protocol: 1.0.0
```

Plans created must not use floating versions. Registry upgrades only affect new plans created afterward.

The content of the released version of the skill package must not be modified in place. Fixes must be released in a new version.

## 6. Learning engine is compatible with old skill packs

Skill packages must be declared separately:

- `schema_version`: Skill pack file format;
- `engine_contract`: The protocol for the learning engine to read and execute skill packages;
- `runner_protocol`: Protocol for calling the scorer or validator;
- `runtime_profiles`: Run the image or tool chain.

### 6.1 Compatibility Matrix

Before each learning engine release, CI must run the compatibility matrix:

```text
候选引擎版本
× 所有 active 技能包版本
× 仍有进行中计划引用的 deprecated 技能包版本
```

Candidate engines that fail the compatibility matrix must not be released unless a migration plan is also provided and verified.

### 6.2 Compatibility strategy

- `active`: Must be fully supported by the current engine;
- `deprecated`: MUST NOT be used for new programs, but must continue to support all locked ongoing programs until they are completed;
- `archived`: Content and history remain readable, continued execution is not guaranteed;
- Old Schemas are read preferentially through explicit compatible adapters;
- Destructive migration must create a new planned version or be migrated with user confirmation, and cannot be silently rewritten;
- Running images use exact digest locking instead of driftable labels.

### 6.3 Security Exceptions

Old operating environments with known critical vulnerabilities cannot be permanently run for the sake of reproducibility.

If locking down the operating environment presents an unacceptable security risk:

1. Immediately disable execution of the environment, but keep courses and history readable;
2. Release a patched operating environment that has been verified for compatibility;
3. Generate migration report;
4. Update the plan lock after obtaining user confirmation;
5. Keep the original lock file and change audit records.

General compatibility support for version `deprecated` continues until the end of all ongoing projects that reference it. Serious security or legal issues will still be handled according to the security exceptions in the previous section.

When a new skill pack contains new content worth mastering by existing learners:

1. AI compares the content differences between the old version of the lock plan and the new version;
2. Generate individually versioned “Supplementary Learning Units” describing source, necessity, workload and insertion location;
3. The supplementary unit locks the new version of the skill package and dependent versions it references;
4. The original plan lock file remains unchanged;
5. The system notifies the user and records the AI planning basis;
6. Users can view supplemental content and impact;
7. Supplementary units can only be added to the learning plan after confirmation from the user;
8. The user can later withdraw the replenishment unit and ask the AI to replan;
9. Audit records must be kept of confirmations, reversals and replanning.

## 7. Life cycle status and transition access control

### 7.1 `draft → validating`

Must meet:

- The manifest and content schema are passed;
- Registry consistency passed;
- Dependency graphs can be parsed;
- Required source and license information is complete;
- Basic content testing exists;
- Verification initiated via PR.

### 7.2 `validating → active`

Must meet:

- All required CI checks pass;
- Authoritative source and citation check passed;
- The curriculum map has no breaks and no cyclic prerequisite relationships;
- Diagnostic, practice and scoring rubric tests passed;
- Required Runner compatibility and security tests passed;
- Learning engine compatibility matrix passed;
- Skill Owner approval;
- Runtime Owner or Security Owner approval when executable content is involved;
- Release Manager explicitly approves;
- Generate immutable checksums and release records.

Automation can prove that the check passed, but it is not a substitute for final activation authorization.

### 7.3 `active → deprecated`

Suggested conditions:

- The existence of an alternate version, maintenance end decision, or clear quality/safety reason;
- The time that has been declared to be discontinued for new initiatives;
- Impact reports on ongoing programs have been generated;
- Processing methods for continued completion, migration or discontinuation have been provided;
- Status changes are approved by the owner.

One of the purposes of `deprecated` is to allow existing plans to continue to completion, so there should be no requirement that the number of in-progress references be zero.

### 7.4 `deprecated → archived`

One of the following conditions must be met:

- There are no longer ongoing plans to reference this version;
- All ongoing plans have been explicitly migrated;
- Must be stopped for safety or legal reasons and an impact report has been generated and approved by the owner.

Manifests, content summaries, sources, lock files, and checksums that are still referenced by history must not be deleted after archiving.

### 7.5 Emergency deactivation

It is recommended to add a `availability` field orthogonal to the life cycle:

```yaml
availability: available | suspended
```

This allows you to immediately stop loading or executing a version of `active` in a security, legal, or data integrity event without falsifying its lifecycle history.

The project owner has confirmed the addition of `suspended` capability.

## 8. Executable scorers and custom validators

This is the hard security boundary:

- Executable scorers, custom validation scripts, and user code in skill packages must not be imported by the FastAPI process;
- Do not use Python entry points, dynamic `import` or `exec` to load skill pack code into the API;
- FastAPI is only responsible for orchestration, permission checking, task creation, state persistence and result verification;
- All executable content must call the isolated process or container through the versioned Runner protocol;
- Runner requests and responses must conform to the Schema in `contracts/runner/`;
- Runner disables networking by default;
- Use temporary file systems, unprivileged users, and read-only base images;
- Limit CPU, memory, number of processes, output size, and execution time;
- No AI API keys or database credentials are injected into the Runner;
- The data returned by the Runner must be verified again at the API boundary;
- Grader artifacts must have locked versions and content summaries;
- Run records must contain scorer version, run environment summary, resource usage, exit reason, and audit ID.

Runner failure cannot cause the API to silently use another grader. The original failure record must be retained when retrying or migrating is required.

## 9. Required automated checks

It is recommended to set the following stability check names:

- `registry-consistency`
- `manifest-schema`
- `dependency-resolution`
- `content-integrity`
- `source-policy`
- `curriculum-graph`
- `assessment-contract`
- `engine-compatibility`
- `runner-contract`
- `runner-security`
- `api-tests`
- `web-tests`
- `integration-tests`
- `release-readiness`

`release-readiness` is a summary access and will only pass if all applicable checks are complete and successful. Required checks must not be created at all due to path filtering, otherwise GitHub may be waiting for non-existent check results for a long time.

## 10. Operation and Responsibility

Current single-user stage:

- The project owner is the sole activation authorizer;
- AI can prepare changes and verify results, but cannot self-approve;
- Local applications do not require continuous online operation and maintenance.

Future team stages:

- Content quality is the responsibility of the Skill Owner;
- Runner and execution security are the responsibility of the Runtime/Security Owner;
- Release is handled by the Release Manager;
- Infrastructure is the responsibility of a clearly designated platform or operations leader;
- CODEOWNERS, branching rules, required checks, and audit records are responsible for mechanically enforcing the rules.

## 11. To be confirmed by the project owner

1. After connecting to GitHub, which users or teams serve as Skill Owner, Runtime Owner, Security Owner, and Release Manager.

The first version of the local engineering baseline has been confirmed on 2026-07-27:

- CI uses GitHub Actions;
- Python dependency management uses uv;
- Runs with Node.js 24 LTS and Python 3.14.3.
- SQLite data access uses SQLAlchemy 2, and migration uses Alembic; necessary dependencies will stop and report when they do not support Python 3.14, and must not be downgraded silently.

## 12. References

- GitHub CODEOWNERS：<https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners>
- GitHub protected branch: <https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches>
- GitHub required status check: <https://docs.github.com/en/pull-requests/reference/status-checks>
- Semantic Versioning 2.0.0：<https://semver.org/>

## 13. CI startup sequence

It is not recommended to write an empty set of CI when the project skeleton and local check commands do not yet exist, nor is it recommended to develop business functions first and then add CI.

The project owner has approved "Project Skeleton + Local Quality Commands + CI Baseline" as the first implementation milestone:

1. Create a minimal directory structure;
2. Create deterministic checking commands that can be executed locally;
3. Add a minimal real test or validation object for each check;
4. Creating a CI workflow invokes the exact same local command;
5. Create stable `release-readiness` summary check;
6. Confirm that the clean environment can complete dependency installation and all baseline checks;
7. Business functions such as adaptive interviewing are started only after CI is passed.

Phase 1 CI includes at least:

- Markdown and warehouse structure inspection;
- Registry consistency;
- Manifest and contracts Schema verification;
- Dependency graph parsing;
- FastAPI lint, type checking and unit testing;
- Next.js lint, type checking and building;
- Front-end and back-end contract generation without drift checks;
- Scanning of keys and sensitive information;
- `release-readiness` Summary results.

The repository is already configured with GitHub remote, so the first stage creates the workflow and locally validates all the commands it calls. Since the actual roles and GitHub usernames are still unconfirmed, no false `CODEOWNERS` entries are generated at this stage, nor are any unauthorized modifications to the remote ruleset, required checks, or disallowed bypass policies.
