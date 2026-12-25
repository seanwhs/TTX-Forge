// TTX Forge — core data model.
// The MSEL fields mirror the Master Scenario Events List columns from the field manual
// (Table 5.1); the Decision-Friction Scorecard mirrors Table 4.2 (0-3 per dimension).

export type Severity = "High" | "Medium" | "Low";

export type FindingCategory =
  | "Policy"
  | "Execution"
  | "Tooling"
  | "Communication"
  | "Governance";

export type Significance = "none" | "finding" | "artifact";

export interface DecisionFriction {
  /** 0 obvious answer … 3 multiple plausible paths */
  ambiguity: number;
  /** 0 clearly assigned … 3 no clear authority */
  ownership: number;
  /** 0 complete … 3 conflicting or incomplete */
  evidence: number;
  /** 0 low … 3 immediate business impact */
  consequence: number;
  /** 0 none … 3 executive / third-party */
  crossFunctional: number;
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
  at: string; // ISO timestamp
  response: string;
  variance: string;
  significance: Significance;
}

export type InjectStatus = "pending" | "delivered";

export interface Inject {
  id: string; // stable reference, e.g. MP-INJ-01
  timeRel: string; // relative pacing, e.g. "T+0:10"
  channel: string; // delivery channel: email / chat / verbal / "news"
  content: string; // what the room sees
  technique: string; // MITRE ATT&CK mapping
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
  observation: string; // timestamped, cites inject ID
  impact: string;
  owner: string; // a named individual
  dueDate: string;
  validation: string; // validation-ladder method that tests the fix
  validationRung: "documentation" | "walkthrough" | "micro-exercise" | "repeat-observation";
  status: FindingStatus;
  closedAt?: string;
  fromInject?: string;
  repeatOf?: string; // prior AAR finding ID, if this reappeared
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
