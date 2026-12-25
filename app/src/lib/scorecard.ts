// TTX Forge — Decision-Friction Scorecard helpers (field manual Table 4.2).
import type { DecisionFriction, Inject } from "../types";

export const SCORECARD_DIMENSIONS = [
  { key: "ambiguity", label: "Ambiguity", low: "obvious answer", high: "multiple plausible paths" },
  { key: "ownership", label: "Ownership", low: "clearly assigned", high: "no clear authority" },
  { key: "evidence", label: "Evidence", low: "complete", high: "conflicting / incomplete" },
  { key: "consequence", label: "Consequence", low: "low", high: "immediate business impact" },
  { key: "crossFunctional", label: "Cross-functional", low: "none", high: "executive / third-party" },
] as const;

export type ScorecardKey = (typeof SCORECARD_DIMENSIONS)[number]["key"];

export function totalScore(s: DecisionFriction): number {
  return s.ambiguity + s.ownership + s.evidence + s.consequence + s.crossFunctional;
}

/** A high-value decision point scores at least one 2. A balanced staircase has no 3-3-3 start. */
export function isDecisionRich(inject: Inject): boolean {
  return Math.max(...Object.values(inject.scorecard)) >= 2;
}

/** Design guard: the opening inject must not open on a cliff. */
export function opensOnCliff(injects: Inject[]): boolean {
  const first = injects[0];
  if (!first) return false;
  return totalScore(first.scorecard) >= 12;
}

export function scorecardAdvice(inject: Inject): string[] {
  const tips: string[] = [];
  if (inject.scorecard.ambiguity <= 1 && inject.scorecard.ownership <= 1) {
    tips.push("Scores 0-1 on Ambiguity and Ownership: recast around a specific decision with an unclear owner, or cut the inject.");
  }
  if (totalScore(inject.scorecard) >= 13) {
    tips.push("Total friction is very high: this is a mid-staircase inject, not an opener.");
  }
  if (!isDecisionRich(inject)) {
    tips.push("No dimension reaches 2 — this inject forces no real decision. Attach a decision, owner, and observable behavior.");
  }
  return tips;
}
