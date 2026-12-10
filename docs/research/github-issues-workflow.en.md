# GitHub issue governance

**English** · [简体中文](github-issues-workflow.md)

> Status: Eighth Milestone Method Baseline, does not constitute authorization to create GitHub Issues, tags, milestones, or automations
> Verification date: 2026-08-28 (Asia/Shanghai)
> Reference project: `xingkongliang/skills-manager@8f34bf144c579421e9dad25b89c9d936915d4615`
> License: refer to the warehouse root level MIT; this article only extracts the method and does not copy the template text or product code

## 1. Verification conclusion

There are multiple public warehouses under the `xingkongliang` homepage provided by the user. The one that directly corresponds to the "Same Issue Submission Process" and has been continuously used recently is [skills-manager](https://github.com/xingkongliang/skills-manager). This time it was verified:

- Submit the bug template under `8f34bf144c579421e9dad25b89c9d936915d4615` accurately;
- Feature Request template under the same submission;
- Issue Template configuration under the same submission;
- Pinned Guide [Issue #155](https://github.com/xingkongliang/skills-manager/issues/155);
- Representative Issues of Bug, Function, Security/Privacy categories, including #405, #406, #407;
- 2026-08-28 Observable recent Issue tags, status and body structure.

The core of this project is not complex project management, but compressing problem feedback into a low-threshold process:

```text
升级当前版本
  → 应用内点击“报告问题”
  → 自动复制脱敏诊断并打开预填 Issue
  → 用户补一句问题描述、粘贴诊断并提交
```

## 2. Composition of the original process

### 2.1 Bug template

The root-level template uses Chinese and English bilingual Markdown and only requires three areas:

1. `What happened? / 发生了什么？`;
2. `Diagnostics / 诊断信息`;
3. `Full logs (optional) / 完整日志（可选）`.

The template is automatically tagged with `bug`. Pinned Issue Description The "Report a Problem" button in the application will copy the version, operating system, Agent, interface language and recent log summary, and open the pre-filled template.

### 2.2 Feature Request Template

The functional template only requires `What would you like? / 想要什么？`, prompts the submitter to describe the problem to be solved and the desired behavior, and automatically adds the tag `enhancement`.

### 2.3 Entry configuration

`config.yml`：

- Blank Issues are prohibited;
- Questions, ideas, and general discussion go to Discussions;
- Provide official website entrance.

### 2.4 Quick guide to pinning

Issue #155 further provides:

- Upgrade to the current version that includes the automatic diagnostic button before submitting;
- Search for known issues first;
- A brief description will work, but a more complete diagnosis will be easier to locate;
- Both Chinese and English are accepted;
- `needs-info` can be closed if it is not replenished for two weeks, and the right to reopen is reserved;
- `known-issue` indicates that there is special tracking;
- For complex problems such as black screen, freezing, startup failure, etc., you can export the desensitized log compressed package.

### 2.5 Representative High Quality Issue

Although Issue #405 and #406 were created through a short Feature Request entry, the text actually added:

- desired change;
- Current behavior and precise versions/commits;
- Reviewable evidence;
- why it matters;
- Suggest improvements;
- acceptance criteria;
- Related governance discussions.

This structure is more suitable as Yunyixue’s formal functional, privacy and security matters template than the original functional template.

## 3. Parts that should not be copied

### 3.1 Inconsistent labels

There are feature suggestions in recent samples labeled `bug`, and there are also similar Issues without labels. If Yunyixue relies on tags to generate to-dos or issue access control, it must use managed tag collections and templates to automatically tag, and the tag semantics cannot drift.

### 3.2 Duplicate Issue

Security signature and GitHub Backup permission issues appeared in new issues that were re-established after being closed. Yunyixue requires explicit duplicate search, `duplicate-of` association and reopen rules, and the discussion context cannot be lost by rebuilding the Issue.

### 3.3 Lack of milestone binding

Recent Issues that were randomly checked did not have Milestone, Assignee or Project fields. Yunyixue has strict milestones and TODO ledgers. Each accepted implementation issue should be bound to precise milestones, stages and `TODO.md` numbers.

### 3.4 The complete log attachment is not suitable for direct copying

skills-manager supports dragging desensitized log zip into Issues. Yunyixue handles learning answers, code, evidence, AI configurations, marketing materials, revenue and private deployment information, with a higher risk of misinformation. The first version of Milestone 8 should not support full log attachments, but should only generate text diagnostics consisting of allowed list fields that can be previewed by the user.

### 3.5 Discussions may not be suitable for the single-user stage

Yunyixue is currently only used by the project owner. Unless it is open to the community or collaboratively maintained in the future, Questions/Ideas do not need to be separately enabled for Discussions; uncertain questions can still go to the Bug or Feature entrance and be recategorized during triage.

## 4. Yunyixue’s adapted entrance

It is recommended to use GitHub Issue Forms instead of directly copying the Markdown template to get required fields, drop-down options, and stable automatic tags. The proposed document will only be created after authorization at the corresponding stage of the eighth milestone:

| entrance | Proposal document | automatic labeling | Purpose |
| --- | --- | --- | --- |
| Defect report | `.github/ISSUE_TEMPLATE/bug.yml` | `type:bug`、`status:needs-triage` | Reproducible faults, error states, regressions |
| Features or improvements | `.github/ISSUE_TEMPLATE/feature.yml` | `type:enhancement`、`status:needs-triage` | New capabilities, experiences and operational improvements |
| Content or evidence issues | `.github/ISSUE_TEMPLATE/content.yml` | `type:content`、`status:needs-triage` | Sources, questions, answers, scope of abilities, evidence boundary issues |
| security issues | Private entrance in `config.yml` | Don't create public labels | Jump to [Chinese Security Policy ](../../SECURITY.zh-CN.md) and GitHub Private Vulnerability Reporting |

`config.yml` recommends:

- `blank_issues_enabled: false`；
- Do not direct security issues to public issues;
- Discussions is not forced to be enabled during the single-user phase;
- Document or private application portals are only displayed if the URL is stable and does not expose the Tailnet address.

## 5. Template fields

### 5.1 Defect Report

Required:

- One sentence summary of the problem;
- what happened;
- expected behavior;
- Minimum steps to reproduce;
- Scope of influence and whether it blocks learning;
- current version or commit;
- Desensitization diagnosis previewed by the user.

Optional:

- Screenshot, but must first confirm that it does not contain answers, codes, evidence text, accounts or private addresses;
- The relevant Issue, PR, audit ID, or error reason code.

### 5.2 Features or improvements

Required:

- problem to be solved;
- ideal behavior;
- Why is it needed now;
- Whether it conflicts with the confirmed product boundary;
- Observable acceptance criteria.

Optional:

- alternatives;
- Dependencies, costs, privacy and migration impacts;
- Relevant milestone or gap number.

### 5.3 Content or evidence issues

Required:

- Exact skills and versions;
- Capability area, unit, activity or source ID;
- Question type: Source, fact, ambiguity, answer, Runner test, scale, level of evidence, or statute of limitations;
- Minimal reviewable description;
- Expectations for handling.

Direct pasting of user answers, complete code, work text, paid content or unlicensed third-party courses is prohibited.

## 6. In-app “report a problem” process

It is recommended to retain the four-step experience of the reference project, but add Yunyixue’s preview and outbound confirmation:

1. The user clicks to generate a diagnosis in "Settings → System Status → Report Problem";
2. The backend only generates the allow list fields, and the frontend fully displays the text to be copied;
3. The user can delete any optional field and confirm the copy;
4. The browser opens the pre-populated GitHub Issue page, and users can check and submit it themselves.

The system must not automatically create, submit or upload issues, send diagnoses in the background, and must not switch AI suppliers, call external AI, or access learning sources to generate diagnoses.

### 6.1 Fields allowing access to diagnostics

- Application versions, precise commits, and deployment policy versions;
- Non-identifying summaries of operating systems and architectures;
- Web/API health status and database schema revision;
- Current page routing and failed operation type;
- Exact skill package version, but does not include the learning text;
- Runner protocol, runtime ID/version, enablement status, and infrastructure reason code;
- The on/off state of the function switch, without keys or endpoints;
- Request audit ID, error reason code, time and time zone;
- Structured log event names and levels within the allowed list.

### 6.2 Access to diagnostics, screenshots or attachments is prohibited

- API, SMTP, OAuth, Microsoft, GitHub, Tailscale or other credentials;
- Username, email, Tailnet name, private IP, private URL, database path and any user local path;
- Learning answers, diagnostic answers, user code, works, transfer tasks and free text;
- Six-dimensional evidence text, real reviewer identity materials or sensitive attachments;
- Market source excerpts, AI prompt words, AI response original text and supplier request text;
- Income amounts, contracts, bills, banking information or expense details;
- SQLite data, backup keys, log text, or crash memory dumps;
- Docker Sockets, host mounts, and other infrastructure secrets.

The first version of Milestone 8 does not provide "full log zip upload". Private transfers, automatic desensitization, covert scanning, user-by-file preview, retention periods and deletion methods must be additionally confirmed if required later.

## 7. Labels and lifecycle

### 7.1 Managed tags

| Category | tag |
| --- | --- |
| Type | `type:bug`、`type:enhancement`、`type:content`、`type:governance` |
| Status | `status:needs-triage`、`status:needs-info`、`status:accepted`、`status:blocked`、`status:in-progress`、`status:needs-verification` |
| priority | `priority:p0`、`priority:p1`、`priority:p2` |
| area | `area:web`、`area:api`、`area:learning`、`area:evidence`、`area:runner`、`area:deployment`、`area:docs` |
| special relationship | `known-issue`、`duplicate`、`regression` |

Label descriptions and colors should be saved in the warehouse document or versioned configuration. Tag synchronization is an external writing operation on GitHub, and requires explicit authorization from the project owner when implemented. The remote repository cannot be automatically modified just because the template files have been merged.

### 7.2 Life cycle

```text
needs-triage
  → needs-info / duplicate / rejected-with-reason
  → accepted
  → blocked / in-progress
  → needs-verification
  → closed
  → regression 时 reopen
```

Rules:

- Search title, reason code, and capability/activity ID before submission;
- Duplicate issues will be associated with the original Issue first and the lost context will not be recreated;
- `needs-info` can be closed manually if there is no replenishment for 14 consecutive days, and the right to reopen is reserved; the first version does not establish a scheduled time to automatically close;
- `accepted` only indicates that the question is accepted and does not constitute stage authorization;
- Implementation issues must be bound to GitHub Milestone, `TODO.md` number and precise range;
- PR uses `Closes #...`, but will only be merged after testing, acceptance evidence, and limitations are complete;
- The reason for closure must be one of `completed`, `duplicate`, `not-planned` or `cannot-reproduce`, and state the reason;
- When the same defect reoccurs, priority is given to reopening and marking it as `regression`.

## 8. The relationship between GitHub and the warehouse ledger

- `AGENTS.md`: Confirmed long-term product and engineering constraints;
- `TODO.md`: Unique warehouse-level ledger for authorization, access control, blocking, and proof of completion;
- GitHub Milestone: A remote execution view of a confirmed stage;
- GitHub Issue: A verifiable issue or unit of work;
- Pull Request: Implementation, review and CI evidence;
- In-project database: Learning, evidence, and product audit truth, in no way replaced by GitHub Issues.

GitHub Issues cannot extend authorization on their own. Issues that have not entered `TODO.md` or have not obtained the required confirmation can be researched and triaged, but the `accepted` tag cannot be used to bypass project access control.

## 9. Proposed Eighth Milestone Deliverables

The eighth milestone proposes to add a special phase to complete:

- Configuration of three Issue Forms and disabling blank Issues;
- `SECURITY.md` and private security reporting portal;
- A top-level bilingual "How to Submit High-Quality Questions" guide in Chinese and English;
- Managed tag dictionary, Milestone and TODO mapping rules;
- Desensitization diagnosis that can be previewed, deleted, and only copied but not submitted within the application;
- Three E2Es: Bug, function, content/evidence;
- Repeat, needs-info, reopen, PR closing and release verification processes;
- Security testing and covert scanning without sensitive text.

Creating remote tags, Milestones, pinned Issues, turning on Private Vulnerability Reporting or actually submitting test Issues are all GitHub external write operations and must be executed after obtaining explicit authorization at the corresponding stage.

## 10. Maintain records

- 2026-08-28: Verified `skills-manager@8f34bf1` template, configuration, MIT license, top #155 and representative Issues; formed Yunyixue adaptation plan, and did not create or modify any remote Issues, tags, Milestone or warehouse settings.
