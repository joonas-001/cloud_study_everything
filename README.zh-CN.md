# ☁️ 云奕学

[English](README.md) · **简体中文**

<p align="center"><img src="docs/assets/yuni.svg" width="332" alt="云奕学 · Yuni" /></p>

<h2 align="center">让学习不再枯燥</h2>

<p align="center">
  <a href="https://github.com/vercel/next.js"><img alt="Next.js" src="https://img.shields.io/badge/Next.js-172341?style=flat-square&amp;logo=nextdotjs" /></a>
  <a href="https://github.com/fastapi/fastapi"><img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-087E78?style=flat-square&amp;logo=fastapi&amp;logoColor=white" /></a>
  <a href="https://github.com/sqlite/sqlite"><img alt="SQLite" src="https://img.shields.io/badge/SQLite-3558B4?style=flat-square&amp;logo=sqlite&amp;logoColor=white" /></a>
  <a href="https://github.com/polyformproject/polyform-licenses"><img alt="PolyForm Noncommercial 1.0.0" src="https://img.shields.io/badge/PolyForm-Noncommercial-5157BF?style=flat-square" /></a>
</p>

<p align="center"><a href="#快速开始">🚀 快速开始</a> &nbsp; · &nbsp; <a href="docs/README.md">📚 文档</a> &nbsp; · &nbsp; <a href="docs/project-status.md">🗺️ 项目进度</a> &nbsp; · &nbsp; <a href="docs/contributing/reporting-issues.md">💬 反馈</a> &nbsp; · &nbsp; <a href="SECURITY.zh-CN.md">🔒 安全</a></p>

![新版首页预览 · 使用示例数据](docs/assets/homepage.png)

<p align="center"><sub>新版首页预览 · 使用示例数据</sub></p>

云奕学是一个本地优先的 AI 技能学习平台。目前仅供项目所有者使用，首个技能包是算法。

从编程与数学基础诊断开始，按计划学习、练习和复习。系统保存练习结果、纠错记录和复测证据，按具体能力展示进展。算法练习以 C++ 为主，也支持 Python。

## ✨ 当前可用 <a name="当前可用"></a>

- **🧭 诊断与学习**：完成本地诊断，保存学习计划，跟进任务、纠错和复习。
- **随堂练习**　打开本地 `/learning`，用三组数字练习找出第一个最大值。可以查看本地提示、订正并返回课程。示例不写入学习记录。
- **💻 代码练习**：通过配置好的隔离 Runner 运行 C++ 和 Python 练习。测试通过和延迟复测分别提供对应任务范围的证据。
- **🎯 目标准备度**：按考试、纯学习或职业等目标查看能力缺口。就业、接单和产品化的市场对比提供合成示例。

默认学习入口为 `algorithm@0.2.2`。`0.3.0` 已完成技术验收，入口仍关闭。当前部署面向单用户私有使用。[查看里程碑状态](docs/project-status.md)

## 🚀 快速开始 <a name="快速开始"></a>

**Windows 首次使用**，先安装 [Node.js 24 LTS](https://nodejs.org/dist/latest-v24.x/)（普通 64 位电脑选以 `x64.msi` 结尾的文件，保留 Corepack）和 [Python 3.14.3](https://www.python.org/downloads/release/python-3143/)（选 Windows installer，勾选 **Add python.exe to PATH**）。

**1. 打开项目文件夹。** [下载项目 ZIP](https://github.com/joonas-001/cloud_study_everything/archive/refs/heads/main.zip)，右键选择“全部解压”。进入能看到 `package.json` 的文件夹，在文件资源管理器地址栏输入 `powershell`，按回车。已有源码可直接在该文件夹打开 PowerShell。

**2. 首次联网安装依赖。** 逐行执行，等每行结束再继续。若 Corepack 询问是否下载 pnpm 11，输入 `y` 并回车。

```powershell
python -m pip install --user "uv==0.11.*"
corepack.cmd pnpm install --frozen-lockfile
python -m uv sync --project apps/api --locked
```

**3. 启动并打开云奕学。** 第一行显示 `"status": "running"` 后再执行第二行。以后只需在同一文件夹打开 PowerShell，执行这两行。

```powershell
node tools/run_local_services.mjs start
Start-Process "http://127.0.0.1:3000/"
```

如果网页没打开，运行下面的命令检查状态。若显示 `running`，点击[本机首页](http://127.0.0.1:3000/)。服务没有登录保护，仅限本机使用。

```powershell
node tools/run_local_services.mjs status
```

关闭网页后，运行以下命令停止服务。

```powershell
node tools/run_local_services.mjs stop
```

其他系统的启动方式和检查命令见[本地开发指南](docs/contributing/local-development.md)。

## 🗂️ 仓库结构 <a name="仓库结构"></a>

| 目录 | 内容 |
| --- | --- |
| [apps/web](apps/web/README.md) · [apps/api](apps/api/README.md) | Next.js 前端、FastAPI 后端与 SQLite 迁移 |
| [skill-packs](skill-packs/) · [readiness](readiness/) | 版本化课程、评估策略与合成市场数据 |
| [contracts](contracts/) | API、技能包、Runner 等跨模块协议 |
| [runtimes](runtimes/) · [deployment](deployment/) | 隔离运行环境与部署配置 |
| [governance](governance/) · [tools](tools/) | 治理规则、工程检查与维护脚本 |
| [docs](docs/README.md) | 设计、架构、运维和验证文档 |

开发前请阅读 [项目约束](AGENTS.md) 和 [待办](TODO.md)。安全问题通过 [私密报告流程](SECURITY.zh-CN.md) 提交。

<details>
<summary><strong>参考项目与 GitHub 仓库</strong></summary>

以下项目是我们在[学习平台调研](docs/research/github-open-source-gap-analysis.md)、界面评审和制定协作规范时参考的案例。点击项目名可打开对应仓库。

| 参考方向 | 项目 |
| --- | --- |
| 课程路径与编程练习 | [freeCodeCamp](https://github.com/freeCodeCamp/freeCodeCamp) · [Exercism](https://github.com/exercism/website) · [Exercism C++](https://github.com/exercism/cpp) |
| 答题反馈与个性化教学 | [Oppia](https://github.com/oppia/oppia) · [OpenTutor](https://github.com/zijinz456/OpenTutor) · [BloomTutor](https://github.com/Li-Evan/BloomTutor) · [ChatTutor](https://github.com/HugeCatLab/ChatTutor) |
| 课程管理与离线学习 | [LearnHouse](https://github.com/learnhouse/learnhouse) · [Kolibri](https://github.com/learningequality/kolibri) · [Open edX](https://github.com/openedx/openedx-platform) |
| 界面评审与无障碍设计 | [taste-skill](https://github.com/Leonxlnx/taste-skill) · [GOV.UK Design System](https://github.com/alphagov/govuk-design-system) · [Carbon](https://github.com/carbon-design-system/carbon) · [Primer React](https://github.com/primer/react) |
| 问题反馈与协作规范 | [skills-manager](https://github.com/xingkongliang/skills-manager) · [AGENTS.md](https://github.com/agentsmd/agents.md) · [Telemt](https://github.com/telemt/telemt) |

</details>

## ⚖️ 许可证 <a name="许可证"></a>

项目代码与文档采用 [PolyForm Noncommercial License 1.0.0 中文译文](LICENSE.zh-CN.md)。商业使用云奕学软件须另获版权所有者许可。第三方内容遵循各自许可。用户可利用所学技能和自己创作的成果就业、接单或创业。
