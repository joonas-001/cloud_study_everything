import { describe, expect, it } from "vitest";
import { advance, choose, exampleKey, firstMaximum, hasMaxExample, parseProgress, rounds, start } from "./max-example";

describe("first maximum preview", () => {
  it("is limited to the matching offline checkpoint", () => {
    expect(hasMaxExample("algorithm", "0.2.2")).toBe(true);
    expect(hasMaxExample("algorithm", "0.3.0")).toBe(false);
    expect(hasMaxExample("other", "0.2.2")).toBe(false);
    expect(rounds.map(firstMaximum)).toEqual([0, 1, 2]);
  });

  it("requires a correction before advancing and preserves help across rounds", () => {
    expect(advance(start)).toBe(start);
    expect(choose(start, 0)).toEqual({ ...start, choice: 0, retried: false });
    const wrong = choose({ ...start, assisted: true }, 2);
    expect(advance(wrong)).toBe(wrong);
    expect(choose(start, -1)).toBe(start);
    expect(choose(start, 3)).toBe(start);
    const fixed = choose(wrong, 0);
    expect(fixed.retried).toBe(true);
    expect(choose(fixed, 1)).toBe(fixed);
    const second = advance(fixed);
    expect(second).toEqual({ ...start, round: 1, assisted: true });
    const third = advance(choose(second, 1));
    expect(choose(third, 3)).toEqual({ ...third, choice: 3, retried: true });
    expect(advance(choose(third, 2))).toBe(start);
  });

  it("accepts only bounded, versioned choices and flags", () => {
    const saved = { ...start, scope: exampleKey };
    expect(parseProgress(JSON.stringify(saved))).toEqual(start);
    expect(parseProgress(JSON.stringify({ ...saved, assisted: true }))).toEqual({ ...start, assisted: true });
    expect(parseProgress(JSON.stringify({ scope: exampleKey, ...choose(start, 2) }))).toEqual({
      ...start, choice: 2, retried: true,
    });
    expect(parseProgress("{")).toBeNull();
    expect(parseProgress(null)).toBeNull();
    for (const patch of [
      { scope: "old" }, { choice: 2 }, { retried: true }, { extra: "text" }, { round: -1 },
      { round: 3 }, { choice: 4, retried: true }, { assisted: 1 }, { choice: "0" }, { round: 0.5 },
    ]) expect(parseProgress(JSON.stringify({ ...saved, ...patch }))).toBeNull();
  });
});
