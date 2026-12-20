# 本地开发

[English](local-development.en.md) · **简体中文**

## 安装与启动

在仓库根目录使用 Node.js 24 LTS、pnpm 11、Python 3.14.3 和 uv 0.11.x。

```powershell
pnpm install --frozen-lockfile
uv sync --project apps/api --locked
```

分别在两个终端运行 `pnpm dev:api` 与 `pnpm dev:web`。Windows 上也可以通过 `pnpm local-services:start` 管理开发服务，用 `pnpm local-services:status` 查看状态、用 `pnpm local-services:stop` 停止。受管入口和端口冲突处理见 [Windows 启动规则](../development/rules/operations.md#104-codex-windows-本地服务启动规则)。

| 入口 | 地址 |
| --- | --- |
| Web | [localhost:3000](http://localhost:3000) |
| API | [localhost:8000](http://localhost:8000) |
| OpenAPI 交互文档 | [localhost:8000/docs](http://localhost:8000/docs) |
| 健康检查 | [localhost:8000/health](http://localhost:8000/health) |

开发服务仅用于本机。外部 AI 默认关闭，真实邮件需显式启用。Windows 凭据管理器保存 AI API 密钥和 SMTP 密码，SQLite 保存凭据引用。

在已获授权且环境已配置时，可用 `pnpm check:runner-live` 检查本地 Runner。环境准备、镜像管理与验证范围见 [项目约束](../development/rules/operations.md#106-dockerwsl-runner-安装长任务与只读容器规则)。

## 检查变更

| 命令 | 检查范围 |
| --- | --- |
| `pnpm check:markdown` · `pnpm check:structure` | 文档和仓库结构 |
| `pnpm check:api` · `pnpm check:web` | 后端与前端质量检查 |
| `pnpm check:contract-drift` | OpenAPI 与生成制品是否一致 |
| `pnpm release-readiness` | 完整门禁，包括生产构建、端到端测试、治理和契约检查 |

本地与 GitHub Actions 共用根目录 [package.json](../../package.json) 中的检查命令。
