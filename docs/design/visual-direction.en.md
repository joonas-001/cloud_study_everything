# Yunyixue initial visual direction

**English** · [简体中文](visual-direction.md)

Proposed July 27, 2026 for local single-user validation. Milestone 7E, authorized and implemented on August 14, established the [design tokens and accessibility baseline](milestone-7e-design-system.en.md). This proposal remains a starting point for visual design. Logo, trademark, public promotional assets, and final branding are outside its scope.

## Direction

The Chinese name 静水深流 describes a calm, readable interface for extended study. In the project name, 云 evokes knowledge sources, connections, and change, while 奕 evokes reasoning, order, and gradual improvement.

The owner approved an evidence workspace as the shared layout. Use a focused layout for learning tasks and compact lists for high-density status views. Keep refining these patterns based on real use, readability, and information density. [Frontend redesign overview](milestone-7-frontend-redesign.en.md) · [7A experience baseline](milestone-7a-experience-baseline.en.md)

## Principles

- Show the learner's goal, completion criteria, sources, assessment evidence, and next action before decorative elements.
- Use a quiet visual hierarchy and limited warm accents for progress and significant events.
- Give completion and evidence of skill separate visual treatments. A percentage, trophy, or streak alone conveys no assessment result.
- When plans, sources, or assessments change, show what changed, why, and who confirmed it.
- Control contrast, the number of colors, and motion frequency to reduce visual fatigue when reading, coding, or reviewing work.

## Initial palette

| Role | Value | Use |
| --- | --- | --- |
| Cloud 50 | `#F6F8F7` | Page background and subdued regions |
| Paper 0 | `#FFFFFF` | Primary content surfaces |
| Ink 900 | `#17212B` | Primary text and headings |
| Ink 600 | `#53616D` | Secondary text and metadata |
| Line 200 | `#D9E0E2` | Borders and dividers |
| Teal 700 | `#27656A` | Primary actions and current learning path |
| Teal 100 | `#DCEBEC` | Selection and subdued feedback backgrounds |
| Gold 600 | `#A96F24` | Evidence, review, and important reminders |
| Gold 100 | `#F5E8D3` | Evidence summary background |
| Red 700 | `#A13D3D` | Errors, blockers, and destructive actions |
| Green 700 | `#2F6B4F` | Passed verification within its assessed scope |

Use text, icons, or structural cues alongside color to describe status. The 7E design system defines the implementation tokens.

## Typography and layout

Prefer locally available Chinese sans-serif fonts for body text and a legible monospace font for numbers, code, complexity notation, and versions. Use size, spacing, and weight to establish headings. Set comfortable line height and cap long reading lines. Keep punctuation, numerals, and code consistent in mixed Chinese and English text.

```css
font-family:
  Inter, "Noto Sans SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
```

Use Inter or Noto Sans SC when installed locally. The initial release uses no network font requests.

The shared shell uses a desktop sidebar and mobile bottom navigation. Today, Learning, Evidence, Goals and Actions, Inbox, and Settings are top-level areas. A complex learning workspace may display the task path, current task, and evidence or sources. Use a single primary column for simple pages. On mobile, order content as task, completion criteria, evidence, and sources. Keep actions near the item they affect.

Use light borders, spacing, modest corner radii, and restrained shadows. Prefer lists, tables, or timelines for dense information. Evidence views cover understanding, execution, transfer, work samples, retention, and correction, with access to criteria, recent evidence, review timing, and gaps. Source views show title, publisher, original link, publication date or version, retrieval date, evidence strength, and conflict or review flags. Label AI-generated material, user confirmation, system validation, and external-source content distinctly.

## Motion and accessibility

Keep motion short and purposeful. Use it to explain state changes, preserve continuity, or show ongoing work. Loading states name the operation, such as checking sources. Respect `prefers-reduced-motion`.

Target WCAG AA contrast for text and key controls. Support keyboard-only use, visible focus, and programmatic associations for form errors. Provide text alternatives for charts and color-coded status. Validate reading and interaction order on desktop, tablet, and mobile. Keep the workspace free of persistent animation, saturated gradients, low-contrast glass effects, gamified pressure, and promotional copy that crowds out study tasks.

## Validation

Check the information hierarchy on the home page, diagnostic interview, learning task, and evidence detail. Cover empty, loading, error, and external-AI-disabled states. Verify keyboard navigation, focus order, scaling, reduced motion, and clarity of evidence versus completion. Include approximately two hours of continuous learning in the manual fatigue review. Record the reason, scope, and date of major design changes. [7F acceptance record](milestone-7f-experience-acceptance.en.md)
