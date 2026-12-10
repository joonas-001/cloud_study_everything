# Milestone 8F issue reporting validation

**English** · [简体中文](milestone-8f-validation.md)

This summary covers the August 31, 2026 local acceptance of repository issue forms and in-app sanitized diagnostics. The Chinese record contains the full verification matrix and phase boundaries.

## Repository and reporting workflow

The repository provides bug, feature, and content or evidence forms. Blank issues are disabled in the repository configuration, and security reports use the private route. The versioned governance contract defines managed labels, triage, reasons for closure, and manual closure after 14 days without a requested follow-up. Accepted implementation issues require the exact stage, GitHub Milestone, and task tracker item. Implementation requires separate authorization. [Issue governance](../research/github-issues-workflow.en.md) · [Security policy](../../SECURITY.md)

In-app diagnostics use allowlisted metadata. Users preview the complete diagnostic, remove optional fields, and explicitly copy the result. The GitHub link becomes available after copying. Users review and submit on GitHub themselves. The link carries form and title selections, while the diagnostic stays in the clipboard. The preview does not persist records or accept attachments. [Reporting guide](../contributing/reporting-issues.en.md)

## Results

All 14 targeted tests passed. The complete local suite passed 146 backend tests with one expected skip, 44 frontend tests, the production build with 13 static pages, and 26 end-to-end tests with six configured skips. Browser tests exercised preview, optional field removal, clipboard copy, and link availability. This acceptance recorded local verification. Remote settings and reporting activation were outside its scope, and `algorithm@0.3.0` intake remained closed. [Later 8G validation](milestone-8g-validation.en.md)
