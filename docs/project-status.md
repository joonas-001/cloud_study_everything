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

## 本地工作树进展

2026-12-31 · [STUDY-002](../TODO.md) 基于 `main@a5d2f5f`，尚未合入或部署。打开本地 `/learning`，已有测评、计划和任务优先展示。没有记录时可直接练习，读取失败时保留重试入口。桌面侧栏展开“学习工具”，手机展开“学习菜单”，可查看复习、学习情况和收件箱。设置独立可达。新增菜单和示例可切换中英文，原课和演示沿用中文。

示例沿用 [0.2.2 的首次最大值要求](../skill-packs/algorithm/versions/0.2.2/curriculum/learning.yaml)和[离线演示](../apps/web/src/components/lesson.tsx)。选错后可订正，提示、固定问答和演示均标记辅助。仅回环地址的本地模式在本标签页保存版本化示例标识、题号、选择下标、提示与订正标记。存储不可用时可继续作答。示例不调用 AI，不保存对话，不提交课程证据。带任务或复习参数的入口沿用原校验。学习效果仍需单独验证。

2027-01-01 · 修正 WebKit 焦点恢复后，`pnpm check:web` 通过，含 77 项单测和生产构建。用临时回环端口和模拟接口运行[学习页测试](../apps/web/e2e/learning-workspace.spec.ts)。Chrome 与 Firefox 桌面视口（1440 × 900）、Chrome 与 WebKit 手机视口（390 × 844）各通过 5 项，无重试。点击关闭或按 Esc 关闭后，焦点均回到侧栏“复习安排”。测试使用本机无头浏览器，未覆盖真机、真实后端或部署。

提交前用本机 Chrome 按仓库的桌面和 Pixel 7 配置各跑 8 项。除上述学习页用例外，保留了[跨视口复习入口](../apps/web/e2e/diagnostic.spec.ts)以及[键盘返回与慢速计划下的任务切换](../apps/web/e2e/experience-acceptance.spec.ts)的原断言，16 项全部通过。未运行完整的后端测评和提交链路。

## 最近的主线变化

- [#61](https://github.com/joonas-001/cloud_study_everything/pull/61) 合入首页和十个内页的学习流程、目标、复习、记录、通知、设置及交互测试。手机主导航按首页、目标、学习、记录排列。旧 `/more` 转向目标，通知和设置独立。见[文案核对](design/inner-page-copy-audit.md)。
- [#62](https://github.com/joonas-001/cloud_study_everything/pull/62) 简化 Windows 快速启动，[#63](https://github.com/joonas-001/cloud_study_everything/pull/63) 调整双语首页链接。三次主线 CI 记录为 [#61](https://github.com/joonas-001/cloud_study_everything/actions/runs/50481334895)、[#62](https://github.com/joonas-001/cloud_study_everything/actions/runs/50571169338)、[#63](https://github.com/joonas-001/cloud_study_everything/actions/runs/50572557999)，均为成功。它们不证明云端已部署相同版本。
- [#27–30 的内容和冲突](development/branches.md)仍单列。候选线 9F 为 `no_go`，9G 未获授权。独立前端工作树的旧进度不能代替主线验收。

## 下一次决定

先选一个问题。若要验证学习效果，读[产品讨论](development/product-decisions.md)并限定一个算法单元。若要继续工程整合，先确认 [GIT-002](../TODO.md) 中哪一层可以处理。若要调整容量、迁服或上架，先取当前实测和报价。各项都尚待单独确认。

查早期阶段请看[状态快照](development/history/project-status.md)、[8G 验收](architecture/milestone-8g-validation.md)和[6D 验收](operations/milestone-6d-validation.md)。
