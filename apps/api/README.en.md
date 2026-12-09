# Yunyixue API

**English** · [简体中文](README.md)

The FastAPI service handles diagnostics, learning plans and activities, assessment evidence, reviews, notifications, and readiness by goal. SQLAlchemy accesses SQLite, and Alembic manages schema migrations.

## Where to make changes

| Area | Location |
| --- | --- |
| Service and business logic | [src/cloud_study_api](src/cloud_study_api/) |
| Database migrations | [migrations](migrations/) |
| API and business logic tests | [tests](tests/) |
| Public API contracts | [contracts/api](../../contracts/api/) |

From the repository root, run `pnpm dev:api`, then open the [interactive API docs](http://localhost:8000/docs). Use `pnpm check:api` for backend changes. If the interface changes, run `pnpm generate:contracts` to regenerate artifacts and `pnpm check:contract-drift` to verify them.

## Runtime boundaries

- On startup, the service validates built-in skill packs. Learning records reference exact versions. Coding exercises execute through a separate, isolated runner.
- Local diagnostics and planning use deterministic rules. Live market synthesis uses the approved DeepSeek model and requires confirmation for external data transfers. Source scope, cooldown periods, and budgets also apply.
- Source changes and market findings go through review. Changes to a learning plan require user confirmation. Employment experiments record actions users carry out manually outside the application.

See [Local development](../../docs/contributing/local-development.en.md), [Learning execution (中文)](../../docs/architecture/learning-execution.md), and [Market research (中文)](../../docs/architecture/monetization-and-continuous-update.md).
