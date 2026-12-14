# ☁️ Yuni <a name="yunyixue"></a>

**English** · [简体中文](#云奕学) · [中文独立页](README.zh-CN.md)

<p align="center"><img src="docs/assets/yuni.svg" width="332" alt="云奕学 · Yuni" /></p>

<h2 align="center">Learn algorithms by doing</h2>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-172341?style=flat-square&amp;logo=nextdotjs" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-087E78?style=flat-square&amp;logo=fastapi&amp;logoColor=white" />
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-3558B4?style=flat-square&amp;logo=sqlite&amp;logoColor=white" />
  <a href="LICENSE.md"><img alt="PolyForm Noncommercial 1.0.0" src="https://img.shields.io/badge/PolyForm-Noncommercial-5157BF?style=flat-square" /></a>
</p>

<p align="center"><a href="#quick-start">🚀 Quick start</a> &nbsp; · &nbsp; <a href="docs/README.en.md">📚 Docs</a> &nbsp; · &nbsp; <a href="docs/project-status.en.md">🗺️ Roadmap</a> &nbsp; · &nbsp; <a href="docs/contributing/reporting-issues.en.md">💬 Feedback</a> &nbsp; · &nbsp; <a href="SECURITY.md">🔒 Security</a></p>

![Homepage preview · Sample data](docs/assets/homepage.png)

<p align="center"><sub>Homepage preview · Sample data</sub></p>

Yuni is a local-first AI learning platform, currently for its owner’s personal use. Its first skill pack covers algorithms.

Start with a programming and math diagnostic, then follow a plan for learning, practice, and review. Yuni records attempts, corrections, and follow-up assessments so you can see which skills you’ve demonstrated. Coding exercises focus on C++ and also support Python.

## ✨ What’s available <a name="whats-available"></a>

- **🧭 Diagnostics and study plans.** Complete a local diagnostic, save a plan, and track study tasks, corrections, and reviews.
- **💻 Coding exercises.** Use a configured, isolated runner to practice C++ and Python. Passing tests and passing a later reassessment provide separate evidence for the specific skill tested.
- **🎯 Readiness by goal.** Identify skill gaps for exams, personal study, or career goals. Comparisons across employment, freelance work, and product development use synthetic market examples.

The default skill pack is `algorithm@0.2.2`. Version `0.3.0` has completed technical validation and remains disabled. The current deployment is private and single-user. See the [milestone status](docs/project-status.en.md).

## 🚀 Quick start <a name="quick-start"></a>

Use Node.js 24 LTS, pnpm 11, Python 3.14.3, and uv 0.11.x. Install the locked dependencies from the repository root.

```powershell
pnpm install --frozen-lockfile
uv sync --project apps/api --locked
```

Run `pnpm dev:api` and `pnpm dev:web` in separate terminals, then open [localhost:3000](http://localhost:3000). The development servers run without account authentication. Access them from your own machine only.

For Windows service commands, API addresses, and checks, see the [local development guide](docs/contributing/local-development.en.md).

## 🗂️ Repository layout <a name="repository-layout"></a>

| Directory | Contents |
| --- | --- |
| [apps/web](apps/web/README.en.md) · [apps/api](apps/api/README.en.md) | Next.js frontend, FastAPI backend, and SQLite migrations |
| [skill-packs](skill-packs/) · [readiness](readiness/) | Versioned curricula, assessment policies, and synthetic market data |
| [contracts](contracts/) | Interfaces for the API, skill packs, and runner |
| [runtimes](runtimes/) · [deployment](deployment/) | Isolated runtimes and deployment configuration |
| [governance](governance/) · [tools](tools/) | Project policies, checks, and maintenance scripts |
| [docs](docs/README.en.md) | Design, architecture, operations, and validation |

Before making changes, read the [project instructions](AGENTS.en.md) and [task tracker guide](TODO.en.md). For security issues, use the [private reporting process](SECURITY.md).

## ⚖️ License <a name="license"></a>

The project’s code and documentation use the [PolyForm Noncommercial License 1.0.0](LICENSE.md). Commercial use of the software requires separate permission from the copyright holder. Third-party material follows its own license. Users can apply the skills they learn and use their own work for employment, freelance work, or a business.

## ☁️ 云奕学 <a name="云奕学"></a>

[English](#yunyixue) · **简体中文**

<p align="center"><img src="docs/assets/yuni.svg" width="332" alt="云奕学 · Yuni" /></p>

<h2 align="center">让学习不再枯燥</h2>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-172341?style=flat-square&amp;logo=nextdotjs" />
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-087E78?style=flat-square&amp;logo=fastapi&amp;logoColor=white" />
  <img alt="SQLite" src="https://img.shields.io/badge/SQLite-3558B4?style=flat-square&amp;logo=sqlite&amp;logoColor=white" />
  <a href="LICENSE.md"><img alt="PolyForm Noncommercial 1.0.0" src="https://img.shields.io/badge/PolyForm-Noncommercial-5157BF?style=flat-square" /></a>
</p>

<p align="center"><a href="#快速开始">🚀 快速开始</a> &nbsp; · &nbsp; <a href="docs/README.md">📚 文档</a> &nbsp; · &nbsp; <a href="docs/project-status.md">🗺️ 项目进度</a> &nbsp; · &nbsp; <a href="docs/contributing/reporting-issues.md">💬 反馈</a> &nbsp; · &nbsp; <a href="SECURITY.zh-CN.md">🔒 安全</a></p>

![新版首页预览 · 使用示例数据](docs/assets/homepage.png)

<p align="center"><sub>新版首页预览 · 使用示例数据</sub></p>

云奕学是一个本地优先的 AI 技能学习平台。目前仅供项目所有者使用，首个技能包是算法。

从编程与数学基础诊断开始，按计划学习、练习和复习。系统保存练习结果、纠错记录和复测证据，按具体能力展示进展。算法练习以 C++ 为主，也支持 Python。

### ✨ 当前可用 <a name="当前可用"></a>

- **🧭 诊断与学习**：完成本地诊断，保存学习计划，跟进任务、纠错和复习。
- **💻 代码练习**：通过配置好的隔离 Runner 运行 C++ 和 Python 练习。测试通过和延迟复测分别提供对应任务范围的证据。
- **🎯 目标准备度**：按考试、纯学习或职业等目标查看能力缺口。就业、接单和产品化的市场对比提供合成示例。

默认学习入口为 `algorithm@0.2.2`。`0.3.0` 已完成技术验收，入口仍关闭。当前部署面向单用户私有使用。[查看里程碑状态](docs/project-status.md)

### 🚀 快速开始 <a name="快速开始"></a>

开发环境需要 Node.js 24 LTS、pnpm 11、Python 3.14.3 和 uv 0.11.x。在仓库根目录安装锁定依赖：

```powershell
pnpm install --frozen-lockfile
uv sync --project apps/api --locked
```

在两个终端分别执行 `pnpm dev:api` 和 `pnpm dev:web`，然后打开 [本地学习页面](http://localhost:3000)。本地开发服务没有账号认证，请仅从本机访问。

Windows 开发服务管理、API 地址和验证命令见 [本地开发指南](docs/contributing/local-development.md)。

### 🗂️ 仓库结构 <a name="仓库结构"></a>

| 目录 | 内容 |
| --- | --- |
| [apps/web](apps/web/README.md) · [apps/api](apps/api/README.md) | Next.js 前端、FastAPI 后端与 SQLite 迁移 |
| [skill-packs](skill-packs/) · [readiness](readiness/) | 版本化课程、评估策略与合成市场数据 |
| [contracts](contracts/) | API、技能包、Runner 等跨模块协议 |
| [runtimes](runtimes/) · [deployment](deployment/) | 隔离运行环境与部署配置 |
| [governance](governance/) · [tools](tools/) | 治理规则、工程检查与维护脚本 |
| [docs](docs/README.md) | 设计、架构、运维和验证文档 |

开发前请阅读 [项目约束](AGENTS.md) 和 [待办](TODO.md)。安全问题通过 [私密报告流程](SECURITY.zh-CN.md) 提交。

### ⚖️ 许可证 <a name="许可证"></a>

项目代码与文档采用 [PolyForm Noncommercial License 1.0.0 中文译文](LICENSE.zh-CN.md)。商业使用云奕学软件须另获版权所有者许可。第三方内容遵循各自许可。用户可利用所学技能和自己创作的成果就业、接单或创业。
