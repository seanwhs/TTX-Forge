// TTX Forge — scorecard unit tests (Tutorial Part 1 verification).
import { describe, expect, it } from "vitest";
import { isDecisionRich, opensOnCliff, scorecardAdvice, totalScore } from "./scorecard";
import { SAMPLE_EXERCISE } from "./sample";

describe("totalScore", () => {
  it("sums the five dimensions", () => {
    expect(totalScore({ ambiguity: 2, ownership: 3, evidence: 2, consequence: 3, crossFunctional: 3 })).toBe(13);
    expect(totalScore({ ambiguity: 0, ownership: 0, evidence: 0, consequence: 0, crossFunctional: 0 })).toBe(0);
  });
});

describe("isDecisionRich", () => {
  it("requires at least one dimension at 2 or above", () => {
    const base = { ambiguity: 1, ownership: 1, evidence: 1, consequence: 1, crossFunctional: 1 };
    expect(isDecisionRich({ ...SAMPLE_EXERCISE.injects[0], scorecard: base })).toBe(false);
    expect(isDecisionRich(SAMPLE_EXERCISE.injects[0])).toBe(true);
  });
});

describe("opensOnCliff", () => {
  it("flags a staircase that opens on a cliff (total >= 12)", () => {
    const cliff = [{ ...SAMPLE_EXERCISE.injects[0], scorecard: { ambiguity: 3, ownership: 3, evidence: 2, consequence: 2, crossFunctional: 2 } }];
    expect(opensOnCliff(cliff)).toBe(true);
    expect(opensOnCliff(SAMPLE_EXERCISE.injects)).toBe(false);
  });
});

describe("scorecardAdvice", () => {
  it("warns when ambiguity and ownership are both low", () => {
    const flat = { ...SAMPLE_EXERCISE.injects[0], scorecard: { ambiguity: 1, ownership: 1, evidence: 1, consequence: 1, crossFunctional: 1 } };
    expect(scorecardAdvice(flat).some((t) => t.includes("Ambiguity and Ownership"))).toBe(true);
  });
  it("gives no advice for a healthy opening inject", () => {
    expect(scorecardAdvice(SAMPLE_EXERCISE.injects[0])).toEqual([]);
  });
});
