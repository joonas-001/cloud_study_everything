# Milestone 4 review policy research

**English** · [简体中文](review-policy.md)

The project owner approved this fixed policy for the limited shared-curriculum preview in `algorithm@0.2.0`. Research was retrieved on July 28, 2026, Asia/Shanghai. The policy applies to the 4A review flow.

## Approved schedule

- After all initial activities are complete, move the learning run to `retention_pending`.
- Schedule active retrieval on days 1, 2, 4, 7, and 15 after initial completion. Passing each checkpoint schedules the next.
- Passing the day 15 checkpoint moves the run to `completed`, which records completion of this limited flow.
- A failed or uncertain answer leaves the run in `retention_pending` and adds a correction task. Retry the same checkpoint one day after the correction is complete. A pass resumes the original sequence.
- An overdue checkpoint stays due and gains priority. Keep the original date and record no skill failure solely for lateness.

Reviews use active retrieval and task variants. Rereading alone does not count as a pass. Intervals are fixed in 4A.

## Research basis

- **Murre and Dros (2015)** reproduced the tendency toward faster early forgetting and slower later decline. Their peer-reviewed direct replication used a single participant and nonsense syllables, with measurements at 20 minutes, 1 hour, 9 hours, 1 day, 2 days, and 31 days. The irregular curve and study material limit extrapolation to algorithm skills or exact review dates. [Replication and Analysis of Ebbinghaus’ Forgetting Curve](https://doi.org/10.1371/journal.pone.0120644)
- **Cepeda and colleagues (2008)** found that the most effective study gap grew with the target retention interval. The peer-reviewed study included more than 1,350 participants and test delays up to one year. It primarily used factual material and supports spacing without specifying the 4A dates. [Spacing Effects in Learning](https://doi.org/10.1111/j.1467-9280.2008.02209.x)
- **Pashler and colleagues (2007)** rated spaced learning as supported by moderate evidence and recommended quizzes that require active retrieval. [Organizing Instruction and Study to Improve Student Learning](https://ies.ed.gov/ncee/wwc/PracticeGuide/1)
- **Dunlosky and colleagues (2013)** rated practice testing and distributed practice as high-utility techniques. The review also notes less direct research on complex materials. These sources support the approach within its tested scope. [Improving Students’ Learning With Effective Learning Techniques](https://doi.org/10.1177/1529100612453266)
- **Rowland (2014)** found a retention benefit for retrieval over restudy in a meta-analysis. **Roediger and Butler (2011)** found in their review that feedback generally strengthens retrieval practice. 4A has limited feedback and correctness verification because it lacks independent human review, AI evaluation, and code execution. [Testing versus restudy](https://doi.org/10.1037/a0037559) · [Retrieval practice and retention](https://doi.org/10.1016/j.tics.2010.09.003)

## Evidence and future adaptation

The days 1, 2, 4, 7, and 15 are product defaults informed by spacing and retrieval research. 4A can produce up to `retained_limited`. Self-report and self-assessment cannot confer `verified` or unrestricted `retained` evidence.

Evaluate adaptive schedules after collecting sufficient real review outcomes and getting separate approval. Specify the model and evidence, target recall probability and thresholds by activity, cold-start parameters and minimum sample size, handling of anomalies and each outcome, and calibration checks. Document privacy, explainability, migration, rollback, and the new skill pack patch version. Display a predicted recall probability only after validating calibration.
