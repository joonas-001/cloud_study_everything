# Milestone 7 frontend experience and navigation

**English** · [简体中文](milestone-7-frontend-redesign.md)

> Historical schemes: 7A to 7E merged. The project owner subsequently confirmed that 7F was completed and that the actual high contrast and two hours of reading remained non-blocking artifacts. See [7F Acceptance Record ](milestone-7f-experience-acceptance.en.md).
> Confirmation date: 2026-08-09
> 7A Authorization date: 2026-08-11
> 7B Authorization date: 2026-08-12
> 7C authorization date: 2026-08-12
> 7D Authorization date: 2026-08-13
> 7E Authorization date: 2026-08-14
> 7F Authorization date: 2026-08-15
> 7F Baseline: `main@60bf8e6` (PR #15 merged into 7E)
> Currently prohibited: Installing or executing external design skills, copying external implementations, adding dependencies, or modifying Milestone 6 workspace, server, and deployment status

## 1. Goal

Milestone 7 does not add new learning, AI, market research or external action capabilities. It reorganizes existing capabilities to enable users to continuously answer the following questions:

1. What should I do now;
2. Why do this task?
3. What are the completion standards;
4. what the current evidence can and cannot prove;
5. What matters block the next step;
6. Any recent changes to plans, sources, evidence, or system status.

Visual revisions must not change existing backend contracts, evidence levels, version locks, source boundaries, privacy switches, fee gates, external action boundaries, or "completion does not equal mastery" product rules.

## 2. Confirmed information architecture

The first-level product area is fixed as:

```text
云奕学
├── 今日
│   ├── 当前任务
│   ├── 到期复习
│   ├── 阻断事项
│   └── 最近变化
├── 学习
│   ├── 当前学习计划
│   ├── 学习活动
│   ├── 复习
│   └── 学习历史
├── 证据
│   ├── 六维能力证据
│   ├── 评估记录
│   ├── 作品与迁移
│   └── 证据缺口
├── 目标与行动
│   ├── 当前目标
│   ├── 准备度
│   ├── 就业实验
│   ├── 市场研究
│   └── 用户外部手动作记录
├── 收件箱
│   ├── 需要确认
│   ├── 需要行动
│   ├── 信息变化
│   └── 系统状态
└── 设置
    ├── AI 与隐私
    ├── 学习偏好
    ├── 通知
    ├── 数据与备份
    └── 系统状态
```

"Today" serves as the default homepage for local applications. Marketing-style product introductions should not occupy the main learning workspace; if product introductions need to be retained later, they should be separated from the daily use homepage.

Inbox and settings are both first-level entrances. The inbox is not an ordinary chat list, but a center of matters that need to be understood, confirmed or processed by the user; each message should display the type, scope of impact, time, whether action is required, processing results and associated audit records.

## 3. Unified application shell

### 3.1 Desktop

The desktop uses a unified left main navigation, and the main content area uses a stable page title and context bar. The main navigation should display at least:

- today; today;
- learn;
- evidence;
- goals and actions;
- Inbox and unread status;
- settings.

The page context bar can display the current target, precise skill pack version, critical blocking status, and actions directly related to the current page, but all actions must not be concentrated into an out-of-context toolbar.

### 3.2 Mobile terminal

The mobile version uses the bottom navigation of "Today, Learn, Evidence, Inbox, More". "Goals and Actions" and "Settings" are placed in "More", but they are still first-level product capabilities and must not be buried in a learning task page. Complex desktop three-column pages should be rearranged in the reading order of "current task, completion standards, evidence, and sources" and should not just reduce the desktop layout.

## 4. Core page requirements

### 4.1 Today

The default homepage gives priority to displaying current tasks, estimated time consumption, completion standards, due review, blocked items and recent changes. Progress, evidence, verification and retention status must be expressed separately and not with a single percentage or green check to imply overall mastery.

### 4.2 Learning

Learning pages organize current plans, activities, completion criteria, submissions, results, evidence, and sources in task workspaces. When using the history `saved_preview`, its temporal relationship to the latest diagnostics, planning and user selection records must be clearly shown.

### 4.3 Evidence

The evidence center independently displays the six dimensions of understanding, operation, transfer, production, maintenance and error correction. Each dimension must show the scope of application, evidence level, latest evidence, production date, validity period, verification method, gaps and labor/maintenance/source backlog. The original evidence must not be covered by the to-do list, and the partial `verified` or `retained` must not be extrapolated to the mastery of the entire skill.

### 4.4 Goals and actions

Pages organize content by goals explicitly selected by the user. Employment goals can demonstrate readiness, employment experiments, market research and external actions; examinations, pure learning and other non-monetary goals must not be forced into market comparison. The interface must continuously explain that the product only generates local plans and materials and records the results of manual execution by the user outside the product, and does not automatically deliver, contact, publish or trade.

### 4.5 Inbox

The inbox contains at least four categories: confirmation needed, action needed, information changes, and system status. Typical matters include program changes, supplementary study unit confirmations, source changes, evidence expiration, delayed retests, lab access, backup results, and external service status. Don’t just provide generalized “new news” without an impact statement and next steps.

## 5. Design systems and accessibility

The design system continues the principles of "evidence priority, restraint but not indifference, and long-term use friendliness" in `visual-direction.md`, but the existing "Still Waters and Deep Flows" are only used as a starting point for modification, not as a final visual specification. Implemented to unify colors, typography, spacing, borders, states, forms, tables, timelines, empty states, loading, errors and responsive behavior.

Acceptance covers at least:

- WCAG AA contrast target;
- Full keyboard operation and clear focus;
- Form error programmatic association;
- Text replacement for color status;
- 200% text scaling;
- `prefers-reduced-motion`；
- Desktop, tablet and mobile reading and operation sequence;
- Reading fatigue after studying for about 2 hours continuously;
- Is it easy to confuse "completion progress" and "mastery of evidence"?

## 6. Rules for external project research

The project owner has confirmed that `Leonxlnx/taste-skill` is the original candidate upstream; it and other high-quality GitHub projects are only used as candidate method sources, and are not installed, executed, copied, or depended on by the project. 7A has screened 4 candidate projects and recorded:

- warehouses and upstream sources;
- Precise submission or version;
- License and compatibility with PolyForm Noncommercial projects;
- Maintenance status and locking methods;
- Installation scripts, executable code, network access and supply chain risks;
- New dependencies, package size, runtime and long-term maintenance costs;
- Adaptability to complex learning products, evidence presentation, responsiveness and accessibility;
- Methods that can be learned from, rules that cannot be copied, and exit plans.

Research results should form comparable evaluation tables and representative direction drafts, which can only be coded after confirmation of precise candidates, dependency scope, and visual direction by the project owner. Do not bypass license, security, suitability, or user validation simply because a candidate is popular.

## 7. Phased implementation plan

| stage | range | Completion standards |
| --- | --- | --- |
| 7A | Experience Baseline and Information Architecture | Complete audit of existing pages, status, navigation and key processes; complete candidate project evaluation and comparable direction drafts; obtain project owner confirmation |
| 7B | Unified application shell | Complete desktop sidebar, mobile navigation, page title and contextual areas; no changes to business contract |
| 7C | Today and inbox vertical slices | Open up the complete process of "view tasks - execute - generate evidence - receive change notifications", and the inbox is at the same level as the setting |
| 7D | Learning and Evidence Center | Reorganize the learning task workspace and complete the independent six-dimensional evidence center |
| 7E | Design systems and accessibility | Unify components and design tokens, migrate remaining pages and complete accessibility baselines |
| 7F | Experience acceptance | Complete desktop/mobile E2E, production build, contract drift-free, visual and continuous use verification, and record the reasons for adjustments |

Each phase must be updated individually with `TODO.md`, `README.md` and related design/verification documents. Completion of a stage does not automatically authorize the next stage, nor does it automatically authorize the installation of unconfirmed external skills or dependencies.

## 8. 7A confirmation results and subsequent access control

The project owner confirmed on 2026-08-12:

- Direction A's "Evidence Workbench" serves as a global skeleton; Direction B's focused layout and Direction C's compact status list serve only as local page patterns within the same design system;
- `Leonxlnx/taste-skill` is the original candidate upstream, but 7B only uses the method conclusions obtained from the audit and does not install, execute or copy the project;
- 7B maintains zero new dependencies;
- Implement 7B to the minimum scope of Section 8 of the 7A Baseline Document, excluding 7C/7D business aggregation.

7C to 7F still need to be confirmed stage by stage. Logo, trademark, public brand assets, whether to install external design skills in the future, and whether to add front-end dependencies in subsequent stages have not yet been decided, and no default values ​​can be derived from this confirmation.

## 9. 7B Implementation Boundaries and Verification

7B establishes a unified application shell and a unique navigation configuration under the root layout: desktop displays six first-level areas, mobile displays "Today, Learning, Evidence, Inbox, More" and "More" maintains first-level accessibility of goals to actions and settings. All pages have stable `main` targets and shared page contexts, and old routing and business components remain intact.

The newly added "Today, Evidence, Goals and Actions, Inbox, More" entries only display existing determinable information or clear restrictions, do not read non-existent aggregate data, and do not create unread counts, due tasks, evidence conclusions, or system status. 7B No modifications to the API, database, skill packs, evidence calculations, dependency declarations, or lock files. Desktop and mobile shell E2E, keyboard skip link, current page status, effective 200% zoom and established diagnostics to market research longitudinal processes passed. Full local `release-readiness` passes: 108 backend tests passed, 1 skipped as expected, 34 frontend unit tests, production build, 6 desktop/mobile E2E, contract parity and secret scan all successful.

The audit results, candidate verification and comparable direction draft of 7A can be found at [`milestone-7a-experience-baseline.md`](milestone-7a-experience-baseline.en.md).

## 10. 7C implementation boundaries and verification

7C upgrades the default homepage from an accurate entrance to a real aggregation without adding new dependencies: it reads the activities of the current accurate skill version or recent learning execution, diagnosis, planning, source candidates and site notifications, and deterministically displays the current tasks, estimated time-consuming, completion standards, due review, learning blocks and recent changes. Exact next steps and empty status are shown when not logged; any process completion, read, or partial evidence does not convey overall skill mastery.

The first-level inbox accesses the existing `/notifications` and mark-read interfaces. `required` and `action_required` enter "Confirmation Required" and "Action Required" first; managed `planning`, `source_update`, and `evidence_update` enter "Information Change"; `source_check` and `email_test` enter "System Status"; unknown categories clearly enter "Unclassified" and display the original category. The shell reads the true unread status and refreshes it synchronously after marking it as read; notification preferences are still being set, and the learning page only retains source change candidates and inbox entries, and no longer maintains the notification list repeatedly.

In order to complete "execution - generate evidence - receive change notification", the learning execution service only reuses the existing notification service to write `evidence_update` after submitting the actual creation of one or more `MasteryEvidence`. Notification binding learning execution, press attempt to remove duplicates, and make it clear that partial evidence does not indicate mastery of the entire skill; failure, `uncertain` or zero-evidence submission will not create a notification. This minimum hangpoint does not include new database migrations, API/JSON Schema contracts, skill pack modifications or dependencies.

Targeted validation has passed Ruff, mypy, 4 learning execution backend tests, 37 frontend unit tests, TypeScript, ESLint, diff format checking, and 6 desktop/mobile E2E. E2E covers today's aggregation, real inbox and read, navigation unread status, learning page removal of duplicate notifications and the original vertical process; the back-end service test covers notifications after the actual creation of evidence, no notification for zero evidence, and "non-whole-door mastery" restrictions. Complete `release-readiness` Success: 108 backend passes, 1 skipped as expected, 37 frontend unit tests, production build, 6 E2E, contract parity, and secret scan all passed. 7C does not authorize 7D, 7E or 7F.

## 11. 7D reference selection, implementation boundaries and verification

The project owner authorized on 2026-08-13 to establish an independent 7D branch from the latest `main` after merging PR #13 and completing mainline verification, and implemented the learning and evidence center according to the multi-project combined vision scheme, maintaining zero new dependencies; 7E and 7F are not authorized. PR #13 merged into `main@c19ccd4`, mainline CI `31678268555` 22 hits in total, 7D built from this commit.

2026-08-13 The design reference for read-only verification is as follows. All accurate submissions are only method sources and are not installed, executed or copied:

| Project | exact commit | License/Boundary | 7D Trade-offs |
| --- | --- | --- | --- |
| `shadcn-ui/ui` | `a85299a9edd2a961e32f01ced86963a852652bd2` | MIT | Refer to the clear component status and hierarchy without introducing Tailwind or component code. |
| `radix-ui/themes` | `1faff10ac26ae17f09944d418c6949b93fc6b566` | MIT | Reference tokens, consistent state and accessibility methods, no dependencies installed |
| `tremorlabs/tremor` | `ca4d588f47820ff3d514d37fa4ee08a4222dec11` | Apache-2.0 | Reference compact data density without introducing charts, Radix or Tailwind |
| `calcom/cal.diy` | `176037d0afbe572f870a3c702985e7cd83fe6c0c` | MIT; original `calcom/cal.com` redirected | Refer to the complex process and setting level, do not copy the implementation |
| `magicuidesign/magicui` | `2d671cc6c0e0f40e28682c9cbddd16694dcfe627` | MIT | Only reference restraint feedback; 7D does not add decorative animation effects |
| `outline/outline` | `1276ce277f4c9a778665f79a849a5c2c9d044717` | Business Source License 1.1 | Only observe reading and sidebar methods, do not copy restricted code |
| `dubinc/dub` | `26e2f74c943691c2777470064aaaea753f863e4d` | Root package declaration AGPL-3.0-or-later | Only observe console density, do not copy code |
| `vercel/commerce` | `3761e52e60df9c6a316e067dbfd7032e494d3634` | MIT | Only refer to responsive and performance methods; e-commerce structure does not apply |
| `horizon-ui/horizon-ui-chakra` | `27a99f9fb391e9da126e91cf109b3afd953fb58b` | MIT | Chakra technology stack and template sense are not applicable and will not be used |
| Aceternity UI | User-supplied `aceternity/aceternity-ui` cannot be parsed | No verifiable official warehouse or license has been obtained | Do not use or replace unofficial search results |

7D moves learning execution to the first level of the learning page, so that tasks, completion standards, submissions and results appear before planning and sources; planning, sources, version locks and operating boundaries are still intact as a basis. The six-dimensional small cards embedded in the original learning page have been removed, and the latest learning execution and evidence interfaces have been read by the independent evidence center. The current API does not have a list of full-history learning executions, so the interface is explicitly labeled "Latest Learning Executions" and does not create cross-history aggregations. If there is no execution record, it only means that there is no summary record yet, and it does not infer that the user is incapable.

The evidence center displays the actual level, quantity, update time, original activity records and boundaries of understanding, operation, transfer, work, maintenance and correction dimension by dimension; manual review, delayed review and source to be reviewed are treated as independent to-dos and do not cover the evidence level. The existing 5C real-person review is listed separately according to the precise skill version as a supplementary record, and is not silently merged or improved in the learning execution level. 7D has not modified the database, backend, API/JSON Schema contract, skill package, evidence calculation, dependency or lock file, nor has it implemented 7E full site migration or 7F full site acceptance.

Targeted validation passed 40 front-end unit tests, TypeScript, ESLint, diff checking, and 6 desktop/mobile E2E. E2E actually completes diagnosis, planning, learning execution and deterministic activities, and compares the six-dimensional display of the evidence center item by item with the real response of the backend; at the same time, it covers the empty state, and the learning page no longer repeatedly embeds six-dimensional cards and the original vertical process. The full `release-readiness` subsequently succeeded: 108 backend tests passed, 1 skipped as expected, 40 frontend unit tests, production build, 6 E2E, contract parity, and secret scan all passed. PR #14 has been merged into `main@809a6c5` on 2026-08-14. After the merger, the mainline CI `31801013282` has a total of 22 successes.

## 12. 7E Design System, Accessibility Baseline and Verification

The project owner confirmed on 2026-08-14 to establish an independent 7E branch from `codex/milestone-7d@9cb8d1b` and maintain zero new dependencies. 7E adds a new semantic design token layer to centrally manage text, surface, border, operation, emphasis, danger, success, warning, focus, font, spacing, rounded corners, control size, shadow and animation; the old style variables are only used as compatible aliases, and the existing business status and evidence semantics have not changed.

The shared `StatusMessage` component unifies errors, successes, normal warnings and emergency warnings, provides visible text categories, non-color markings, `alert`/`status` roles, correct `aria-live` priority and atomic reporting. Asynchronous errors for Diagnostics, Learning, Evidence, Today, Inbox, Goals & Actions, Market Research, Experiments, and Settings have been migrated; market fees, source cooldowns, and recovery warnings have also been unified to use the same contract. Loading status additions `role=status`, `aria-live` and `aria-busy`; the SMTP and vendor credential instructions on the settings page use the `aria-describedby` resident association and no longer rely solely on placeholder.

Global baseline unified 44 px CSS controls, 3 px solid color focus, form null state, checkbox accent, summary action area, table, code overflow, empty state, loading, force color and `prefers-contrast`. `prefers-reduced-motion` Keeps all animations, transitions and scrolling near zero duration. The contrast ratios on the primary surface for text, secondary text, action, emphasis, danger, success, warning, and focus colors were 15.25, 6.17, 7.59, 6.31, 7.58, 6.84, 6.44, and 4.72, respectively, all meeting the AA text target of 4.5:1; color always appears simultaneously with text or structural state.

Verification results: Complete local `release-readiness` exit code is 0, 108 back-end tests passed, 1 was skipped as expected; ESLint, TypeScript, 42 front-end unit tests, production build and 13 static page generation were successful, a total of 8 E2Es for desktop and mobile Chromium were all passed, the contract had no drift and the secret scan was successful. E2E covers keyboard focus, native form errors, programmatic prompts, token contrast, reduced animation, effective and real 200% text amplification, no horizontal overflow and the original vertical business process; screenshot review covers today's desktop, evidence movement, diagnosis, planning, readiness, experimentation and market research. 7E The API, database, skill package, evidence calculation, dependency, lock file, server or deployment status has not been modified. PR #15 was merged into `main@60bf8e6` on 2026-08-15, and the project owner subsequently separately authorized the creation of `codex/milestone-7f` implementation 7F from this mainline.

## 13. 7F Authorization, Boundary and Acceptance Criteria

Authorized 7F by project owner on 2026-08-15. 7F only completes the small-scale front-end fixes necessary for site-wide experience acceptance and acceptance discovery: covering today, diagnosis, learning, evidence, goals and actions, inbox, settings, readiness, employment experiments and market research; covering desktop, tablet, mobile, multi-browser, keyboard, forced color, 200% text scaling, empty state, loading state, error state, production build, contract drift-free, visual review and reuse stability. All adjustments must be justified in the independent acceptance record.

7F maintains zero new dependencies, does not modify the backend, API contracts, databases, skill packs, evidence calculations, Milestone 6 workspaces, servers or deployment states, does not install or execute external design skills, and does not authorize logos, public brand assets or public releases. Automated semantic, focus, and forced color checks are only repeatable pre-evidence for screen reader and high-contrast live machine checks, and cannot pretend to be actual listening. Two consecutive hours of reading fatigue must also be actually used and signed by the project owner; unfinished manual projects remain pending confirmation, which does not prevent the code and automated acceptance from being filed, but prevents 7F from being described as the final manual experience acceptance is all passed.

For detailed matrix and evidence records, see [`milestone-7f-experience-acceptance.md`](milestone-7f-experience-acceptance.en.md).

Windows local accurate working tree replayed to `origin/main@b213a91`, complete desktop, tablet, mobile, Chromium, WebKit, 11 pages of 200% text, empty/loading/errors, keyboard, forced-colors, visual review, and three iterations of navigation acceptance; complete `release-readiness` passed 114 backend tests (another 1 skipped as expected), 42 frontend tests, production build, 22 E2E, contract drift-free and key scanning. Firefox is only enabled on Linux CI due to Windows native graphics compositor startup failure; Draft PR #18's run `32348007780` has a total of 22 successes, and Linux E2E contains exactly 3 passes and 2 range skips for Firefox. Windows Narrator, actual high contrast, and two hours of continuous reading fatigue still have to be manually performed by the project owner and clearly documented, so 7F cannot be described as a final human experience acceptance pass or WCAG certification.
