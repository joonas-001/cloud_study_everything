# 按任务查找开发文档

[English](document-map.en.md) · **简体中文**

新会话先读[交接](../operations/context-handoff-2026-12-20.md)，再按当前问题选一行。这里索引主线 `3ed8465` 已收录的文档及本轮新入口。各阶段的验证报告只说明当时的提交、环境和验证范围。

## 接手与核对进度

| 要解决的问题 | 阅读入口 | 需要核实时 |
| --- | --- | --- |
| 这个项目提供什么 | [仓库首页](../../README.zh-CN.md) · [文档首页](../README.md) | [开发入口](README.md) |
| 现在交付到哪里 | [项目状态](../project-status.md) · [待办账本](../../TODO.md) | [分支清单](branches.md) · [历史记录](history/) |
| 这一步可以做什么 | [协作规则](../../AGENTS.md) · [专项规则](rules/) | [许可证译文](../../LICENSE.zh-CN.md) · [许可原文](../../LICENSE.md) |
| 如何判断下个方向 | [产品讨论与待确认项](product-decisions.md) | [同类学习平台调研](../research/github-open-source-gap-analysis.md) |

## 运行、验证与报告问题

| 要解决的问题 | 阅读入口 | 可复核文件 |
| --- | --- | --- |
| 本地怎么启动和调试 | [本地开发](../contributing/local-development.md) · [API](../../apps/api/README.md) · [Web](../../apps/web/README.md) | [API 契约](../../contracts/api/openapi.json) |
| 本地检查与 CI 如何对应 | [根脚本](../../package.json) · [仓库检查](../../tools/repo_checks.py) | [环境准备](../../.github/actions/setup-project/action.yml) · [CI 工作流](../../.github/workflows/ci.yml) · [端到端入口](../../tools/run_e2e.mjs) |
| 普通问题如何反馈 | [提交指南](../contributing/reporting-issues.md) · [Issues 流程研究](../research/github-issues-workflow.md) | [分类规则](../../governance/issues-v1.json) · [入口配置](../../.github/ISSUE_TEMPLATE/config.yml) · [缺陷](../../.github/ISSUE_TEMPLATE/bug.yml) · [内容](../../.github/ISSUE_TEMPLATE/content.yml) · [功能](../../.github/ISSUE_TEMPLATE/feature.yml) |
| 安全问题如何私下报告 | [安全报告流程](../../SECURITY.zh-CN.md) | 公开 Issue 中不要附上凭据、个人数据或可利用细节。 |

## 学习流程与能力证据

| 要解决的问题 | 设计依据 | 验证记录与实现线索 |
| --- | --- | --- |
| 如何从基础测评生成学习计划 | [测评访谈](../architecture/diagnostic-interview.md) · [学习规划](../architecture/learning-planning.md) | [8C 确定性自适应测评](../architecture/milestone-8c-validation.md) · [测评到练习的测试](../../apps/web/e2e/diagnostic.spec.ts) |
| 练习、纠错和复习何时算完成 | [学习执行](../architecture/learning-execution.md) · [复习策略研究](../research/review-policy.md) | [8D 任务与分支条件](../architecture/milestone-8d-validation.md) · [8E 能力档案与校准](../architecture/milestone-8e-validation.md) · [运行环境注册表](../../runtimes/registry.yaml) |
| 如何解释市场比较和求职记录 | [目标、市场研究与求职实践](../architecture/monetization-and-continuous-update.md) | [5B 历史审计](../operations/evidence/milestone-5b-audit-2026-07-29.md) · [研究注册表](../../readiness/market-research-registry-v1.json) · [费用策略](../../readiness/policies/deepseek-v4-flash-budget-v1.json) |

## 课程与技能包

先查[技能包系统](../architecture/skill-pack-system.md)与[注册表](../../skill-packs/registry.yaml)，再按学习记录中锁定的版本查课程说明。保留历史版本，避免把后续内容套到旧记录上。

- 历史课程说明有 [0.1.0](../../skill-packs/algorithm/versions/0.1.0/curriculum/README.md)、[0.2.0](../../skill-packs/algorithm/versions/0.2.0/curriculum/README.md)、[0.2.1](../../skill-packs/algorithm/versions/0.2.1/curriculum/README.md)。
- 默认入口是 [0.2.2](../../skill-packs/algorithm/versions/0.2.2/curriculum/README.md)。[0.3.0](../../skill-packs/algorithm/versions/0.3.0/curriculum/README.md) 已通过技术验收，入口仍关闭。

| 阶段 | 文档 | 可复核文件 |
| --- | --- | --- |
| 8A 范围与能力图 | [算法学习内核方案](../architecture/milestone-8-learning-core.md) · [内容规格](../architecture/milestone-8a-learning-core-spec.md) | [机器可读规格](../architecture/milestone-8a-spec.json) · [检查脚本](../../tools/validate_milestone_8a_spec.py) |
| 8B 课程与测评内容 | [内容验证](../architecture/milestone-8b-validation.md) | [测评题目](../architecture/milestone-8b-diagnostic-content.json) · [追问](../architecture/milestone-8b-diagnostic-followups.json) |
| 8C–8E 学习流程 | 见上方“学习流程与能力证据” | 按版本和能力范围对照任务与复测 |
| 8F 反馈与隐私 | [反馈验证](../architecture/milestone-8f-validation.md) | [反馈预览测试](../../apps/web/e2e/issue-reporting.spec.ts) |
| 8G 验收与入口 | [技术验收](../architecture/milestone-8g-validation.md) | [内容复核](../../governance/milestone-8g-content-review-v1.json) · [运行任务检查](../../tools/verify_milestone_8g_runner_tasks.py) |

## 界面与交互

- 查当前导航、文案和行为时，先对照[导航定义](../../apps/web/src/lib/navigation.ts)、[内页文案核对](../design/inner-page-copy-audit.md)和[体验测试](../../apps/web/e2e/experience-acceptance.spec.ts)。
- 查设计依据时，参阅[初版视觉方向](../design/visual-direction.md)、[7A 体验基线](../design/milestone-7a-experience-baseline.md)、[前端重设计](../design/milestone-7-frontend-redesign.md)、[7E 设计系统](../design/milestone-7e-design-system.md)与 [7F 体验验收](../design/milestone-7f-experience-acceptance.md)。早期截图和导航名称只适用于对应版本。

## 私有部署、备份与回滚

先读[部署架构](../architecture/internet-deployment.md)，核对本次授权。下列文档用于查证，重启、迁移、回滚以及访问云资源均须在授权范围内进行。

| 要解决的问题 | 操作手册 | 历史证据 |
| --- | --- | --- |
| 如何验证备份可恢复 | [加密备份与恢复](../operations/backup-and-restore.md) | [6A 恢复演练](../operations/evidence/milestone-6a-backup-restore-2026-08-09.md) |
| 如何理解私人候选环境 | [6B 私有预发布](../operations/private-preview.md) | [单用户策略目录](../../deployment/policies/) |
| 如何核对数据迁移和远程执行 | [6C 演练手册](../operations/milestone-6c.md) | [迁移记录](../operations/evidence/milestone-6c-migration-2026-08-15.md) · [6C 验证](../operations/milestone-6c-validation.md) |
| 首次受控上线验证了什么 | [6D 运行手册](../operations/milestone-6d.md) | [6D 验收、成本与已知限制](../operations/milestone-6d-validation.md) |
