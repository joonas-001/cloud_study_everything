# Milestone 7F frontend acceptance

**English** · [简体中文](milestone-7f-experience-acceptance.md)

The owner accepted 7F as complete. Two non-blocking manual checks remain. The owner authorized 7F on August 15, 2026. The initial baseline was `main@60bf8e6` after PR #15 merged 7E. The integration baseline was `origin/main@d4f079c`, which included 6D. The working branch was `codex/milestone-7f`. The work added no dependencies and used external design skills only as references.

## Scope

Acceptance covered Today, diagnostics, Learning, Evidence, Goals and Actions, Inbox, Settings, readiness, employment experiments, and market research. Checks covered desktop, tablet, mobile, multiple browsers, keyboard use, forced colors, 200% text scaling, empty, loading, and error states, visual hierarchy, repeated navigation, the production build, and contract parity.

The phase kept backend logic, API contracts, the database, skill packs, and evidence calculations in place. It left the milestone 6 workspace, server, and deployment intact. External design skills were neither installed nor executed. Existing product evidence rules remained in force.

## Acceptance matrix

| Check | Method | Result | Evidence or remaining work |
| --- | --- | --- | --- |
| Main routes | Playwright checks of titles, main content, navigation, and overflow | Local pass | All 11 product pages passed in the accepted Windows test projects. |
| Desktop, tablet, and mobile | Fixed viewports and reading-order checks | Local pass | Desktop Chromium, Pixel 7, and the 834×1194 tablet viewport passed. |
| Multiple browsers | Read-only journeys in Chromium, Firefox, and WebKit | Automated pass | Windows Chromium and WebKit passed. PR #18 Linux CI recorded three Firefox passes and two configured skips. |
| Empty, loading, and error states | Empty database and controlled request holds or failures | Local pass | Real empty states and controlled loading and API failures passed. Missing records were presented as absent data. |
| Keyboard and semantics | Skip link, focus, landmarks, headings, accessible form names | Local pass | Chromium used the Tab key. WebKit verified programmatic focus and the same semantics. |
| Forced colors and 200% text | Playwright emulation, root font size, overflow | Automated pass | Forced-colors emulation and 200% root text checks passed across 11 pages. |
| Visual review | Representative desktop, tablet, and mobile screenshots | Local pass | Review included Today on desktop, Evidence on tablet, and Settings in WebKit. No overlap, clipping, or horizontal scroll was observed in the sampled views. |
| Repeated navigation | Repeated journeys with page-error capture | Local pass | Three rounds across Today, Learning, Evidence, Inbox, and Settings showed correct active navigation and no page exceptions. |
| Build and governance | `pnpm release-readiness` | Local pass | The replayed worktree recorded 114 backend passes, one expected skip, 42 frontend passes, the build, 22 E2E passes, and all governance checks. |
| Listening with a real screen reader | Windows Narrator script | Included in owner acceptance | Automated checks establish semantic prerequisites. |
| Real Windows high contrast | Windows theme, visual review, keyboard use | Non-blocking follow-up | Run on the actual Windows and browser combination. |
| Two hours of continuous study | Owner follows the usual study routine and records fatigue | Non-blocking follow-up | Requires a real two-hour session. |

## Manual acceptance scripts

### Windows Narrator

1. Start the local app and Narrator. Open Today using only the keyboard.
2. Activate the skip link. Confirm that Narrator reads one page heading.
3. Open Learning, Evidence, Inbox, More, Goals and Actions, and Settings.
4. Check that current navigation, loading, ordinary status, errors, and urgent errors are understandable in visual order. Note omissions and repeated announcements.
5. In Settings, verify input names, persistent guidance, the invalid email error, and the save result.
6. Record the browser and Narrator versions, blocking and non-blocking findings, and the acceptance decision.

### Real Windows high contrast

1. Enable a Windows high-contrast theme. Open Today, Learning, Evidence, Inbox, and Settings in the usual browser.
2. Use only the keyboard to distinguish the current navigation item, focus, buttons, links, form boundaries, disabled controls, and urgent and ordinary status.
3. Confirm that system colors leave content visible and that state has a cue besides color.
4. Record the Windows and browser versions, theme, blocking and non-blocking findings, and the acceptance decision.

### Two-hour study session

1. Follow the usual two-hour learning routine using real read-only or local tasks across diagnostics, Learning, Evidence, and Inbox.
2. Every 30 minutes, record reading fatigue, density, orientation, whether progress could be mistaken for mastery, and desktop or mobile switching.
3. At the end, record required adjustments, changes that can wait, and items accepted as-is.
4. Record a pass for either outstanding manual check only after the owner completes it and records the result.

## Adjustments and browser evidence

- At an 834 px tablet width and 200% text, learning actions overflowed. The narrow desktop and tablet layout now uses one column and wraps action buttons.
- On a clean database, long readiness or employment values and native WebKit control widths could stretch the grid. Direct form labels in the shell now allow shrinking, controls stay within their containers, and labels retain 6 px of space for focus outlines before clipping native internal overflow. The readiness grid uses one column at widths up to 1080 px. Field values, submission, and API contracts were preserved.
- A pixel-fixed sidebar crowded navigation at 200%. Direct `rem` scaling took too much space from the 834 px tablet. The sidebar now uses a fluid grid column bounded by `30vw` and the original design width. Desktop, tablet, and WebKit rechecks showed no horizontal overflow.

The test harness waits for network activity to settle before navigation and restores the root font size after each page. The cross-browser orchestration limit increased from 120 to 600 seconds. After replay onto main with 6C, the two journeys covering 11 pages and 18 navigations had a 60-second total test limit and a five-second limit per assertion. Controlled loading tests wait for all pending route callbacks after releasing the route. Repeated navigation checks the title and overflow after hydration requests settle. Page errors remain visible to the tests. Chromium verifies actual Tab-key entry, and WebKit verifies programmatic focus on the skip link.

Windows headless Firefox failed to start with `RenderCompositorSWGL failed mapping default framebuffer`. Sandbox settings stayed enabled, and Firefox ran in Linux CI. PR #18 CI recorded 22 successful jobs. The Linux matrix used Firefox 153 and showed 25 passes and eight configured skips. Windows recorded 22 passes and six skips. The difference was three Firefox passes and two skips.

The automated results and owner milestone acceptance are recorded above. The real high-contrast and two-hour reading checks remain pending, and WCAG certification was outside this validation. [PR CI](https://github.com/joonas-001/cloud_study_everything/actions/runs/32349073889) · [Design system](milestone-7e-design-system.en.md)
