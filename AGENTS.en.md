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
