# 第六里程碑 6D 受控上线验证记录

[English](milestone-6d-validation.en.md) · **简体中文**

> 验证日期：2026-08-21（Asia/Shanghai）。本记录证明现有单用户新加坡私有实例已经按
> 已授权范围完成真实库迁移和远程 Runner 受控激活；仍不授权真实 AI、真实来源、邮件、
> 扩容、公开注册或公开发布，也不能充当用户个人 `verified`／`retained` 学习证据。

## 精确版本与发布门禁

- 精确提交：`5b4af163cffd0daccb99b6532cba648f7bae74a3`；
- Git 归档 SHA-256：
  `b7ad179b67267eceac5742dd386e96be53962d854ccd3e4426e2a8c6ebcbab1c`；
- Draft PR #19 最新 GitHub Actions 运行 `32445151440` 共 22 项成功；
- 本地完整 `release-readiness`：115 项后端通过、1 项按预期跳过，42 项前端、生产构建、
  桌面／移动 8 项 E2E、契约无漂移和密钥扫描成功；
- 项目所有者确认采用独立 6D 基线，因此云端界面从未合并的 7F 状态回到当前主线基线。

## 真实数据库与备份

- 本地写入者已停止；最终加密制品为
  `cloud-study-20260821T040127Z.csbak`，制品 SHA-256 为
  `3c3f58e2fdcd8e36a7abbd010be445ff1ead054153e02803d584d8bedf9a46d8`；
- 加密制品使用策略 `single-user-singapore@1.1.0`，已用离线私钥真实恢复并验证；一次性
  本机明文恢复／传输副本已删除，私钥未上传云端；
- 迁移快照 SHA-256 为
  `624d062c73c6003bff9e6d67b43d5d71d51109a8e0cbc52af5adf75c643d34e8`；
- 本地与云端无正文语义摘要均为
  `99476171a436a8f19c27fb18777837ead412240ebc1517db495223b2cb4e2d90`；
- 两端均为 Alembic `0010`、47 张表、54 行，完整性、外键、事件顺序和内容锁摘要一致；
- 旧合成库保留在
  `/var/lib/cloud-study/cloud-study.synthetic-pre-6d-20260821T042304Z.db`，切换前加密备份
  SHA-256 为 `c5edc9b2ddcdebd115511705ee9ee410069c69d2db707840c355bd6e982262cd`；
- 首份云端策略 `1.1.0` 加密备份为 `cloud-study-20260821T042854Z.csbak`，制品 SHA-256
  为 `d32cf98194f6916a322d47cf0bd84241c69435703a6a9f323ab82abecd3b28b9`；
- 7 日保留策略按设计淘汰 2026-08-14 的最旧日备份；当前保留 2026-08-15 至 08-21 七份
  日备份和额外的切换前加密回滚备份。

## App、身份与网络

- live app 和 Runner release 均锁定精确提交；旧 7F app 保留在
  `/opt/cloud-study/releases/app-pre-6acdaca-20260821T042304Z`；
- API、Web、备份计时器和 Runner 均为 `active + enabled`，观察起点为
  2026-08-21 12:26（Asia/Shanghai），自动重启计数均为 0；
- API/Web 只监听 `127.0.0.1:8000`／`127.0.0.1:3000`；私有 HTTPS 只由 Tailscale
  在 Tailnet 地址的 443 端口提供；
- 无身份 Web 为 401，错误身份 Web/API 为 403，精确所有者 Web/API 为 200；所有者设备
  通过 Tailnet HTTPS 访问首页、学习、证据和设置四条路由均为 200；
- 两次计划内停止 Web 时 Node 包装进程以 SIGTERM 143 退出，systemd 记录为瞬时
  `exit-code`；每次均由受控流程重新启动，之后无自动重启或警告级运行异常；
- Headless Chromium 和 Edge 通过同一设备访问 Tailscale Serve 时均得到
  `ERR_CONNECTION_CLOSED`，因此不能声称远端自动浏览器烟雾通过。仓库桌面／移动 E2E、
  Tailnet HTTPS 路由和身份链路已经通过；2026-08-23 项目所有者使用真实手机浏览器复验，
  修复前的 API 连接错误已经消失。Headless 限制仍作为自动化环境限制保留，不再阻塞真实
  交互浏览器验收。

## Runner 与资源

- 策略为 `single-user-singapore@1.1.0`，只有 `remote_enabled` 改为 `true`；外部 AI、
  真实来源和邮件继续为 `false`；
- Broker Socket 为 `660:cloud-study-runner:cloud-study`；FastAPI 身份不在 Docker 组，
  独立 Broker 身份在 Docker 组；
- Docker Engine `29.1.3`，GCC 15.2.0 与 Python 3.14.3 镜像摘要精确匹配；
- 激活脚本和激活后独立复测均通过 C++、Python、断网、只读根、无宿主仓库、无 Docker
  Socket、进程、超时、合并输出和内存十项矩阵；传输为 `unix_broker`；
- 每个容器均使用非 root `65534:65534`、`network=none`、只读根、移除全部 capabilities、
  禁止提权、默认 seccomp、`pull=never`，矩阵后项目容器残留为 0；
- 验收时根盘剩余约 25 GB，可用内存约 1.2 GiB，Swap 可用约 1.9 GiB；没有扩容或新增
  付费资源。

## 观察期与验收结论

- 本地真实库、旧云端 app、旧合成库、切换前环境文件和加密备份均保留为回滚点；
- 2026-08-23 项目所有者明确决定不再设置额外观察时长，取消剩余的时间观察要求；该决定不
  删除既有运行证据，也不放宽健康、数据、身份、Runner、安全、资源或费用停止条件；
- 项目所有者提供的腾讯云成本分析、订单和资源有效期证据确认：2026 年 8 月仅有一笔轻量
  应用服务器包年预付款 ¥360，有效期为 2026-08-09 16:08:56 至 2027-08-09 16:08:56。
  月均折算为 ¥30，超过 ¥25 的 50% 提醒线，但低于 ¥40 的 80% 提醒线和 ¥50 月度硬上限；
  现金账单的 ¥360 是已授权的 12 个月预付款，不是每月 ¥360 的持续费用；
- 项目所有者使用真实手机浏览器访问私有站点后确认 API 连接错误已经消失。手机浏览器和账单
  两项人工复核完成，剩余观察时间又由项目所有者明确取消，因此 6D 激活与最终验收完成；
  该结论不授权合并 PR #19，也不授权真实 AI、真实来源、邮件、扩容、公开注册或公开发布。

## 2026-08-23 浏览器观察缺陷与修复候选

- 项目所有者的真实浏览器截图显示“无法连接本地 API”，并明确指向
  `127.0.0.1:8000`；这不是有效的云端浏览器 API 地址，在移动设备上还会指向手机自身；
- 同一 Tailnet 所有者设备只读访问私有首页和 `/api/settings/privacy` 均返回 HTTP 200，
  排除 API、Next.js 同源代理和 Tailnet 基本链路整体不可用；
- 已部署浏览器脚本只读检查确认其 API 基址实际为未设置的
  `NEXT_PUBLIC_API_BASE_URL` 回退到 `http://127.0.0.1:8000`，因此此前只验证页面路由 200
  不足以证明客户端数据请求成功；
- 修复候选把生产环境缺省 API 基址固定为同源 `/api`，保留本地开发的显式回环入口，并把
  错误文案改为不误导用户的通用 API 连接提示；
- `check:web` 现在会在生产构建后直接扫描最终浏览器 JavaScript：任何
  `127.0.0.1:8000`／`localhost:8000` 都阻止发布，并要求同源 `/api` 基址实际存在；
- Node 24.19.0 下完整本地 `release-readiness` 已通过：115 项后端测试通过、1 项按预期
  跳过，43 项前端测试、生产构建、桌面／移动 8 项 E2E、契约无漂移和密钥扫描成功；最终
  浏览器产物中本机 API 地址匹配数为 0；
- 修复提交 `c781fe19abdba990388e5d047cfadfc3402be2e9` 的 Git 归档 SHA-256 为
  `5d0c72d7bc917460600315a85a6a13c5391f8a043c26e862ee1e32942b6464d3`；PR CI
  `32623662266` 共 22 项成功；
- 2026-08-23 15:14（Asia/Shanghai）受控切换成功，旧 release `5b4af16` 保留为回滚点。
  候选构建准备期间多次因 pnpm／Corepack 继承 SSH 目录权限而在切换前停止；改用锁定
  `node_modules` 内 Next.js 16.2.11 CLI 后生产构建成功。首次切换因把业务页面预期 401
  同时错误套用于公开 `/health` 200 而触发自动回滚，复核旧 release 和三项服务恢复后按
  精确状态码重新切换成功；
- 部署后 API、Web、Runner、备份计时器均为 `active + enabled`，自动重启计数均为 0；
  回环 `/health` 为 200，无身份业务 Web 为 401，所有者 Tailnet HTTPS 的首页、学习、证据、
  设置、隐私设置 API、部署状态 API 和 Runner 可用性 API 共七条路由均为 200；
- 实际下发的 9 个浏览器 JavaScript 中本机 API 地址不存在，同源 `/api` 和修正后的通用连接
  错误文案均存在；Headless Chromium 仍在页面导航时得到 `ERR_CONNECTION_CLOSED`，不能
  代替真实手机浏览器确认；
- 部署后再次执行 Runner 十项矩阵，`ok=true`、`transport=unix_broker`，C++／Python、断网、
  只读根、无宿主仓库、无 Docker Socket、进程、超时、合并输出和内存限制结果均符合预期；
  FastAPI 仍无 Docker Socket 权限，验证后项目容器残留为 0；
- 2026-08-23 00:09 日备份执行成功；复验时根盘剩余约 24 GB、可用内存约 1.2 GiB、Swap
  可用约 1.9 GiB。部署后唯一 warning 是计划停止 Web 时 Node 包装进程退出的既有 systemd
  记录，当前 API、Web 和 Runner 均为运行状态且重启计数为 0；
- 云端浏览器 API 地址缺陷已按自动化证据修复，真实手机浏览器复验确认错误消失；腾讯云
  账单确认只有已授权的 ¥360／12 个月轻量应用服务器预付款，月均折算 ¥30。项目所有者于
  2026-08-23 明确取消剩余时间观察，6D 激活与最终验收完成；PR #19 合并仍需单独授权。
