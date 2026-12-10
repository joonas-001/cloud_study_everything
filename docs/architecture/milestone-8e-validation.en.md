# Milestone 8E capability profile validation

**English** · [简体中文](milestone-8e-validation.md)

This summary covers the August 31, 2026 local acceptance. The Chinese record contains implementation details and the full check results.

## Profile and analytics

The read-only profile draws on existing learning, assessment, review, and Runner records. For `algorithm@0.3.0`, it groups evidence by 12 domains and 46 exact capability IDs. Older records without a capability scope are labelled `legacy_unscoped`. Evidence older than 90 days is counted as expired and contributes no current evidence level. Pending reviews are displayed separately.

JSON, CSV, and local print views exclude submission text, code, output text, credentials, financial amounts, and public links. Analytics track attempts, corrections, and reassessments. Time comparisons use task estimates and report `actual_minutes_available=false`.

## Shadow review evaluation

The fixed 1, 2, 4, 7, and 15-day schedule continues to determine real review tasks. The pinned shadow candidate requires at least 30 samples, five passes, five failures, and four checkpoint positions from the same exact skill pack version. Below that threshold it returns `insufficient_data`. It leaves tasks, evidence, and user conclusions unchanged. A schedule change requires offline calibration, a new pack version, and owner approval.

## Results

The local release suite passed 132 backend tests with one expected skip, 44 frontend tests, the production build with 13 static pages, and 22 end-to-end tests with six configured skips. The checks used temporary databases and synthetic records. `algorithm@0.3.0` remained closed to new sessions. [Later 8G validation](milestone-8g-validation.en.md)
