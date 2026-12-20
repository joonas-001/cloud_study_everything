# 分支与开放 PR

[English](branches.en.md) · **简体中文**

2026-12-20 核对，比较基准为 [`main@3ed8465`](https://github.com/joonas-001/cloud_study_everything/commit/3ed8465)。冲突清单记录整理文档前的快照。后续改动可能新增冲突。

## 四个仍需独立审阅的 PR

| PR 与提交 | 功能和关系 | 与基准冲突的文件 |
| --- | --- | --- |
| [#27](https://github.com/joonas-001/cloud_study_everything/pull/27) · `e5e0978` | 置顶反馈入口、提交指引与检查。独立于身份功能 | `README.md`、`TODO.md`、`docs/contributing/reporting-issues.md` |
| [#28](https://github.com/joonas-001/cloud_study_everything/pull/28) · `86e0406` | 多用户数据归属、登录认证和会话 | `README.md`、`TODO.md`、`docs/project-status.md` 以及 `apps/web/` 下的 `e2e/experience-acceptance.spec.ts`、`src/app/globals.css`、`src/components/app-shell.tsx` |
| [#29](https://github.com/joonas-001/cloud_study_everything/pull/29) · `87e25d4` | 草稿。在 #28 上增加隐私、导出和删除流程 | #28 的六项，另有 `apps/web/src/components/system-settings.tsx` |
| [#30](https://github.com/joonas-001/cloud_study_everything/pull/30) · `3c0ac39` | 在 #29 上增加支持和运维控制 | 与 #29 同七项 |

四个分支与主线的共同祖先均为 `305986a`。`git rev-list --left-right --count` 对 #28→#29 和 #29→#30 均返回 `0 1`，每层各多一次提交。直接合入 #30 会同时带入前两层。#29 的草稿状态和每层验收仍须分别处理。

**建议整合顺序**　先单独核对 #27 与已有反馈渠道，保留私密安全报告入口。另从最新主线逐层比对 #28、#29、#30 的增量，依次复核身份与隔离、隐私生命周期、最小权限与运维。保留新导航、双语文档、学习记录与授权，重验迁移、回滚和端到端流程。不要整文件覆盖或因下一层包含上一层就关闭 PR。

## 已合入与独立成果

- 核对时 GitHub 有 61 个分支。52 个旧分支的顶端提交可以从主线追溯。另外 3 个分支经压缩合并，完整文件树分别与 [#61](https://github.com/joonas-001/cloud_study_everything/pull/61)、[#62](https://github.com/joonas-001/cloud_study_everything/pull/62)、[#63](https://github.com/joonas-001/cloud_study_everything/pull/63) 相同。备份后移除了这 55 个旧分支，合并历史仍在。
- 清理后、创建本次文档 PR 前，GitHub 保留主线、上表四个 PR 来源分支和 `joonas-001-patch-1`。后者的 README 标题改动尚未证实与主线等价。
- 本地另有独立的多用户合成验收、前端多语言、历史运维和治理资料。仅将验收边界纳入交接，未将候选代码、数据库或本机制品并入主线。

## 不同分支的编号

主线 `M9-001` 等指个人知识工作台，`M10-001` 指 AI 辅导。候选分支的 9B–9F 指多用户准备，M10 指前端体验与多语言。记录任务时带上分支和功能名。旧阶段编号不同，不据此取消、替换或重开任务。

复核时比较目标提交的完整树和历史，在独立检出中处理候选。`git merge-tree --write-tree --name-only --no-messages <基准> <候选>` 可复查冲突，命令会写入 Git 对象，不改当前文件或分支。纯只读接管只查已有报告和提交。
