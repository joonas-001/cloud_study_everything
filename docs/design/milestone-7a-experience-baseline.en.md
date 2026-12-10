# Milestone 7A experience baseline and design directions

**English** · [简体中文](milestone-7a-experience-baseline.md)

> Status: 7A Completed; Direction and 7B Minimum Range Confirmed
> Authorization date: 2026-08-11
> Confirmation and 7B authorization date: 2026-08-12
> Code baseline: `127219fc074869af49bfd62822278679a904b081`
> Working branch: `codex/milestone-7a`
> Search date: 2026-08-11 (Asia/Shanghai)
> Scope: Read-only audit and design documentation; no modification of the production front-end, no new dependencies, no execution or copying of external skills

## 1. Authorization and Boundaries

The project owner confirmed that milestone 7 can be run in parallel with milestone 6 in a separate worktree. 7A no longer requires the completion of all sixth milestones 6A to 6D as a starting condition, but the following isolations must be maintained:

- Only modify the 7A document in the `codex/milestone-7a` worktree;
- Do not modify Milestone 6 workspaces, servers, cloud resources, or deployment status;
- No changes to backend contracts, evidence levels, version locks, source boundaries, privacy switches, fee gates, or external action boundaries;
- Does not modify the `apps/web` production frontend and does not generate new frontend routes, components or styles;
- Do not install or execute external design skills, do not copy external code, prompts or visual assets, and do not add new dependencies;
- 7B to 7F are still confirmed separately by stage, and the completion of 7A does not automatically authorize subsequent stages.

## 2. Audit methods and limitations

This audit directly reads the current Next.js page, React components, global CSS, front-end dependency declarations and Playwright configuration, and uses observable structures in the code as evidence. No production services were launched or test databases were modified, so this conclusion is not described as real user usability testing, visual regression testing, or demonstration of WCAG compliance.

Audit coverage:

- 7 existing page entries and their navigation;
- 7 main interactive components, totaling approximately 4,600 lines of TSX;
- Global styles, 840 px and 560 px responsive breakpoints, focus and reduced animation rules;
- There is currently a single end-to-end vertical process and two Playwright projects for desktop Chrome and Pixel 7;
- Current dependency boundary: Next.js, React, React DOM, no component library or icon library is used.

Not covered this time:

- Fatigue test using real data for two consecutive hours;
- Windows high contrast, screen reader and 200% text zoom real-world verification;
- Accurate color contrast calculation and multi-browser visual differences;
- Production service performance, real-world API latency, and exception recovery experience.

These items are retained through 7E, 7F and require repeatable evidence of automated versus manual verification.

When the document access control was run using the existing lock file, `pnpm` and `uv` were temporarily restored to the existing dependencies of the warehouse in the independent worktree; no dependency statement or lock file was modified, and the generated `node_modules` and `apps/api/.venv` were deleted after verification. This does not constitute a new dependency or the installation of external design skills.

## 3. Existing information architecture

### 3.1 Page and target architecture mapping

| current route | Current responsibilities | Target first level area | Main questions |
| --- | --- | --- | --- |
| `/` | Product introduction, milestone cards, access to various functions | today | Marketing Hero occupies the default homepage and cannot directly answer "What to do now" |
| `/diagnostic` | Algorithmic Diagnostic Interview | learn | Separated from planning and execution, as first-level navigation amplifies implementation phases rather than user goals |
| `/learning` | Planning, execution, six-dimensional evidence, notification, source candidate | Learning, Evidence, Inbox | A long page takes on three first-level areas at the same time, and the status and operation density is too high. |
| `/readiness` | Goal selection and readiness | goals and actions | It is the same target process as market research and experimentation, but it is split into parallel top-level pages. |
| `/market-research` | Source of truth and fee gate control | goals and actions | Governance information is important, but should not be listed alongside user goals as a first-tier product area |
| `/experiments` | Employment Experiments, Human Reviews, External Actions and Income | goals and actions | A single page contains a variety of access control, records and sensitive amounts, and lacks clear sub-navigation |
| `/settings` | Operational boundaries, notifications, AI providers | settings | Notification configuration and system status exist, but there is no unified hierarchy of data and backups |

Currently, all pages implement top navigation individually. The homepage and 6 functional pages repeatedly maintain the same 6 links. The root layout only renders the page content and does not have a unified application shell. When adding a new entry or adjusting a label, multiple synchronizations are required, which may lead to inconsistent selection status, permission prompts, and movement behavior.

### 3.2 Capabilities that already exist but are not in the right place

- `learning-dashboard.tsx` already has "Site Notification" and "Source Change Candidate", but they are placed in the learning sidebar and cannot cover experimental access control, evidence expiration, backup or external service status;
- `learning-execution-panel.tsx` has six-dimensional evidence and the correct boundary of "not mastery percentage", but it can only be seen after entering a certain learning execution, and it lacks independent evidence centers across records;
- `learning-dashboard.tsx` already has "Start from trusted records today" and "Generate today's tasks", but the default homepage is still product introduction, without aggregation of expiration review, blocking and recent changes;
- `system-settings.tsx` also hosts in-site notifications, emails and AI suppliers, and configurations and matters that need to be processed are mixed on the same page;
- The current target, precise skill pack version, and blocking status are scattered within each component, with no stable page context area.

## 4. Page structure and status audit

### 4.1 Reservable basis

- The page uses `main`, `nav`, `section`, `article`, `aside` and hierarchical titles, and has a semantic basis;
- The current page link uses `aria-current="page"`;
- Error, warning, and success status use `role="alert"`, `role="status"`, or `aria-live`;
- Keyboard focus has a 3 px visible outline, and interactive controls inherit the font;
- `prefers-reduced-motion: reduce` global downgrade has been provided;
- The existing learning implementation clearly distinguishes six dimensions of evidence, completion status, delayed maintenance and overall mastery, with correct semantic boundaries;
- Playwright runs the same vertical process on Desktop Chrome and Pixel 7 projects and saves screenshots of key pages.

These capabilities should be retained in the refactoring and not lost for the sake of a unified look and feel.

### 4.2 High priority issues

| priority | question | code evidence | influence | 7B/Follow-up processing |
| --- | --- | --- | --- | --- |
| P0 | Missing unified application shell | 7 pages duplicated `.top-nav` | Navigation, context, and mobile behavior tend to drift | 7B Create a unique shell under the root layout |
| P0 | Level 1 information architecture is organized by implementation modules rather than user tasks | Navigation display diagnosis, learning panel, market research, employment experiment | Users need to understand milestones and internal modules to find the next step | Maps to six confirmed Tier 1 areas |
| P0 | Missing independent entrances for today, evidence, and inbox | There is no corresponding page in the routing directory | Current tasks, evidence gaps, and backlog items cannot be aggregated across processes | 7B first provides the housing occupancy and accurate empty state, and 7C/7D receives data. |
| P0 | The default homepage is the marketing page | `/` Display headline, product description and milestone card | In daily use, I have to jump every time and cannot answer the current task. | 7C Change `/` to the "Today" workbench |
| P1 | Study page has too many responsibilities | Planning, Execution, Six-Dimensional Evidence, Notifications and Source Candidates on the same page | Long pages have high cognitive load, and operations and evidence are easily confused. | 7C/7D split by tasks, evidence, and messages |
| P1 | Mobile navigation just wraps | 560 px under `.nav-links` using `flex-wrap` | Six entrances are crowded at the top of the page, and you lose your direction after scrolling. | 7B Use five-item fixed bottom navigation and “More” |
| P1 | Missing link to main content | The root layout only has `<body>{children}</body>` | Keyboard users have to go through the navigation every time they change pages | 7B Add skip link and stabilize main content target |
| P1 | Insufficient coupling between status style and status meaning | Various banners, badges, and texts are scattered in global CSS | Colors can take on too many meanings and status is inconsistent across pages | 7E Create a state contract with text and icon substitution |
| P2 | Page title is declarative | Most pages use larger serif declaration titles | When operating for a long time, the first screen is occupied, and the current context is pushed to the back. | The application page is changed to a stable title + short context, and only the introduction page is left for the declaration |
| P2 | E2E is a single very long process | One test spans diagnostics, learning, readiness, experimentation and market research | Difficulty locating faults, lack of dedicated coverage for navigation, keyboard, zoom, and empty/error states | 7F split by user journey and accessibility goals |

### 4.3 Complexity Hotspots

| components | Approximate number of lines | observable responsibilities |
| --- | ---: | --- |
| `experiment-panel.tsx` | 876 | Experimental access control, real-person review, external actions, results, learning return, income |
| `market-research-panel.tsx` | 857 | source directory, fees, consent, run, restore, audit |
| `learning-execution-panel.tsx` | 802 | Execution lock, today's task, activity, Runner, evidence, review |
| `learning-dashboard.tsx` | 616 | Diagnosis status, planning, execution entry, notification, source candidate |
| `system-settings.tsx` | 562 | Operational boundaries, notification emails, supplier profiles |
| `diagnostic-interview.tsx` | 493 | Conversations, Q&A, Corrections, Closures and History |
| `readiness-panel.tsx` | 460 | Goals, readiness, six-dimensional gaps and path comparisons |

The number of lines per se is not a defect, but the boundaries of responsibilities of these components are inconsistent with the target information architecture. 7B should not rewrite business components immediately; first use the application shell to establish stable navigation and page context, and then 7C and 7D migrate according to the vertical process to avoid one-time refactoring leading to contract or evidence semantic drift.

## 5. Key process baselines

The existing end-to-end process is:

```text
诊断 → 规划预览 → 保存规划 → 创建学习执行锁 → 今日任务 → 六维证据
     → 选择目标 → 准备度 → 就业实验草稿 → 市场研究边界
```

Business boundaries are covered by tests, but users must understand the relationships among multiple side-by-side pages on their own. The target process should be rewritten as:

```text
今日发现下一步
  → 在学习中执行任务
  → 在证据中查看本次产生了什么、仍缺什么
  → 在收件箱处理复测、来源变化或门禁
  → 仅在用户选定目标后进入目标与行动
```

This is just an information organization change and does not change any backend state machines or evidence levels.

## 6. Verification of external candidate projects

### 6.1 Evaluation rules

This time only the public GitHub warehouse metadata, README, license, dependency statement and related design instructions are read. Exact commit is used to review this conclusion and does not mean that it has been locked as a dependency. The license conclusion is a preliminary screening of engineering compatibility, not a legal opinion; if you copy the code or introduce a package in the future, you still need to verify the license, NOTICE, trademark and transitive dependencies file by file.

### 6.2 Comparison table

| candidate | This exact commit/version | license | Maintenance and Supply Chain Watch | Can be used for reference | should not be copied | 7A Conclusion |
| --- | --- | --- | --- | --- | --- | --- |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `e988add20dab0fa97d7a76781c48961c8184288e`;default v2 marked experimental | MIT | README recommends online installation through `npx skills add`; the warehouse has no root `package.json`, and the main product is the skill text that can be executed on the agent's behavior; the warehouse with the same name is not unique | Scan first, then diagnose, then fix in small steps; check semantics, focus, empty/loading/error status | The default skills are clearly not applicable to dashboards, data tables, and multi-step product UI; the rules for recommending animations, fonts, pictures, and new libraries conflict with the constraints of this project | No installation, no execution, no copying; only the audit-first method is retained, and you must first confirm whether this is the repository with the same name originally pointed by the user |
| [alphagov/govuk-design-system](https://github.com/alphagov/govuk-design-system) | `efb0d77d38b7ed7f921697564d2c47723d434977`; site use `govuk-frontend ^6.4.0` | MIT | Actively maintained; the upstream is the design system documentation station, and the actual reusable implementation is located in another warehouse; installation will bring in an independent vision and dependency system | Task clarity, form errors, warnings, summary lists, keyboard and accessibility validation discipline | GOV.UK brand language, service page templates and UK public services content structure | Method references take precedence; 7B does not introduce packages or copy brand styles |
| [carbon-design-system/carbon](https://github.com/carbon-design-system/carbon) | `82f04fbfdb385323883f4f8e3ce97a14865a744a`; submitted as `v11.114.0-rc.0` | Apache-2.0 | Active large Yarn monorepo, package and toolchain scope is much larger than the current project; this commit is a release candidate and not a stable adoption decision | Hierarchy for high-density workspaces, status notifications, data tables, sidebars, and complex forms | Enterprise console density, overall visual branding, and large-scale component dependencies | As a reference for complex state expression; RC is not used and Carbon dependency is not added. |
| [primer/react](https://github.com/primer/react) | `1d5206a71c63ddb66f54e53e867d44c0c1a93a60`；`@primer/react 38.35.0` | MIT | Active React component library; the package itself contains multiple runtime dependencies, icons, virtualization, live regions and polyfills | Product sidebar, NavList, focus, live region, dense list, and status labels | GitHub Developer Tools Visual Identity and Complete Component API | Method reference; at this stage, native Next.js/React/CSS is enough, no new dependencies are needed |

### 6.3 License and Exit Plan

- MIT and Apache-2.0 generally allow use by non-commercial projects subject to notices, licenses, and trademark boundaries, but no licensed code was copied this time, so the repository license remains PolyForm Noncommercial 1.0.0;
- Candidate names, logos, brand colors, screenshots and sample content will not become the assets of Yunyixue;
- 7B continues to use existing Next.js, React, and native CSS by default. If an interaction cannot be implemented safely without adding new dependencies, the gaps, package size, transitive dependencies, licensing and maintenance costs must be recorded first, and then confirmed by the project owner;
- When any candidate ceases maintenance, the license changes, the version cannot be locked, or unacceptable scripts are introduced, you can exit directly without affecting existing code because no runtime or build-time dependencies are currently established.

## 7. Comparable direction drafts

All three directions adhere to the confirmed first-level information architecture and retain "completion does not equal mastery". The differences are mainly in information density, visual focus and long-term use, and do not include logos or public brand assets.

### 7.1 Direction A: Evidence Workbench (recommended)

Positioning: restrained, clear, long-term user-friendly; continuing the low-stimulation color of "Still Waters, Deep Flows", but shifting from marketing-style headlines to prioritizing tasks and evidence. Drawing on GOV.UK’s clarity of expression, Carbon’s status hierarchy and Primer’s approach to product navigation, without duplicating its components or branding.

```text
┌──────────────┬─────────────────────────────────────────────────────────┐
│ 云奕学       │ 今日                         algorithm@0.2.2 · 有 2 项阻断 │
│              ├─────────────────────────────────────────────────────────┤
│ ● 今日       │ 当前任务                    │ 到期复习                    │
│   学习       │ 双语言数组遍历 · 35 分钟     │ 第 7 天主动提取 · 今天       │
│   证据       │ 为什么做 / 完成标准 / 开始   │ 保持证据：尚未产生            │
│   目标与行动 ├─────────────────────────────┴───────────────────────────┤
│   收件箱  3  │ 阻断事项                    最近变化                     │
│              │ 操作证据未 verified          来源候选待复核               │
│   设置       │ 仅影响就业实验，不影响学习    影响范围 / 时间 / 下一步       │
└──────────────┴─────────────────────────────────────────────────────────┘
```

The mobile version is sorted by "Current Tasks → Completion Standards → Due Review → Blocking → Recent Changes", with "Today, Learning, Evidence, Inbox, More" fixed at the bottom. The status also displays text and does not rely on color.

Pros: Best aligned with six ongoing issues; enough information but not crowded; ability to reuse existing colors and native CSS; lowest migration risk. Risk: The number of "Today" cards needs to be strictly limited, otherwise it will degenerate into another long dashboard.

### 7.2 Direction B: Focus on the canvas

Positioning: Only one learning task is highlighted at a time, and other information is accessed through compact context bars and segmented pages.

```text
┌──────────┬─────────────────────────────────────────────────────────────┐
│ 导航     │ 今日 / 当前任务              35 分钟 · 无外发 · 本机 Runner │
│          ├─────────────────────────────────────────────────────────────┤
│          │ 双语言数组遍历                                             │
│          │ 为什么做                                                   │
│          │ 完成标准                                                   │
│          │ [开始任务]                                                 │
│          ├─────────────────────────────────────────────────────────────┤
│          │ 下一步：第 7 天复习     阻断：操作证据尚未 verified          │
└──────────┴─────────────────────────────────────────────────────────────┘
```

Advantages: Minimal cognitive load, suitable for continuous learning; mobile reading sequence is natural. Risk: Putting evidence, sources, and changes to the next layer may reduce users' perception of limitations; not suitable as the only layout for inboxes and complex experiments.

### 7.3 Direction C: Status Console

Positioning: Present large volumes of evidence, sources, gates and audit status in compact lists, filters and timelines.

```text
┌──────────────┬─────────────────────────────────────────────────────────┐
│ 导航         │ 今日  任务 2  复习 1  阻断 2  变化 4                    │
│              ├─────────────────────────────────────────────────────────┤
│              │ 类型    范围                 状态       下一步           │
│              │ 任务    数组遍历             可开始     35 分钟          │
│              │ 复习    保持证据             到期       今天完成         │
│              │ 门禁    employment/cpp       阻塞       补验证证据       │
│              │ 来源    algorithm@0.2.2      待复核     查看差异         │
└──────────────┴─────────────────────────────────────────────────────────┘
```

Pros: Most efficient for status comparisons across sources, evidence, and experiments; good for inbox and system status. Risks: The risk of misunderstanding that two hours of learning a day is too much like an operation and maintenance console, reading fatigue and "status is progress" is highest; the mobile version requires a lot of rearrangement.

### 7.4 Comparison and recommendation

| Dimensions | A evidence workbench | B focus on canvas | C status console |
| --- | --- | --- | --- |
| Current task visibility | high | highest | in |
| Completion criteria and reasons | high | highest | in |
| Evidence limits visibility | highest | in | high |
| Blocking and change handling | high | in | highest |
| Risk of fatigue for two consecutive hours | low | lowest | high |
| Mobile adaptation difficulty | in | low | high |
| Reuse existing implementation | high | in | in |
| New dependency requirements | None | None | None |

It is recommended to select direction A as the global skeleton, adopt the focused layout of direction B in the "Learning" task body, and use the compact list of direction C in the "Inbox" and "System Status" parts. This is a page mode selected by task under the same design system, rather than mixing three sets of visual styles.

## 8. Confirmed minimum range of 7B

The project owner has confirmed the direction A combination plan and authorized 7B to only build the shell without realizing 7C/7D business aggregation in advance:

1. Create a unified application shell and unique navigation configuration;
2. The desktop sidebar displays six first-level areas, and the mobile bottom bar displays five entrances and "more";
3. Provides skip link, stable `main` target, page title and context slot;
4. Retain existing routes as compatible entrances and map them to new first-level areas without deleting existing business components;
5. "Today, Evidence, Inbox" can only display accurate restricted placeholders or existing identifiable data, and does not falsify aggregated results;
6. No modifications to APIs, databases, skill packs, evidence calculations, and existing vertical E2E business assertions;
7. Added shell testing for desktop/mobile navigation, keyboard focus, current page, and 200% text scaling.

Precise routing compatibility adopts the strategy of "retaining all existing routing and business components, and providing compatible entrances from the new first-level area"; 7B does not add new icon libraries, component libraries or accessibility test dependencies.

## 9. Project owner confirms results

The project owner confirmed on 2026-08-12:

- Accept the recommendation of "Direction A is the global skeleton, B/C is the local page mode";
- `taste-skill` definitely refers to `Leonxlnx/taste-skill`; this project continues to be a read-only candidate method source;
- 7B insists on zero new dependencies;
- The authorization implements 7B within the scope of Section 8; this authorization does not include 7C business aggregation.

## 10. 7B Achieve results

7B has established a unified shell with root layout, unique navigation model, shared page title and context, six-area sidebar for desktop and five-item bottom bar for mobile. "More" maintains first-level reachability of goals and actions and settings; old business routes and components are not removed or overwritten. The new entry only shows the exact limit or existing determined information, and the inbox uses "unsummarized" instead of fake unreads.

The implementation does not modify the API, database, skill packs, evidence calculations, dependency declarations, or lock files. Shell testing covers desktop, mobile, keyboard skip link, current page, effective 200% zoom and no landscape overflow, and retains original diagnostics to market research vertical E2E assertions. Full local `release-readiness` passed: 108 backend tests passed, 1 skipped as expected, 34 frontend unit tests, production build, 6 desktop/mobile E2E, contract parity and secret scan all passed.
