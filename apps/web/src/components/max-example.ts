// Mirrors the local max walkthrough and the 0.2.2 checkpoint-cpp-code prompt.
// Never attach a preview answer to a course run or an evidence record.
const skill = "algorithm";
const version = "0.2.2";
export const exampleKey = `/learning:local:${skill}@${version}:first-max:v1`;
export const rounds = [[7, 4, 7], [-8, -2, -2], [3, 3, 8, 8]] as const;

export function hasMaxExample(id: string, revision: string) {
  return id === skill && revision === version;
}

export type Progress = {
  round: number;
  choice: number | null;
  assisted: boolean;
  retried: boolean;
};

export const start: Progress = { round: 0, choice: null, assisted: false, retried: false };

export function firstMaximum(values: readonly number[]) {
  return values.indexOf(Math.max(...values));
}

export function choose(progress: Progress, index: number): Progress {
  const values = rounds[progress.round];
  const answer = firstMaximum(values);
  if (progress.choice === answer || !Number.isInteger(index) || index < 0 || index >= values.length) {
    return progress;
  }
  return { ...progress, choice: index, retried: progress.retried || index !== answer };
}

export function advance(progress: Progress): Progress {
  if (progress.choice !== firstMaximum(rounds[progress.round])) return progress;
  const round = progress.round + 1;
  return round === rounds.length ? start : { ...start, round, assisted: progress.assisted };
}

export function parseProgress(raw: string | null): Progress | null {
  if (!raw || raw.length > 200) return null;
  try {
    const value = JSON.parse(raw);
    if (!value || value.scope !== exampleKey || Object.keys(value).length !== 5) return null;
    const { round, choice, assisted, retried } = value;
    if (!Number.isInteger(round) || round < 0 || round >= rounds.length ||
        typeof assisted !== "boolean" || typeof retried !== "boolean") return null;
    if (choice === null ? retried : !Number.isInteger(choice) || choice < 0 ||
        choice >= rounds[round].length || (!retried && choice !== firstMaximum(rounds[round]))) {
      return null;
    }
    return { round, choice, assisted, retried };
  } catch {
    return null;
  }
}
