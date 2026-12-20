# Local development

**English** · [简体中文](local-development.md)

## Install and start

Use Node.js 24 LTS, pnpm 11, Python 3.14.3, and uv 0.11.x. Run these commands in the repository root.

```powershell
pnpm install --frozen-lockfile
uv sync --project apps/api --locked
```

Run `pnpm dev:api` and `pnpm dev:web` in separate terminals. On Windows, you can also manage the services with `pnpm local-services:start`, `pnpm local-services:status`, and `pnpm local-services:stop`. See the [Windows startup rules (中文)](../development/rules/operations.md#104-codex-windows-本地服务启动规则) for the managed launcher and port conflicts.

| Service | Address |
| --- | --- |
| Web | [localhost:3000](http://localhost:3000) |
| API | [localhost:8000](http://localhost:8000) |
| Interactive OpenAPI docs | [localhost:8000/docs](http://localhost:8000/docs) |
| Health check | [localhost:8000/health](http://localhost:8000/health) |

Run the development services for local access only. External AI is off by default, and sending real email requires explicit opt-in. Windows Credential Manager stores AI API keys and SMTP passwords. SQLite stores references to those credentials.

Once the local runner is authorized and configured, use `pnpm check:runner-live` to verify it. See the [runner rules (中文)](../development/rules/operations.md#106-dockerwsl-runner-安装长任务与只读容器规则) for setup, image management, and test coverage.

## Check changes

| Command | Coverage |
| --- | --- |
| `pnpm check:markdown` · `pnpm check:structure` | Documentation and repository structure |
| `pnpm check:api` · `pnpm check:web` | Backend and frontend checks |
| `pnpm check:contract-drift` | Consistency between OpenAPI and generated artifacts |
| `pnpm release-readiness` | Full suite, including a production build, end-to-end tests, and governance and contract checks |

Local development and GitHub Actions use the same scripts in the root [package.json](../../package.json).
