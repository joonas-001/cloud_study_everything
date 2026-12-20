# Project instructions

**English** · [简体中文](AGENTS.md)

This guide summarizes the binding [Chinese instructions](AGENTS.md). Start with the [handoff](docs/operations/context-handoff-2026-12-20.en.md), [project status](docs/project-status.en.md) and relevant entries in the [task tracker](TODO.en.md). Use the [development guide](docs/development/README.en.md) and [rules index](docs/development/rules/README.en.md) to read the applicable original sections before acting.

## Scope and authority

- Confirm the worktree, branch, pending changes and intended scope. Use merged mainline history to establish delivery. Verify independent candidates, deployments and the current environment separately.
- Read-only takeover must leave files, processes and databases untouched. Preserve pending work. Obtain specific authorization for commits, pushes, merges, releases, external calls, charges and deployments. Before downloading software or tools, explain their name, purpose and source and wait for approval.
- When instructions, code, records or evidence conflict, pause state-changing actions and report the dated evidence, impact, options and recommendation. Ask before making a consequential decision with missing information.
- The current product serves the owner only. Local learning must work without an account, hosted storage, community services or external AI. Use traceable, scoped evidence. Preserve skill versions, sources, history and consent. Keep `algorithm@0.2.2` as the default and intake for `0.3.0` closed.
- Use Node.js 24 LTS, pnpm, Python 3.14.3 and uv with the repository locks. Use Alembic for database changes and keep OpenAPI artifacts in sync. Only an approved isolated runner may execute learner code. Respect disk limits, spending caps, provider locks and privacy controls. Keep sensitive material out of source control.
- Apply [PolyForm Noncommercial 1.0.0](LICENSE.md) to project-owned code and documentation. Respect third-party rights.

## Delivery

Keep Chinese and English materials synchronized. The root [English README](README.md) and [Chinese README](README.zh-CN.md) are separate, cross-linked files. Preserve their approved section order and use the [bilingual maintenance rules](docs/development/rules/workflow.en.md). Prefer concise English Git commit titles. Use **English PR titles** and **Chinese PR descriptions and progress updates**.

Use the same checks locally and in CI. Report failures and untested scope. Update the [canonical tracker (Chinese)](TODO.md), project status and affected documentation as part of the same task. If context is lost, pause implementation and external actions, write a sanitized handoff under `docs/operations/` and request a fresh review in a new session.
