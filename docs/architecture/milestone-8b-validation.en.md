# Milestone 8B skill pack validation

**English** · [简体中文](milestone-8b-validation.md)

This summary covers the local acceptance recorded on August 29, 2026. The Chinese record includes the exact baseline and detailed check results.

## Draft content

The `algorithm@0.3.0` draft covered 12 domains, 46 capabilities, 34 units totalling 4,740 minutes, 166 activities, and 60 assessment criteria. It included 64 diagnostic questions, 22 C++ and Python Runner tasks, six self-assessment rubrics, and four branch gates for engineering, interviews, contests, and theory.

Repository checks covered dependency graphs, references, diagnostic coverage, answer consistency, source authority, the six evidence dimensions, Runner scope, and closed intake. Historical packs through `0.2.2` retained their manifests and content digests.

## Results and limits

Local `release-readiness` passed with 121 backend tests, one expected skip, 43 frontend tests, a production build, and 22 end-to-end passes with six configured skips. Contract parity and secret scanning passed.

Static checks establish structure and internal consistency. Substantive source review, a second content review, and full live Runner validation were outside the 8B acceptance. Intake remained closed and `0.2.2` remained the default. [Later 8G validation](milestone-8g-validation.en.md)
