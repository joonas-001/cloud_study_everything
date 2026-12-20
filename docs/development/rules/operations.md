# 本地服务、核价与隔离运行规程

[English](operations.en.md) · **简体中文** · [规则索引](README.md)

只读与任务有关的小节。先确认本次授权、当前环境与版本，保留既有数据和预算。过去的授权、进程号和验证结论不能直接沿用。

## 专项操作

### 10.4 Codex Windows 本地服务启动规则

2026-07-30 的真实供应商烟雾验证准备中，Codex 连续出现“启动命令长时间不返回”的问题。
后续代理必须遵守以下结论和操作边界，不能再次用内联后台进程命令试错：

- 当前 Codex PowerShell 环境可能同时包含大小写不同的 `Path` 和 `PATH`。在该环境中，
  `Start-Process` 会在构造环境字典时抛出重复键异常；`-UseNewEnvironment` 也不能可靠
  规避。不要在默认沙箱 PowerShell 中反复尝试 `Start-Process`。
- Codex 沙箱执行器会继续等待它创建的长生命周期后代进程。即使 Node 使用
  `detached: true`、`unref()`、隐藏窗口并把标准输入输出分离到文件，直接通过普通
  `shell_command` 启动 API/Web 仍可能让工具调用一直不结束。不得把“服务已健康但工具
  仍等待”误判为 API 或 Next.js 启动失败。
- 仓库统一入口为 `local-services:start`、`local-services:status` 和
  `local-services:stop`，实现位于 `tools/run_local_services.mjs`。启动器固定要求
  Node 24，直接调用后端虚拟环境和 Next.js CLI，规范化子进程环境，使用
  `.tmp/local-services` 中的状态、PID 和日志文件，并对就绪检查设置 45 秒硬超时。
- Windows 虚拟环境的 `python.exe` 可能是转发启动器，其 PID 不等于实际 Uvicorn PID。
  `tools/run_local_api.py` 会由实际 Python 进程写入 PID；停止或诊断时应以状态文件中的
  实际 PID、进程路径、启动时间和监听端口为准，不能只跟踪最初的启动器 PID。
- 启动器健康探测必须使用会明确关闭连接的请求，不能依赖可能保留事件循环句柄的默认
  HTTP 客户端；也不能为强制结束而在异步句柄关闭期间直接调用 `process.exit()`。2026-07-30
  曾因此触发 Windows libuv `UV_HANDLE_CLOSING` 断言，虽然服务已启动，但启动器本身不算
  验证成功。
- 普通用户 PowerShell 可以直接运行仓库入口。Codex 不得启动需要跨工具调用或跨轮次持续
  存活的本地服务：普通沙箱会等待长期后代进程，经批准的沙箱外隐藏 `Start-Process`
  虽然可以短暂通过健康检查，但 Codex 作业结束后仍会回收其后代进程，不能作为持久启动
  方案。需要交互使用本地页面时，应由项目所有者在普通 PowerShell 中使用精确 Node 24
  执行 `tools/run_local_services.mjs start`；`status` 和 `stop` 是有界命令，Codex 可以
  在普通沙箱内执行。若以后希望无需用户终端即可常驻，必须另行确认 Windows 计划任务、
  服务或其他持久进程管理方案及其系统状态影响。
- 启动后使用 `local-services:status`、`netstat -ano`、本地 `/health` 和设置页交叉验证。
  单一端口命令返回空结果时不能立即下结论；本项目曾出现 `Get-NetTCPConnection` 未显示
  监听但 `netstat` 与 HTTP 200 均证明服务健康的情况。
- `check:e2e` 必须通过 `CLOUD_STUDY_E2E_NEXT_DIST_DIR` 使用仅位于 `apps/web` 下、名称为
  `.next-e2e` 的独立临时构建目录，并在启动前及停止自身子进程后校验目标再清理。该固定
  目录的类型路径必须预先列入 `tsconfig.json`，不得让 Next 每次写入随机路径。不得复用
  正在运行的本地开发服务所持有的 `.next`，也不得为了取得 E2E 锁而终止用户服务。
- Next 开发服务器会重写受跟踪的 `apps/web/next-env.d.ts`。E2E 启动器必须在启动前保存
  该文件的原始字节，并在正常结束、失败、信号和进程退出路径恢复；不得把临时
  `.next-e2e` 引用提交为普通开发基线。提交前应比较运行前后哈希，不能只依赖测试通过。
- 启动应用会运行 Alembic 并写入本地 SQLite，必须已有相应实施或运行授权。若启动因
  技能包内容锁不一致失败，不得删除数据库、改写锁或静默切换数据库。必须只读记录锁定
  摘要、当前摘要、引用数量和创建时间，并由项目所有者判断数据是否为可放弃的测试数据。
  即使确认是测试数据，也应先把原数据库移动到 `.tmp/database-backups` 留下可恢复备份，
  再创建新活动数据库。
- 任何启动调用不得无反馈等待超过 60 秒。若 45 秒内没有明确结果，立即读取状态文件、
  日志、PID、端口和 HTTP 健康状态；在确认项目关联前不得终止进程。真实来源访问和付费
  模型调用必须继续遵守各自的逐次确认，服务启动授权不能代替外部调用授权。

### 10.5 DeepSeek 价格核验与预派发恢复规则

2026-07-30 首次真实 DeepSeek 综合准备中，官方价格与锁定策略完全一致，但官方价格表使用
`rowspan` 增加“价格”分组列，本地解析器按固定绝对列号读取，错误触发
`pricing_changed_or_unverifiable`。后续代理必须遵守：

- 价格解析必须先在表头识别 `deepseek-v4-flash` 的相对模型位置，再逐行定位“缓存命中”、
  “缓存未命中”和“百万tokens输出”等价格标签，从标签相邻的模型价格列读取；不得假设各行
  使用相同绝对列号，也不得用其他模型或历史价格填补。
- 真实页面验证可以不带 API 密钥只读访问官方价格页，并必须同时核对 HTTP 状态、内容类型、
  三项价格和精确模型名；该验证不等于模型调用成功。
- `pricing_changed_or_unverifiable` 默认仍是停止条件。只有项目所有者明确确认恢复，并且运行
  没有 synthesis attempt、dispatch、响应、外发同意、token、费用或计费时间证据，且仍有
  至少两个可外发官方来源时，才能恢复到 `synthesis_pending`。
- 恢复必须追加保留原失败码的审计事件，不能删除或改写原失败事件。恢复动作本身不得调用
  DeepSeek；恢复后仍须重新取得逐次外部 AI 与最高费用确认。任何已 dispatch 或收费状态
  未知的失败都不得使用该恢复路径，也不得自动重试。
- 2026-07-30 首次真实模型调用取得 HTTP 200 和精确模型标识，但综合内容未通过 JSON／
  业务结构校验。该运行只保留响应哈希并以 `deepseek_invalid_response` 终止，本地按响应
  使用量保守记账；不得为了判断原始响应形态而再次付费调用。未来若实施诊断，只能新增不
  保存原始正文的失败阶段、顶层结构、校验类别和 usage/费用元数据；再次调用仍须逐次确认。
- 后续已采用 `limited_background_v1` 受限响应协议：模型只能返回逐路径背景摘要、所引用
  的本次来源 ID、不确定性和整体限制，禁止模型返回路径状态、内容影响建议、收入判断或
  对外行动。只要受管目录仍为 `context_only`，后端必须确定性生成三条路径的
  `indeterminate` 状态，并把内容影响固定为 `no_change`；不得信任或转存模型自报状态。
- 无效响应诊断只允许保存协议版本、失败阶段、受管顶层键识别结果、缺失键、未知键数量、
  校验类别、内容长度与哈希（仅 JSON 解析失败时）以及已知 usage/费用。不得保存无效响应
  原文、未知键名或未知值。即使响应内容无效，只要 usage 可验证，就必须保存实际 token 与
  计算费用，不能把已发生调用记为零费用；不得恢复或重试已经 dispatch 的失败运行。

### 10.6 Docker／WSL Runner 安装、长任务与只读容器规则

2026-08-01 的 4B 实机安装和真实验证暴露了 Windows 检测、长镜像拉取、磁盘计量及
Docker 只读容器数据通道的差异。后续代理必须遵守：

- 固件虚拟化不能只读 `Win32_Processor.VirtualizationFirmwareEnabled`。管理程序已接管
  时该字段可能为 `False`；必须交叉核对用户当前任务管理器、`Win32_ComputerSystem.
  HypervisorPresent`、VBS 和 `systeminfo`。处理器字段为真或管理程序已存在，且没有
  相反的当前证据时，才可通过安装脚本的虚拟化门禁；证据冲突时按第 3 节停止并询问。
- Windows PowerShell 5 在 `$ErrorActionPreference = "Stop"` 下可能把 WSL 尚未安装时的
  原生 stderr 提前转成终止错误。所有需要按退出码分支的原生命令必须在最小局部范围把
  错误偏好降为 `Continue`、读取 `$LASTEXITCODE` 后恢复，不能让预期的“未安装”状态跳过
  后续安装逻辑。
- UAC 只用于确需管理员权限的 WSL／Docker 安装步骤。脚本应先用 WindowsPrincipal
  明确验证管理员令牌，并把日志写入 `D:\CloudStudy\Logs`；仓库脚本被本机执行策略
  阻止时，只允许对该次受管进程使用 `powershell.exe -NoProfile -ExecutionPolicy Bypass
  -File ...`，不得持久修改机器或用户执行策略。
- 个人版 Docker Desktop 的 CLI 和 `docker-credential-desktop` 位于用户目录，当前
  Codex 进程可能尚未继承安装后的 PATH。脚本必须解析已确认的个人版安装目录，并只在
  自身进程前置该目录；不得因此改写系统 PATH，也不得把裸 `docker` 不可见误报为未安装。
- 首次拉取两项精确摘要镜像约有 3.784 GB 唯一镜像内容，本机实测约 20 分钟。开始前
  必须先用精确摘要执行 `docker image inspect`，已存在则跳过；缺失时显示当前阶段并设置
  30 分钟硬超时。只要 Docker 层进度、守护进程或摘要检查仍有进展，不得把工具等待误判
  为死锁。学习者练习继续强制 `--pull never`，不得在练习路径补拉镜像。
- 磁盘门禁必须保守测量 `D:\CloudStudy\DockerData` 的实际文件／VHDX 占用，不能只引用
  `docker system df -v` 的镜像内容。本机镜像唯一内容为 3.784 GB，但非稀疏
  `docker_data.vhdx` 实占曾为 5.137 GB；项目所有者已将数据根硬预算确认调整为 6 GB，
  启动安装前至少 8 GB 可用的门槛不变。超过 6 GB 时必须停止，不得自动 prune、删除
  镜像、改换摘要或扩大预算。
- 标记为 `--read-only` 的容器会拒绝 `docker cp` 写入，Docker 守护进程的复制视图也
  不能可靠读取运行时 tmpfs。Runner 必须先启动只读、断网、非 root 的受管容器，再通过
  `docker exec -i tar -x` 把内存归档流入容量受限的 `/tmp`；编译产物通过容器内
  `tar -c` 流式取回。只有承载待执行文件的 `/tmp` 可显式使用 `exec,nosuid,nodev`，
  根文件系统仍只读，且不得改为宿主目录、Docker Socket、数据库、凭据、仓库或用户路径
  挂载。
- 真实结论必须来自当前的精确镜像检查、数据根计量、`pnpm check:runner-live` 结果和
  项目标签残留检查。工具超时、历史缓存或一次失败的中间状态都不能单独作为“卡死”或
  “验证通过”的证据；异常清理仍只能处理带 `cloud-study.runner=1.1.0` 标签的容器。
