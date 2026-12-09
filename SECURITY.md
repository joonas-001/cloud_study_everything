# 安全政策 / Security Policy

## 私密报告 / Private reporting

凭据泄露、身份绕过、私有部署暴露、Runner 隔离逃逸和未授权外发等问题，请通过 [GitHub 私密漏洞报告](https://github.com/joonas-001/cloud_study_everything/security/advisories/new) 提交。若入口未启用，请停止提交。不得通过公开 Issue、评论、截图或附件提交安全报告。启用入口须经项目所有者授权。

Report credential exposure, authentication bypass, private deployment exposure, Runner isolation escape, and unauthorized data transfers through GitHub Private Vulnerability Reporting. If the private entry is unavailable, stop. Keep security reports out of public issues, comments, screenshots, and attachments.

## 禁止提交的内容 / Prohibited content

- API、SMTP、OAuth 等凭据，备份密钥和基础设施秘密。
- 用户名、邮箱、Tailnet 名称、私有地址、数据库路径和本地文件路径。
- 诊断回答、学习答案、代码、作品、迁移任务、证据正文和真人评审敏感材料。
- AI 提示和响应、市场摘录、收入金额、合同、账单和银行材料。
- SQLite 数据、原始日志、完整日志压缩包和崩溃转储。

Keep credentials, keys, identity data, private addresses, local paths, learning content, evidence, AI or market content, financial records, databases, raw logs, archives, and crash dumps out of reports.

## 响应范围 / Response scope

云奕学目前仅供项目所有者使用，暂无公开漏洞奖励和固定响应时限。收到报告后，先限制暴露、保存必要的审计证据并核对影响范围，再按 [项目约束](AGENTS.md)、[待办](TODO.md) 和现有部署回滚流程处理。扩容、付费、公开发布等操作仍须另行授权。

This project is for its owner's use and has no public bounty or fixed response time. The owner will contain exposure, preserve essential audit evidence, and assess impact before applying the repository's response and rollback procedures. A report grants no authorization to spend, expand, or publish.
