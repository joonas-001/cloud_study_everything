# Milestone 7F frontend acceptance

**English** · [简体中文](milestone-7f-experience-acceptance.md)

This English summary records the original acceptance evidence and remaining manual checks. The Chinese specification contains the complete matrix, manual scripts, and adjustment log. The project owner accepted 7F as complete.

## Verified coverage

- Eleven pages passed local route, heading, content, navigation, and horizontal overflow checks. The viewport matrix covered Chromium desktop, Pixel 7 mobile, and an 834×1194 tablet.
- Browser flows covered empty, loading, and error states, keyboard navigation, focus, landmarks, headings, accessible form names, forced-colors emulation, and 200% root text size.
- Representative screenshots were checked across desktop, tablet, and mobile. Three repeated navigation passes across Today, Learning, Evidence, Inbox, and Settings preserved active navigation and produced no page errors.
- Local release validation recorded 114 passing backend tests, one expected skip, 42 passing frontend tests, a successful production build, 22 passing end-to-end tests, and all governance checks.
- In PR #18 Linux CI, the browser matrix recorded 25 passes and eight configured skips, including three Firefox passes and two Firefox skips. Windows headless Firefox failed to start with `RenderCompositorSWGL failed mapping default framebuffer`. Linux CI provided Firefox coverage. [PR CI](https://github.com/joonas-001/cloud_study_everything/actions/runs/32349073889)

## Adjustments

Learning task actions wrap and use a single column at the narrow desktop and tablet breakpoint. Readiness and employment form controls can shrink to their containers without shortening values. The sidebar uses a fluid width capped at the original design width to preserve content room at 200% text size. Browser tests wait for the page to settle before repeated navigation. Chromium checks the skip link with the Tab key, and WebKit verifies programmatic focus.

## Manual follow-up

Windows Narrator was included in the owner's milestone acceptance. Automated semantic and focus checks cover only the conditions they exercise.

Two manual tasks remain open and are non-blocking:

- **Windows high contrast.** Use a real Windows high-contrast theme and the usual browser. Check keyboard navigation, focus, controls, status cues, and visible text across Today, Learning, Evidence, Inbox, and Settings. Record the Windows and browser versions, theme, and findings.
- **Two-hour reading session.** Follow a normal study session and record fatigue, information density, navigation clarity, and how easily the user distinguishes completed activity from evidence of skill. Note observations every 30 minutes and record any required adjustments.

These results do not establish WCAG certification. See the [design system](milestone-7e-design-system.en.md) for the component and accessibility baseline.
