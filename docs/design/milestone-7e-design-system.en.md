# Milestone 7E design system and accessibility baseline

**English** · [简体中文](milestone-7e-design-system.md)

Authorized August 14, 2026, from `codex/milestone-7d@9cb8d1b`. Milestone 7E unified the presentation and interaction states of existing pages with zero new dependencies. It passed the full local `release-readiness` suite.

## Design tokens

The [design tokens stylesheet](../../apps/web/src/app/design-tokens.css) defines semantic values.

| Role | Tokens | Purpose |
| --- | --- | --- |
| Text | `--color-text*`, `--font-*`, `--line-height-*` | Headings, body text, secondary text, code, and line height |
| Surfaces | `--color-canvas*`, `--color-surface*` | Pages, panels, subdued areas, and disabled controls |
| Interaction | `--color-action*`, `--color-focus`, `--control-size` | Links, buttons, focus, and minimum control height |
| Status | `--color-accent*`, `--color-danger*`, `--color-success*`, `--color-warning*` | Emphasis, errors, success, and warnings with text and other cues |
| Geometry | `--space-*`, `--radius-*`, `--shadow-*` | Spacing, boundaries, and visual hierarchy |
| Motion | `--duration-*`, `--ease-standard` | Short feedback transitions with reduced-motion support |

Legacy variables such as `--ink`, `--muted`, `--line`, `--paper`, `--deep`, and `--mist` map to the semantic tokens.

## Component requirements

- `StatusMessage` combines visible text, a non-color cue, and live-region semantics. Errors default to assertive announcements. Warnings use polite announcements except when a recovery or protocol issue immediately affects the action.
- Use native labels and constraint validation. Connect persistent instructions with `aria-describedby`. Custom field errors require `aria-invalid` and an association with visible error text.
- Loading states use `role=status`, `aria-live=polite`, and `aria-busy=true` with text.
- Display status, evidence levels, and pending reviews in words. Use color, bars, and graphics as additional cues.
- Use a baseline of 44 CSS pixels for buttons, inputs, and selects. Keyboard focus has a solid 3 px outline and an outer shadow.
- Share typography, boundaries, and overflow rules across tables, timelines, empty states, code output, and summaries.

## Contrast and layout adaptation

On the primary surface `#fbfcfb`, contrast ratios are 15.25:1 for body text, 6.17:1 for secondary text, 7.59:1 for actions, 6.31:1 for accent, 7.58:1 for danger, 6.84:1 for success, 6.44:1 for warnings, and 4.72:1 for focus. End-to-end checks require at least 4.5:1 for body text, secondary text, and action tokens.

`prefers-contrast: more` strengthens secondary text and boundaries. `forced-colors: active` preserves system-colored boundaries on buttons, statuses, and the current navigation item. `prefers-reduced-motion: reduce` reduces animations and transitions to near-zero duration. Grid children can shrink. Desktop and mobile checks cover effective zoom and horizontal overflow with the root text size set to 200%.

## Recorded verification

- ESLint, TypeScript, and 42 frontend unit tests passed.
- Eight desktop and mobile Chromium end-to-end tests passed.
- The production build generated 13 static pages. Screenshot review covered Today, diagnostics, planning, evidence, readiness, experiments, and market research on desktop and mobile.
- The local release suite passed with 108 backend tests and one expected skip, along with governance checks, contract parity, and the secret scan.

The 7E results establish an automated baseline. Physical screen reader testing, broader browser coverage, Windows high contrast, and a two-hour reading session belong to the [7F follow-up record (中文)](milestone-7f-experience-acceptance.md). The baseline provides no WCAG certification.
