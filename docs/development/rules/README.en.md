# Rules by task

**English** · [简体中文](README.md)

Start with [current instructions](../../../AGENTS.en.md) and [project status](../../project-status.en.md). The English guides below link to the original Chinese sections from `3ed8465`. Use only the sections relevant to the task. Historical approvals apply to their original scope.

| Guide | Original Chinese lines |
| --- | --- |
| [Product, technology and service decisions](product.en.md) | 7–58 |
| [Milestone decisions and delivery history](milestones.en.md) | 59–100, 101–150, 151–225, 226–283, 284–385, 520–535 |
| [Collaboration, evidence and engineering](engineering.en.md) | 386–490 |
| [Takeover, tracking and bilingual maintenance](workflow.en.md) | 491–519, 536–598 |
| [Service, pricing and isolated runner procedures](operations.en.md) | 599–716 |

## Original English guide from 3ed8465

The following verbatim extract preserves earlier wording. The repository now uses separate English and Chinese READMEs. PR titles must be in English. Use Chinese for PR descriptions and progress updates. See the [current guidance](../../../AGENTS.en.md) for active links and the [original rule sources (Chinese)](README.md#11-规则来源).

```markdown
# Project instructions

**English** · [简体中文](AGENTS.md)

This English guide summarizes the binding repository instructions. Consult the complete Chinese edition for exact requirements, milestone decisions, and approved scope.

- Build for the project owner first. Core local learning must work without an account, cloud storage, community services, or external AI.
- Assess skills using evidence from defined tasks. Preserve sources, exact skill pack versions, assessment history, and the scope of each piece of evidence.
- Use Next.js and FastAPI with SQLite for the local stack. Use Node.js 24 LTS, pnpm, Python 3.14.3, and uv with the repository lockfiles. Manage schema changes through Alembic and keep the generated API contracts in sync.
- Run learner code only through the approved, isolated runner. Treat user input, AI responses, external sources, and third-party packages as untrusted.
- Keep credentials and private data out of the repository. Follow the recorded approvals before using external AI, downloading software, spending money, or changing a deployment.
- Update the English and Chinese versions together when changing maintained content. Prefer concise English Git commit and GitHub pull request titles. Keep both language sections in the root README, with English first and in-page links between the two sections. Keep the standalone Chinese copy in sync. Route links to the matching language across the README, index, security policy, and license. Label links to documents that have no translation yet. See the [bilingual maintenance rules (中文)](AGENTS.md#双语仓库首页).

Read the [local development guide](docs/contributing/local-development.en.md) and [task tracker guide](TODO.en.md) before starting work.
```
