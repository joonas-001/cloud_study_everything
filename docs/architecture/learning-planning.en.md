# Milestone 3 learning planning, sources, and notifications

**English** · [简体中文](learning-planning.md)

Approved on July 27, 2026 for local single-user validation. This milestone covers a draft algorithm skill pack and deterministic planning previews. See [project status](../project-status.en.md) for later milestones.

## Planning preview

An ended diagnostic session can feed a local plan proposal. Use `is_preview: true`, provider `local-deterministic`, and model `planner-sim-v1`. Lock the exact algorithm skill pack selected by the learner, source catalog version, and diagnostic session. Each unit includes a reason for its placement, a completion criterion, and references to the original sources.

Versions `0.1.0`, `0.2.0`, and `0.2.1` still serve historical references. New intake uses the `algorithm@0.2.2` draft. It covers the start of the shared algorithms curriculum. Users can edit, reject, or save a preview. The preview leaves free-text correctness unassessed and confers no formal plan approval, pack activation, mastery finding, branch access, or career advice.

## Sources and daily checks

Each versioned catalog entry records a stable ID, title, author or publisher, original URL, source type and authority level, rationale for the authority rating, version or publication date, retrieval date, monitoring method, and copyright and access notes.

Planning can combine verifiable published work from experts and institutions. Record conflicting views. Respect copyright and avoid implying participation or endorsement.

Check only registered sources on the first learning session of each local calendar day. Reuse the daily result on subsequent starts and allow manual rechecks. Prefer official APIs, feeds, version labels, `ETag`, and `Last-Modified`, subject to access terms, robots rules, rate limits, and copyright. Compare the final URL and explicit version where available. The first success establishes the baseline.

- On failure, retain the last successful snapshot, notify the learner, and keep the learning dashboard available.
- When a source is accessible but lacks comparable `ETag` and `Last-Modified` markers, record `indeterminate` and request manual review.
- When metadata changes, create a review candidate and a notification. The candidate flags possible changes that need review. New package versions, supplemental units, and plan changes require confirmation. Package deprecation requires its own decision.

## Notifications and email

| Severity | Examples | Default email behavior |
| --- | --- | --- |
| `required` | Verification codes, security or credential events | Send immediately if email is enabled |
| `action_required` | Update candidates and plans awaiting approval | Delay according to user preferences |
| `warning` | Source failures or possibly outdated data | Keep in-app and escalate by preference |
| `info` | No change, recovery, or routine status | In-app only or digest |

The email design draws on GitLab, Discourse, and Zulip for severity, scope, delay, read cancellation, batching, and frequency limits. In-app notifications remain the durable record. Email processing runs while the application is active and resumes only for still-valid pending messages. Windows Credential Manager holds the credentials. SQLite stores references, sender configuration, recipients, and delivery status. Send only the necessary summary and keep learning details local.

## AI provider profiles

Profiles declare the provider ID and name, adapter type, default or custom base URL, credential reference, model catalog interface, streaming, tool and structured-output capabilities, and whether live calls are enabled. This milestone executes only the local deterministic provider. OpenAI, DeepSeek, and Moonshot AI profiles cannot be selected for planning previews. A configuration change takes effect for new sessions. Existing sessions keep their provider, model, and credential reference.

## Verification

Check catalog schema, hashes and reference integrity, daily deduplication, baseline creation, source failures and review candidates, and reproducible previews with references and completion criteria. Verify notification reads, archive and email cancellation, test SMTP with a double in CI, and keep credential values out of storage, frontend responses, and logs. Test desktop and mobile flows, contract parity, and `release-readiness`.
