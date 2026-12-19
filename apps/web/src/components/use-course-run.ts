"use client";

import { getActiveLearningRun, getLatestLearningRun } from "@/lib/api";
import { usePageRead } from "./page-read";

export function useCourseRun(skill: string, version: string, latestOnly = false) {
  async function load(reader: typeof getActiveLearningRun, signal: AbortSignal) {
    const run = await reader(skill, version, signal);
    if (run && (run.skill_id !== skill || run.skill_version !== version)) {
      throw new Error("学习记录与当前课程版本不一致。");
    }
    return run;
  }
  const active = usePageRead(["active", skill, version],
    signal => load(getActiveLearningRun, signal), !latestOnly);
  const needLatest = latestOnly || active.data === null;
  const latest = usePageRead(["latest", skill, version],
    signal => load(getLatestLearningRun, signal), needLatest);
  return needLatest ? latest : active;
}
