# Milestone 7 frontend experience and navigation

**English** · [简体中文](milestone-7-frontend-redesign.md)

This English guide summarizes the approved redesign. The Chinese specification records the individual stage approvals, design research, and validation evidence. See [project status](../project-status.en.md) for the current acceptance status.

## Navigation

| Area | What the user finds |
| --- | --- |
| Today | Current task, estimated time, completion criteria, due reviews, blockers, and recent changes |
| Learning | Current plan, activities, submissions, reviews, sources, and learning history |
| Evidence | Six evidence dimensions, assessment history, gaps, and review flags |
| Goals and Actions | The selected goal, readiness, employment experiments, market research, and records of actions taken outside the application |
| Inbox | Items that need confirmation or action, information changes, and system status |
| Settings | AI and privacy, learning preferences, notifications, data and backups, and system status |

Today is the default application page. Desktop uses a sidebar with all six areas. Mobile uses Today, Learning, Evidence, Inbox, and More. More gives direct access to Goals and Actions and Settings. Reflow complex layouts in this order on smaller screens: current task, completion criteria, evidence, and sources.

Use a stable page title and a contextual header. Show the selected goal, exact skill pack version, relevant blocker, or action when it helps the current task.

## Learning, evidence, and actions

A saved plan preview can predate a later diagnostic or plan. Show that relationship and record which preview the learner chose. Keep progress, assessment, and retention separate.

The Evidence area covers understanding, execution, transfer, work samples, retention, and correction. Show the scope, evidence level, latest evidence, date, validity window, verification method, gaps, and any manual, retention, or source review flags. Keep review flags distinct from evidence. A `verified` or `retained` result applies to its assessed scope.

Use the goal explicitly selected by the learner. Employment can expose career readiness, experiments, and market research. Study and exam goals can stay focused on learning. The application prepares local materials and records the learner's manual actions outside the application.

Use real notifications and unread counts. Each inbox item identifies the type, scope, time, next action, outcome, and related audit record where available. Evidence notifications are created when a submission produces evidence and are deduplicated by attempt.

## Delivery and acceptance

| Stage | Scope |
| --- | --- |
| 7A | Audit the existing experience, compare candidate references, and obtain owner approval for the design direction |
| 7B | Establish the common desktop and mobile shell, page titles, and contextual headers |
| 7C | Connect Today and Inbox to actual tasks, evidence events, and notifications |
| 7D | Reorganize learning tasks and build the six-dimension Evidence area |
| 7E | Unify design tokens and components and verify the accessibility baseline |
| 7F | Validate desktop and mobile use, production build, contract parity, and the manual experience |

The [7A experience baseline](milestone-7a-experience-baseline.en.md) records the trade-offs. The approved design uses the evidence workspace for the overall shell, with focused reading and compact status views where appropriate. External projects informed the design research only. Each implementation stage kept its own authorization boundary.

See the [design system](milestone-7e-design-system.en.md) and the [7F acceptance record](milestone-7f-experience-acceptance.en.md).
