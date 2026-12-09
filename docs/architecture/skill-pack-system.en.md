# Skill pack architecture

**English** · [简体中文](skill-pack-system.md)

This English guide summarizes the approved skill pack architecture. The Chinese specification contains the complete examples, release gates, and operating responsibilities.

## Registry and validation

Skill packs keep learning content separate from the engine. Each version has one manifest at `skill-packs/<skill-id>/versions/<version>/manifest.yaml`. The [registry](../../skill-packs/registry.yaml) lists every bundled version, including drafts and archived releases. Each entry records the ID, version, path, lifecycle state, and manifest SHA-256.

Require an exact match between registered versions and on-disk manifests. Validate the schema, unique identities, paths within `skill-packs/`, directory and manifest identities, checksums, lifecycle state, and dependency graph. Generate a deterministic registry snapshot. A validation failure for a bundled package blocks CI and API startup. A runtime edit that causes a mismatch cannot be hot-loaded.

The proposed third-party intake keeps invalid packages in read-only, non-executable quarantine. Preserve the content digest, provenance, signature status, and failure reason. Any external AI review uses sanitized, minimal material under the existing consent and model-lock rules. The owner decides whether to proceed with a repair, and repaired packages start a fresh validation and approval cycle.

## Dependencies and plan locks

Declare skill dependencies, runtime profiles, and the engine contract separately. Resolve the complete dependency graph when creating a plan. Reject cycles, missing dependencies, and incompatible version ranges. Select eligible versions for new plans and pin every resolved dependency.

The immutable plan lock records the root package, exact transitive versions and content hashes, runtime versions and image digests, engine contract, and Runner protocol. Changes to the registry apply to new plans. Publish fixes or translations of already locked content as a new skill pack version.

## Compatibility and lifecycle

| State or transition | Requirement |
| --- | --- |
| `draft → validating` | Schema and registry checks pass, dependencies resolve, sources and licenses are recorded, and a PR provides basic content tests. |
| `validating → active` | Required CI, source and curriculum checks, assessment tests, compatibility checks, and applicable Runner tests pass. The designated owners approve activation and record release checksums. |
| `active → deprecated` | Record the reason, new-plan cutoff, impact on ongoing plans, available options, and owner approval. |
| `deprecated → archived` | Ongoing plans have completed or migrated, or an approved security or legal exception requires stopping the version. Keep the historical manifest, source references, locks, and hashes readable. |

The compatibility matrix covers active versions and deprecated versions with ongoing plans. Deprecated versions remain supported for their existing locked plans. Archived content and historical records remain readable. For a security, legal, or integrity event, use `availability: suspended` to stop loading or execution while preserving the lifecycle record.

When a locked runtime becomes unsafe, disable execution, validate a patched runtime, and prepare an impact report. Apply a confirmed migration while retaining the original lock and audit record. Supplemental units for newer content carry a separate version lock and require user confirmation. Record any subsequent withdrawal or replanning.

## Execution and approval

FastAPI orchestrates requests, checks permissions, persists state, and validates results. User code, graders, and validators execute through the versioned [Runner contract](../../contracts/runner/) with network isolation, a non-privileged user, and limits on CPU, memory, processes, output, and execution time. Keep AI and database credentials out of the Runner. Pin grader artifacts by version and digest and record the runtime digest, resource usage, exit reason, and audit ID.

The project owner authorizes activation in the current single-user phase. CI validates registry consistency, schemas, dependency resolution, content and source integrity, curriculum and assessment, compatibility, Runner security, and application tests. All applicable checks must pass for `release-readiness`. Stable required jobs must report a result even when a change touches only part of the repository.
