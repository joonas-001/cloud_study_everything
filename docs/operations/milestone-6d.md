# 第六里程碑 6D 受控上线运行手册

[English](milestone-6d.en.md) · **简体中文**

> 项目所有者已于 2026-08-21 授权实施 6D。本手册只适用于现有新加坡单实例、单一所有者、
> Tailscale 私有 HTTPS 和已确认的远程 Runner 范围；不授权真实 AI、真实来源、邮件、扩容、
> 公开注册、公开品牌发布或新增付费资源。

## 当前状态

首轮只读预检确认 API、Web、备份计时器和 Tailnet 节点正常；受控上线随后已完成。

远端主线为 `b213a91`，但云端存在 `app-pre-6acdaca-20260820T0920Z` 回退目录；8 个抽样
跟踪文件的 Git blob 哈希进一步确认当前应用为 7F 提交 `6acdaca`。项目所有者已确认采用
独立 6D 基线，并接受正式部署后云端界面回到当前主线基线。

浏览器同源 API 修复精确提交 `c781fe1` 已部署，旧 `5b4af16` 保留为回滚点；Draft PR #19
对应 GitHub Actions 运行 `32623662266` 共 22 项成功。真实数据库保持一致，Broker 继续持久
启用并接入 live API；十项矩阵、身份、备份、资源和自动回滚已复验。后续人工验收已完成，项目所有者已取消剩余观察时间。远端 Headless 浏览器限制仍见 [6D 验收记录](milestone-6d-validation.md)。

## 版本化启用边界

- 保留 `single-user-singapore-v1.json` 作为 6B／6C 的不可变关闭策略；
- 6D 使用 `single-user-singapore-v2.json`，版本 `1.1.0`，只把远程 Runner 改为启用；
- 6D 起新生成的每日加密备份必须显式记录策略版本 `1.1.0`；既有 `1.0.0` 备份保持可读，
  不改写历史制品；
- 外部 AI、真实来源和邮件继续为硬关闭；预算、单用户身份、Tailnet-only、SQLite、备份和
  日志规则不变；
- Broker 由独立 `cloud-study-runner` 身份运行，只有该身份属于 Docker 组；FastAPI 身份
  继续不能访问 Docker Socket；
- `tools/activate_controlled_live_ubuntu.sh` 只有在精确 app／Runner 提交标记、锁定镜像、
  Docker 版本、策略、服务单元、环境权限和零容器残留全部匹配时才允许启用；
- 激活脚本在 API 接入前重新执行十项矩阵，任一失败自动停止并禁用 Broker、恢复原环境文件
  并尝试恢复 API，不得带病继续。

## 正式执行顺序

1. 确认精确应用提交和 Runner 提交，记录 40 位 Git 哈希及 `git archive` SHA-256；
2. 本地完整 `release-readiness` 和对应 GitHub Actions 全部成功；
3. 冻结本地写入，创建最终加密备份，并记录本地数据库 SHA-256、Alembic 版本和无正文语义
   摘要；
4. 在云端创建不会覆盖当前版本的新 release，验证归档摘要后安装锁定依赖和生产构建；
5. 停止 live API／Web，备份合成云数据库和现有环境文件；
6. 恢复真实数据库到新路径，执行 Alembic 正式历史并复核 47 张表、逐表行数、外键、事件
   顺序、内容锁和语义摘要；任何差异都停止；
7. 原子切换精确 release，安装匹配的 systemd 单元和提交标记；
8. 执行部署预检、TLS、唯一身份、错误身份、退出／撤销、API、桌面和移动关键路径烟雾；
9. 执行 `activate_controlled_live_ubuntu.sh --apply`；脚本先重跑 Runner 十项矩阵，成功后才
   重启 live API 并持久启用 Broker；
10. 复核公网端口仍关闭、API/Web 只监听回环、Tailscale Serve 只对所有者开放、项目容器
    残留为零、备份计时器正常、磁盘／内存／Swap 和费用告警正常；
11. 进入观察期，本地数据库和旧云端 release 保持只读可回退；任一停止条件触发时立即关闭
    Runner、恢复原环境和数据库、切回旧 release。

## 必须保留的无敏感证据

- 授权时间、操作者、精确提交、归档摘要和策略版本；
- 最终加密备份名称与摘要，不记录私钥或正文；
- 数据库 Schema、逐表行数／语义摘要、外键、事件顺序和内容锁对比；
- TLS、身份、授权、会话撤销、桌面／移动烟雾结果；
- Runner 十项矩阵、镜像摘要、Socket 权限、Docker 权限分离和容器清理；
- 服务启用状态、监听端口、资源余量、备份计时器、费用告警和回滚验证；
- 观察期开始／结束、期间错误、安全事件、费用和最终是否接受上线。
