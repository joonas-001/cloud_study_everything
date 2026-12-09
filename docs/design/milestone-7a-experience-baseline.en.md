# Milestone 7A experience baseline and design directions

**English** · [简体中文](milestone-7a-experience-baseline.md)

This English overview covers the design audit, approved direction, and first implementation boundary. The Chinese record contains the page-by-page audit, upstream comparison, and representative layouts.

## Audit and design decision

The audit mapped existing pages, navigation, empty and error states, and key learning journeys to the proposed product areas. Priorities included finding the next task, showing its completion criteria and rationale, locating evidence and blockers, and making recent changes visible.

| Direction | Primary use | Main trade-off |
| --- | --- | --- |
| A. Evidence workspace | Shared shell and evidence-aware pages | Combines tasks, context, and evidence with moderate mobile layout work |
| B. Focused canvas | Reading and completing learning tasks | Reduces reading fatigue and highlights completion criteria, with less persistent status context |
| C. Status console | Inbox and system status views | Prioritizes blockers and changes in a dense layout that takes more work to adapt to mobile |

On August 12, 2026, the owner approved A as the shared shell, B for focused learning content, and C for compact status lists. The audit used external projects, including `Leonxlnx/taste-skill`, as read-only research references.

## Approved 7B scope and result

7B established one application shell and navigation model, a six-area desktop sidebar, and a five-item mobile navigation bar. More preserves access to Goals and Actions and Settings. The shell provides a skip link, stable `main` target, page title, and contextual slots. Existing routes and components remain available. New entry pages display available information or explain their current limits.

The phase added no dependencies and left the API, database, skill packs, evidence calculations, and existing end-to-end business assertions intact. Aggregation work proceeded under later milestones. The local release suite passed with 108 backend tests, one expected skip, 34 frontend unit tests, a production build, six desktop and mobile end-to-end tests, contract parity, and secret scanning.

See the [frontend redesign overview](milestone-7-frontend-redesign.en.md), [initial visual direction](visual-direction.en.md), and [7F acceptance record](milestone-7f-experience-acceptance.en.md).
