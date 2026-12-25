> **Status:** Completed — Part 3 of 8 | **Active:** The Exercise Builder (three-line discipline + scorecard guards) | **Next:** Part 4 — The Exercise Runner (MSEL timeline and variance logging)

# Part 3 — The Exercise Builder: Make the Design Discipline Mechanical

> **The Target:** a Builder tab where an exercise author edits metadata, objectives, RoE, scenario, and injects — and where every inject editor *requires* the three-line expected response and *shows* the Decision-Friction Scorecard with live design advice.

## The Concept

The field manual's design rule is: *if you cannot identify a specific decision, an owner, and an observable behavior for a phase, that phase does not belong.* Software cannot judge quality, but it can make the structure unavoidable: the Builder exposes the three lines as separate, labeled fields, computes the friction score live, and renders advice lines when a scorecard violates the staircase rules (no 0-1/0-1 opener, no 13+ opener, every inject needs at least one 2). The scorecard helper module is pure logic — which is exactly what makes it testable in Part 7.

## The Implementation

### `src/lib/scorecard.ts` — pure design guards

```ts
import type { DecisionFriction, Inject } from "../types";

export const SCORECARD_DIMENSIONS = [
  { key: "ambiguity", label: "Ambiguity", low: "obvious answer", high: "multiple plausible paths" },
  { key: "ownership", label: "Ownership", low: "clearly assigned", high: "no clear authority" },
  { key: "evidence", label: "Evidence", low: "complete", high: "conflicting / incomplete" },
  { key: "consequence", label: "Consequence", low: "low", high: "immediate business impact" },
  { key: "crossFunctional", label: "Cross-functional", low: "none", high: "executive / third-party" },
] as const;

export function totalScore(s: DecisionFriction): number {
  return s.ambiguity + s.ownership + s.evidence + s.consequence + s.crossFunctional;
}

/** A high-value decision point scores at least one 2. */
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
```

### `src/components/Builder.tsx` — the editor

The component (full source in [`app/src/components/Builder.tsx`](../app/src/components/Builder.tsx); the parts that carry the discipline):

Exercise metadata binds straight into `App`'s state via a `patchExercise` updater — title, level, north star, objectives, RoE, scenario:

```tsx
const patchExercise = (patch: Partial<AppState["exercise"]>) =>
  setState((s) => ({ ...s, exercise: { ...s.exercise, ...patch } }));
```

A new inject starts as a *blank discipline template* — three empty lines, baseline scorecard of 1s, `status: "pending"`:

```tsx
const blank: Inject = {
  id: nextInjectId(state), timeRel: "T+0:00", channel: "verbal", content: "",
  technique: "",
  expectedResponse: { decision: "", owner: "", observable: "" },
  scorecard: { ambiguity: 1, ownership: 1, evidence: 1, consequence: 1, crossFunctional: 1 },
  notes: { why: "", wrongPath: "", nudge: "", holdPushPivot: "", optional: "Optional" },
  isRedHerring: false, status: "pending", observed: [],
};
```

The inject row header always shows the live friction total — the scorecard is visible even collapsed:

```tsx
<span className="chip">friction {totalScore(inj.scorecard)}/15</span>
```

The expanded editor renders the three expected-response textareas side by side (decision / owner / observable), five scorecard `<select>`s from `SCORECARD_DIMENSIONS`, and the advice lines:

```tsx
{scorecardAdvice(inj).map((tip, idx) => (
  <p key={idx} style={{ color: "var(--danger)", fontSize: 13 }}>⚠ {tip}</p>
))}
```

Facilitator notes (why / wrong path / nudge / hold-push-pivot) are the last block — the "hidden layer" the manual keeps private, so it lives at the bottom of the form, clearly separate from what the room will see.

## The Verification

Extend `src/lib/scorecard.test.ts`:

```ts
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
```

```bash
npm run dev   # open the Builder tab: edit MP-INJ-03, drop Ambiguity to 0 and Ownership to 0 → the advice line appears
npm test      # all suites green
```

Pass conditions: advice appears exactly when a scorecard breaks a rule and disappears when fixed; the friction chip updates on every change; adding and removing injects leaves the remaining IDs untouched (they are foreign keys).
