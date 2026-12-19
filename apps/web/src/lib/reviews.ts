import type { LearningRunResponse, ReviewTaskResponse } from "@/generated/api-schema";

export type ReviewChoice = {
  id: string;
  title: string;
  due: string;
  review?: ReviewTaskResponse;
  correction: boolean;
};

export function reviewSchedule(run: LearningRunResponse | null) {
  const choices: ReviewChoice[] = [];
  const future: string[] = [];
  let missing = false;
  if (run && !["ended", "completed"].includes(run.status)) {
    const activities = new Map(run.activities.map(item => [item.id, item]));
    const enabled = run.status !== "paused";
    for (const review of run.reviews) {
      if (review.status === "scheduled" && !review.overdue) {
        future.push(review.due_at);
        continue;
      }
      if (!enabled || review.status === "passed") continue;
      const correction = review.status === "failed";
      const task = correction
        ? run.activities.find(item => item.type === "correction" &&
            item.template_activity_id === `review-correction:${review.id}`)
        : activities.get(review.activity_id ?? "");
      if (correction && task?.status === "completed") continue;
      if (!task || !["available", "correction_required"].includes(task.status) ||
          (!correction && task.type !== "review")) {
        missing = true;
        continue;
      }
      choices.push({ id: task.id, title: correction ? `第 ${review.checkpoint_index} 轮复习订正` : task.title,
        due: review.due_at, review, correction });
    }
    // Delayed code retests are activities without a separate review-task row.
    for (const task of run.activities) {
      if (task.type !== "review" || !task.activity_roles.includes("runner_retention") ||
          run.reviews.some(item => item.activity_id === task.id) || task.status === "completed") continue;
      if (!task.available_at) { missing = true; continue; }
      if (task.status === "pending") future.push(task.available_at);
      else if (enabled) choices.push({ id: task.id, title: task.title, due: task.available_at,
        correction: task.status === "correction_required" });
    }
  }
  choices.sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
  future.sort((a, b) => Date.parse(a) - Date.parse(b));
  return { choices, next: future[0], missing };
}

export function reviewTime(date: string) {
  return new Date(date).toLocaleString("zh-CN", { dateStyle: "long", timeStyle: "short", hour12: false });
}
