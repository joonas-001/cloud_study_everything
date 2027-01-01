# ☁️ Yuni <a name="yunyixue"></a>

**English** · [简体中文](README.zh-CN.md)

<p align="center"><img src="docs/assets/yuni.svg" width="332" alt="Yuni" /></p>

<h2 align="center">Learn algorithms by doing</h2>

<p align="center">
  <a href="https://github.com/vercel/next.js"><img alt="Next.js" src="https://img.shields.io/badge/Next.js-172341?style=flat-square&amp;logo=nextdotjs" /></a>
  <a href="https://github.com/fastapi/fastapi"><img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-087E78?style=flat-square&amp;logo=fastapi&amp;logoColor=white" /></a>
  <a href="https://github.com/sqlite/sqlite"><img alt="SQLite" src="https://img.shields.io/badge/SQLite-3558B4?style=flat-square&amp;logo=sqlite&amp;logoColor=white" /></a>
  <a href="https://github.com/polyformproject/polyform-licenses"><img alt="PolyForm Noncommercial 1.0.0" src="https://img.shields.io/badge/PolyForm-Noncommercial-5157BF?style=flat-square" /></a>
</p>

<p align="center"><a href="#quick-start">🚀 Quick start</a> &nbsp; · &nbsp; <a href="docs/README.en.md">📚 Docs</a> &nbsp; · &nbsp; <a href="docs/project-status.en.md">🗺️ Roadmap</a> &nbsp; · &nbsp; <a href="docs/contributing/reporting-issues.en.md">💬 Feedback</a> &nbsp; · &nbsp; <a href="SECURITY.md">🔒 Security</a></p>

![Homepage preview · Sample data](docs/assets/homepage.png)

<p align="center"><sub>Homepage preview · Sample data</sub></p>

Yuni is a local-first AI learning platform, currently for its owner’s personal use. Its first skill pack covers algorithms.

Start with a programming and math diagnostic, then follow a plan for learning, practice, and review. Yuni records attempts, corrections, and follow-up assessments so you can see which skills you’ve demonstrated. Coding exercises focus on C++ and also support Python.

## ✨ What’s available <a name="whats-available"></a>

- **🧭 Diagnostics and study plans.** Complete a local diagnostic, save a plan, and track study tasks, corrections, and reviews.
- **Quick practice** on the local `/learning` page lets you find the first maximum in three lists, ask for hints, correct your choices and return to your course. The example leaves course records unchanged.
- **💻 Coding exercises.** Use a configured, isolated runner to practice C++ and Python. Passing tests and passing a later reassessment provide separate evidence for the specific skill tested.
- **🎯 Readiness by goal.** Identify skill gaps for exams, personal study, or career goals. Comparisons across employment, freelance work, and product development use synthetic market examples.

The default skill pack is `algorithm@0.2.2`. Version `0.3.0` has completed technical validation and remains disabled. The current deployment is private and single-user. See the [milestone status](docs/project-status.en.md).

## 🚀 Quick start <a name="quick-start"></a>

**First time on Windows?** Install [Node.js 24 LTS](https://nodejs.org/dist/latest-v24.x/) (choose the file ending in `x64.msi` for most PCs and keep Corepack enabled) and [Python 3.14.3](https://www.python.org/downloads/release/python-3143/) (choose the Windows installer and check **Add python.exe to PATH**).

**1. Open the project folder.** [Download the ZIP](https://github.com/joonas-001/cloud_study_everything/archive/refs/heads/main.zip), right-click it and choose **Extract All**. Open the folder containing `package.json`, type `powershell` in the File Explorer address bar and press Enter. If you already have the code, open PowerShell in that folder.

**2. Install dependencies once while online.** Run one line at a time. If Corepack asks to download pnpm 11, type `y` and press Enter.

```powershell
python -m pip install --user "uv==0.11.*"
corepack.cmd pnpm install --frozen-lockfile
python -m uv sync --project apps/api --locked
```

**3. Start Yuni and open the page.** Wait for `"status": "running"` before running the second line. Next time, open PowerShell in the same folder and run just these two lines.

```powershell
node tools/run_local_services.mjs start
Start-Process "http://127.0.0.1:3000/"
```

If the page doesn’t open, check the status below. If it says `running`, open the [local homepage](http://127.0.0.1:3000/). The services have no login protection. Use them only on your own computer.

```powershell
node tools/run_local_services.mjs status
```

After closing the page, stop the services with this command.

```powershell
node tools/run_local_services.mjs stop
```

See the [local development guide](docs/contributing/local-development.en.md) for other platforms and checks.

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

<details>
<summary><strong>Projects we studied · GitHub repositories</strong></summary>

We studied these projects for our [learning platform comparison](docs/research/github-open-source-gap-analysis.en.md), interface reviews, and collaboration guidelines.

| Topic | Projects |
| --- | --- |
| Course paths and coding practice | [freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp) · [Exercism](https://github.com/exercism/website) · [Exercism C++](https://github.com/exercism/cpp) |
| Feedback and adaptive lessons | [Oppia](https://github.com/oppia/oppia) · [OpenTutor](https://github.com/zijinz456/OpenTutor) · [BloomTutor](https://github.com/Li-Evan/BloomTutor) · [ChatTutor](https://github.com/HugeCatLab/ChatTutor) |
| Course management and offline learning | [LearnHouse](https://github.com/learnhouse/learnhouse) · [Kolibri](https://github.com/learningequality/kolibri) · [Open edX](https://github.com/openedx/openedx-platform) |
| Interface reviews and accessibility | [taste-skill](https://github.com/Leonxlnx/taste-skill) · [GOV.UK Design System](https://github.com/alphagov/govuk-design-system) · [Carbon](https://github.com/carbon-design-system/carbon) · [Primer React](https://github.com/primer/react) |
| Issue reporting and contributor guidance | [skills-manager](https://github.com/xingkongliang/skills-manager) · [AGENTS.md](https://github.com/agentsmd/agents.md) · [Telemt](https://github.com/telemt/telemt) |

</details>

## ⚖️ License <a name="license"></a>

The project’s code and documentation use the [PolyForm Noncommercial License 1.0.0](LICENSE.md). Commercial use of the software requires separate permission from the copyright holder. Third-party material follows its own license. Users can apply the skills they learn and use their own work for employment, freelance work, or a business.
