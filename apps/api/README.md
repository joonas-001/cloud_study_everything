# 云奕学 API

[English](README.en.md) · **简体中文**

FastAPI 服务负责诊断、学习计划与执行、评估证据、复习、通知和目标准备度。SQLite 数据由 SQLAlchemy 访问，数据库结构由 Alembic 迁移。

## 从哪里改

| 内容 | 位置 |
| --- | --- |
| 服务和业务逻辑 | [src/cloud_study_api](src/cloud_study_api/) |
| 数据库迁移 | [migrations](migrations/) |
| API 与业务测试 | [tests](tests/) |
| 对外接口契约 | [contracts/api](../../contracts/api/) |

从仓库根目录运行 `pnpm dev:api`。启动后可打开 [API 文档](http://localhost:8000/docs)。后端变更用 `pnpm check:api` 验证。接口变化时运行 `pnpm generate:contracts` 更新制品，再用 `pnpm check:contract-drift` 检查一致性。

## 运行边界

- 启动时校验内置技能包。学习记录引用精确版本，代码练习通过独立的隔离 Runner 执行。
- 本地诊断和规划使用确定性规则。真实市场综合仅支持受管的 DeepSeek 模型，受外发确认、来源范围、冷却期和预算限制。
- 来源变化与市场结论进入审查流程。用户确认后才能调整计划。就业实验只记录用户在应用外手动完成的动作。

详见 [本地开发](../../docs/contributing/local-development.md)、[学习执行](../../docs/architecture/learning-execution.md) 和 [市场研究](../../docs/architecture/monetization-and-continuous-update.md)。
