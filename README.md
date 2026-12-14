# ☁️ Yuni <a name="yunyixue"></a>

**English** · [简体中文](README.zh-CN.md)

<p align="center"><img src="docs/assets/yuni.svg" width="332" alt="Yuni" /></p>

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
