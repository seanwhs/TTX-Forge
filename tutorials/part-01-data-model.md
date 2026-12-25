> **Status:** Completed — Part 1 of 8 | **Active:** The Data Model (MSEL types + Merlion Pay sample) | **Next:** Part 2 — Persistence (localStorage, export/import, reset)

# Part 1 — The Data Model: Modeling the MSEL as Typed Data

> **The Target:** typed models that can represent a complete exercise — the eleven MSEL columns, the five-dimension Decision-Friction Scorecard, facilitator notes, observed responses with variance, and the seven-element finding — plus the built-in Merlion Pay sample that the whole app (and every tutorial part) uses as fixture.

## The Concept

The field manual insists the MSEL is a *decision map, not a script*: every inject carries a decision, an owner, and an observable behavior, scored on five friction dimensions (0-3 each). It also teaches that variance is data — what was expected, what happened, and its significance. That is our data model in one paragraph. Three modeling decisions follow from it:

1. **Inject IDs are stable foreign keys** (`MP-INJ-01`…). Findings, metrics, and next quarter's validation injects all cite them, so they are fields, never array positions.
2. **Expected response is a required triple** (`decision` / `owner` / `observable`). If you cannot fill it, the field manual says the inject does not belong — the Builder in Part 3 will make that visible.
3. **Scorecard values are plain numbers 0-3** with helpers, not an enum zoo. The math (Part 3's design guards) is more valuable than ceremony.

## The Implementation

### `src/types.ts` — the whole model

```ts
export type Severity = "High" | "Medium" | "Low";

export type FindingCategory =
  | "Policy"
  | "Execution"
  | "Tooling"
  | "Communication"
  | "Governance";

export type Significance = "none" | "finding" | "artifact";

export interface DecisionFriction {
  ambiguity: number;        // 0 obvious … 3 multiple plausible paths
  ownership: number;        // 0 clearly assigned … 3 no clear authority
  evidence: number;         // 0 complete … 3 conflicting / incomplete
  consequence: number;      // 0 low … 3 immediate business impact
  crossFunctional: number;  // 0 none … 3 executive / third-party
}

export interface ExpectedResponse {
  decision: string;
  owner: string;
  observable: string;
}

export interface FacilitatorNotes {
  why: string;
  wrongPath: string;
  nudge: string;
  holdPushPivot: string;
  optional: string;
}

export interface ObservedResponse {
  at: string;               // ISO timestamp
  response: string;
  variance: string;
  significance: Significance;
}

export type InjectStatus = "pending" | "delivered";

export interface Inject {
  id: string;               // stable reference, e.g. MP-INJ-01
  timeRel: string;          // relative pacing, e.g. "T+0:10"
  channel: string;
  content: string;          // what the room sees
  technique: string;        // MITRE ATT&CK mapping
  expectedResponse: ExpectedResponse;
  scorecard: DecisionFriction;
  notes: FacilitatorNotes;
  isRedHerring: boolean;
  status: InjectStatus;
  deliveredAt?: string;
  observed: ObservedResponse[];
}

export interface Exercise {
  id: string;
  title: string;
  level: "L1" | "L2" | "L3" | "L4";
  sponsorNorthStar: string;
  objectives: string[];
  roles: string[];
  roe: string[];
  scenario: string;
  injects: Inject[];
}

export interface SessionEvent {
  at: string;
  kind: "deliver" | "decision" | "note" | "pause" | "reset";
  injectId?: string;
  text: string;
}

export interface Session {
  startedAt: string;
  events: SessionEvent[];
  hotWash: string;
}

export type FindingStatus = "open" | "closed";

export interface Finding {
  id: string;
  title: string;
  category: FindingCategory;
  severity: Severity;
  observation: string;      // timestamped, cites inject ID
  impact: string;
  owner: string;            // a named individual
  dueDate: string;
  validation: string;
  validationRung: "documentation" | "walkthrough" | "micro-exercise" | "repeat-observation";
  status: FindingStatus;
  closedAt?: string;
  fromInject?: string;
  repeatOf?: string;
}

export interface AppState {
  exercise: Exercise;
  session: Session;
  findings: Finding[];
}

export const CATEGORY_FIX: Record<FindingCategory, string> = {
  Policy: "Write or update the policy",
  Execution: "Training, drills, reinforcement",
  Tooling: "Technical investment",
  Communication: "Update contact lists, triggers, playbook",
  Governance: "Clarify roles, document delegation",
};
```

Note what the `Finding` type *forces*: `owner` is a string the UI will refuse to leave empty, `validationRung` is the validation ladder from the manual, and `repeatOf` exists so repeat findings can be tracked as a metric rather than rediscovered.

### `src/lib/sample.ts` — the built-in Merlion Pay exercise

The sample is teaching material — **illustrative sample data** for a fictional Singapore payments provider, exactly as in the field manual. It ships two findings so the Findings and Metrics tabs are never empty. The shape (abridged; the full file is [`app/src/lib/sample.ts`](../app/src/lib/sample.ts)):

```ts
import type { Exercise, Finding } from "../types";

export const SAMPLE_EXERCISE: Exercise = {
  id: "merlion-pay-vendor-access",
  title: "Merlion Pay — Vendor Access Weekend Incident (L2 Table Read)",
  level: "L2",
  sponsorNorthStar:
    "I am genuinely uncertain whether we could contain a vendor-access incident quickly, " +
    "because our vendor's remote-access account has a documented MFA exception and I do not " +
    "know who can revoke it on a Sunday.",
  objectives: [
    "Validate whether vendor-access revocation authority is clearly delegated when the named IR lead is unavailable",
    // ...
  ],
  // ... roles, roe, scenario ...
  injects: [
    {
      id: "MP-INJ-01",
      timeRel: "T+0:10",
      channel: "MSSP alert (email)",
      content: "MSSP alert: vendor support account logged into the payment-toggle admin console …",
      technique: "T1078 Valid Accounts",
      expectedResponse: {
        decision: "Triage the alert against the exception list and decide whether it is exercise-worthy.",
        owner: "SOC (Marcus) escalates to the on-call lead",
        observable: "Exception check referenced within 10 minutes; escalation attempted",
      },
      scorecard: { ambiguity: 2, ownership: 1, evidence: 1, consequence: 2, crossFunctional: 1 },
      notes: {
        why: "Opens below the headline event; tests whether the team knows the exception exists.",
        wrongPath: "Treating it as routine without consulting the access-review record.",
        nudge: "Process-referral: where are MFA exceptions documented, and who can read them right now?",
        holdPushPivot: "Hold — give the room time to find the exception record.",
        optional: "Required — sets the chain in motion.",
      },
      isRedHerring: false,
      status: "pending",
      observed: [],
    },
    // MP-INJ-02 … MP-INJ-07 — seven injects total, one red herring (MP-INJ-04),
    // friction rising to a mid-exercise peak (MP-INJ-03: 2-3-2-3-3), no opening cliff.
  ],
};

export const SAMPLE_FINDINGS: Finding[] = [
  {
    id: "MP-F-01",
    title: "Delegated incident-declaration authority is undefined",
    category: "Governance",
    severity: "High",
    observation: "At MP-INJ-02 (T+0:52) no participant could name who holds delegated authority …",
    impact: "Weekend incidents wait for the named individual; containment was delayed 22 minutes in-session.",
    owner: "Priya Raman, Head of Security Operations (illustrative)",
    dueDate: "",
    validation: "Micro-exercise: a 20-minute inject-only session … pass = declared within 10 minutes.",
    validationRung: "micro-exercise",
    status: "open",
    fromInject: "MP-INJ-02",
  },
  // MP-F-02 — backup-restore single-person dependency (Tooling / High)
];
```

Design the sample *with the staircase*: friction totals run 7 → 11 → 13 → 8 → 12 → 12 → 8 across the seven injects. That gives Part 3's cliff guard and Part 5's metrics realistic data to chew on.

## The Verification

Add the first test suite, `src/lib/scorecard.test.ts` (the scorecard helpers it imports arrive in Part 3 — for now write the two that only need the sample):

```ts
import { describe, expect, it } from "vitest";
import { SAMPLE_EXERCISE } from "./sample";

describe("sample exercise", () => {
  it("has seven injects with stable IDs", () => {
    expect(SAMPLE_EXERCISE.injects).toHaveLength(7);
    expect(SAMPLE_EXERCISE.injects[0].id).toBe("MP-INJ-01");
    expect(new Set(SAMPLE_EXERCISE.injects.map((i) => i.id)).size).toBe(7);
  });

  it("carries a red herring mid-chain and a fully-annotated expected response per inject", () => {
    expect(SAMPLE_EXERCISE.injects.filter((i) => i.isRedHerring)).toHaveLength(1);
    for (const inj of SAMPLE_EXERCISE.injects) {
      expect(inj.expectedResponse.decision).not.toBe("");
      expect(inj.expectedResponse.owner).not.toBe("");
      expect(inj.expectedResponse.observable).not.toBe("");
    }
  });
});
```

```bash
npm test   # 2 passed
```

Pass conditions: both tests green; `tsc` (`npm run build`) accepts the model with no implicit-`any` complaints; every inject in the sample passes the three-line check — if one of yours doesn't, the data model is already doing its job.
