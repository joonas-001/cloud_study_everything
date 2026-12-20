# Development guide

**English** · [简体中文](README.md)

Begin with the [handoff](../operations/context-handoff-2026-12-20.en.md). Confirm the worktree and the requested task. Open the [document map](document-map.en.md) only for the topics you need.

## Where to maintain each fact

| Question | Source | Update trigger |
| --- | --- | --- |
| What is authorized? | [Current rules](../../AGENTS.en.md) and [full instructions](rules/README.en.md) | Explicit changes in scope |
| What shipped and what remains closed? | [Project status](../project-status.en.md) | Delivery, verification or gate changes |
| What remains to be done? | [Tracker guide](../../TODO.en.md) and the linked Chinese ledger | Update the item by ID, including evidence and prerequisites |
| Which branches overlap? | [Branches and PRs](branches.en.md) | Integration or base changes |
| What options did we discuss? | [Product discussion](product-decisions.en.md) | Record assumptions and tests. Move approved decisions into the relevant specification |
| What was verified at the time? | [Document map](document-map.en.md) and [archive](history/README.en.md) | Keep dated evidence intact |

Write a dated handoff with changes, decisions and next steps. Update entry links when a handoff changes. Check deployment separately from Git history.

## Maintenance

1. Inspect `git status -sb`, `git log -1 --oneline` and `git worktree list`. Check remote refs and PRs as needed. A read-only handoff needs no installation or running services.
2. Read the relevant [rules](rules/README.en.md) and task IDs. Use the [branch guide](branches.en.md) when milestone numbers overlap.
3. Update both languages and cross-links. Preserve historical references and record the checks actually run. Commits, pushes and releases require authorization.
