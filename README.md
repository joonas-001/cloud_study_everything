# Yunyixue (云奕学)

**English** · [简体中文](README.zh-CN.md)

Yunyixue is a local-first AI learning platform, currently for its owner’s personal use. Its first skill pack covers algorithms.

Start with a programming and math diagnostic, then follow a plan for learning, practice, and review. Yunyixue records attempts, corrections, and follow-up assessments so you can see which skills you’ve demonstrated. Coding exercises focus on C++ and also support Python.

[Local development (中文)](docs/contributing/local-development.md) · [Documentation (中文)](docs/README.md) · [Project status (中文)](docs/project-status.md) · [Report an issue](docs/contributing/reporting-issues.md)

## What’s available

- **Diagnostics and study plans.** Complete a local diagnostic, save a plan, and track study tasks, corrections, and reviews.
- **Coding exercises.** Use a configured, isolated runner to practice C++ and Python. Passing tests and passing a later reassessment provide separate evidence for the specific skill tested.
- **Readiness by goal.** Identify skill gaps for exams, personal study, or career goals. Comparisons across employment, freelance work, and product development use synthetic market examples.

The default skill pack is `algorithm@0.2.2`. Version `0.3.0` has completed technical validation and remains disabled. The current deployment is private and single-user. See the [milestone status (中文)](docs/project-status.md).

## Quick start

Use Node.js 24 LTS, pnpm 11, Python 3.14.3, and uv 0.11.x. Install the locked dependencies from the repository root.

```powershell
pnpm install --frozen-lockfile
uv sync --project apps/api --locked
```

Run `pnpm dev:api` and `pnpm dev:web` in separate terminals, then open [localhost:3000](http://localhost:3000). The development servers run without account authentication. Access them from your own machine only.

For Windows service commands, API addresses, and checks, see the [local development guide (中文)](docs/contributing/local-development.md).

## Repository layout

| Directory | Contents |
| --- | --- |
| [apps/web](apps/web/) · [apps/api](apps/api/) | Next.js frontend, FastAPI backend, and SQLite migrations |
| [skill-packs](skill-packs/) · [readiness](readiness/) | Versioned curricula, assessment policies, and synthetic market data |
| [contracts](contracts/) | Interfaces for the API, skill packs, and runner |
| [runtimes](runtimes/) · [deployment](deployment/) | Isolated runtimes and deployment configuration |
| [governance](governance/) · [tools](tools/) | Project policies, checks, and maintenance scripts |
| [docs](docs/) | Design, architecture, operations, and validation |

Before making changes, read the [project instructions (中文)](AGENTS.md) and [task tracker (中文)](TODO.md). For security issues, use the [private reporting process](SECURITY.md).

## License

The project’s code and documentation use the [PolyForm Noncommercial License 1.0.0](LICENSE.md). Commercial use of the software requires separate permission from the copyright holder. Third-party material follows its own license. Users can apply the skills they learn and use their own work for employment, freelance work, or a business.
