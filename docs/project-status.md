# 云奕学项目状态

[English](project-status.en.md) · **简体中文**

2026-12-20 · 产品基准 [`main@3ed8465`](https://github.com/joonas-001/cloud_study_everything/commit/3ed8465)。[接手工作](operations/context-handoff-2026-12-20.md) · [待办编号](../TODO.md) · [文档地图](development/document-map.md)

## 能使用什么

| 范围 | 主线已有证据 | 还缺什么 |
| --- | --- | --- |
| 算法学习 | 默认 `algorithm@0.2.2`，支持基础测评、学习计划、练习、订正、延迟复习与学习记录 | `0.3.0` 完成技术验收，保持 `draft` 且 `intake: closed`。待 M8B-002 来源复核与 M8G-001 决定 |
| 代码与能力 | 授权隔离环境支持 C++、Python。按测试范围记录通过和延迟复测 | 超限或环境不可用时不能执行。提交、流程完成和测试通过不能代替整体掌握 |
| 目标与市场 | 可区分学习、备考与职业方向。市场比较有合成数据边界 | 实际研究须遵守来源间隔、估价、限额和逐次确认。个人真实求职动作仍受证据限制 |
| 部署与用户 | 6D 有单用户私有部署和远程执行历史验收 | 未核实当前云端版本。多用户候选未放行，不能开放注册、邀请或发布 |
| 终端 | 浏览器承载网页，仓库文档有中英文入口 | 未发布桌面端或手机安装包。双语文档覆盖不代表应用已全面多语化 |

## 最近的主线变化

- [#61](https://github.com/joonas-001/cloud_study_everything/pull/61) 合入首页和十个内页的学习流程、目标、复习、记录、通知、设置及交互测试。手机主导航按首页、目标、学习、记录排列。旧 `/more` 转向目标，通知和设置独立。见[文案核对](design/inner-page-copy-audit.md)。
- [#62](https://github.com/joonas-001/cloud_study_everything/pull/62) 简化 Windows 快速启动，[#63](https://github.com/joonas-001/cloud_study_everything/pull/63) 调整双语首页链接。三次主线 CI 记录为 [#61](https://github.com/joonas-001/cloud_study_everything/actions/runs/50481334895)、[#62](https://github.com/joonas-001/cloud_study_everything/actions/runs/50571169338)、[#63](https://github.com/joonas-001/cloud_study_everything/actions/runs/50572557999)，均为成功。它们不证明云端已部署相同版本。
- [#27–30 的内容和冲突](development/branches.md)仍单列。候选线 9F 为 `no_go`，9G 未获授权。独立前端工作树的旧进度不能代替主线验收。

## 下一次决定

先选一个问题。若要验证学习效果，读[产品讨论](development/product-decisions.md)并限定一个算法单元。若要继续工程整合，先确认 [GIT-002](../TODO.md) 中哪一层可以处理。若要调整容量、迁服或上架，先取当前实测和报价。各项都尚待单独确认。

查早期阶段请看[状态快照](development/history/project-status.md)、[8G 验收](architecture/milestone-8g-validation.md)和[6D 验收](operations/milestone-6d-validation.md)。
