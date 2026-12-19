import type { LearningActivityResponse, TodayLearningResponse } from "@/generated/api-schema";

const selectionKey = "study-day-selection";

export function rememberTask(runId: string, activityId: string) {
  try {
    localStorage.setItem(`study-last-task:${runId}`, activityId);
  } catch {
    // Last-task selection is optional when browser storage is unavailable.
  }
}

export function rememberToday(day: TodayLearningResponse) {
  try {
    sessionStorage.setItem(selectionKey, JSON.stringify({
      run: day.run_id,
      date: new Date(day.generated_at).toDateString(),
      ids: day.tasks.map(task => task.id),
    }));
  } catch {
    // The workspace still works when browser storage is unavailable.
  }
}

export function currentTask(run: string | undefined, available: LearningActivityResponse[]) {
  if (!run) return null;
  try {
    const lastId = localStorage.getItem(`study-last-task:${run}`);
    const lastTask = available.find((item) => item.id === lastId);
    if (lastTask) return lastTask;
  } catch {
    // Continue with the server's available task list.
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(selectionKey) ?? "null");
    if (saved?.run === run && saved.date === new Date().toDateString() && Array.isArray(saved.ids)) {
      for (const id of saved.ids) {
        const task = available.find(item => item.id === id);
        if (task) return task;
      }
    }
  } catch {
    // Only use a saved ID if it still refers to an available server activity.
  }
  return available[0] ?? null;
}

export function demoFor(task: Pick<LearningActivityResponse, "template_activity_id" | "title"> | null) {
  if (!task) return "sort";
  const id = task.template_activity_id?.split(":")[0] ?? "";
  if (/^(complexity-|math-)/.test(id)) return "growth";
  if (/^(structure-|checkpoint-(explanation|transfer|correction|project))/.test(id)) return "links";
  if (/checkpoint-(cpp|python)-code|retention-review/.test(id)) return "maximum";
  if (id.startsWith("programming-")) return "array";
  if (/增长|复杂度/.test(task.title)) return "growth";
  if (/链表|链式/.test(task.title)) return "links";
  if (/最大值/.test(task.title)) return "maximum";
  if (/排序/.test(task.title)) return "sort";
  return "array";
}
