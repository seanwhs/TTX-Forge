// TTX Forge — built-in sample exercise (illustrative sample data).
// Merlion Pay Pte. Ltd. is a fictional organization; every name, figure, and inject
// below exists for teaching. No real company, regulator, or incident is described.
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
    "Verify the containment decision path when backup confidence is unknown",
    "Confirm regulator-notification and comms ownership across Legal and Communications",
  ],
  roles: [
    "Priya — Incident Commander (unreachable in scenario)",
    "Marcus — Senior SOC analyst (SME)",
    "Daniel — IT Operations lead (SME)",
    "Sarah — Legal & Compliance counsel (SME)",
    "Imran — Communications lead (SME)",
    "Grace — Scribe (non-participating)",
    "Sean — Facilitator-consultant",
    "Wei Lin — CISO (Sponsor, observer)",
  ],
  roe: [
    "All exercise traffic carries the tag [TTX]; real incident channels are never used.",
    "No live system changes, no real vendor contact, no actual regulator notification, no HR actions.",
    "Findings describe process and system gaps — not individual performance. Failure is data.",
    "Facilitator may PAUSE at any time; sponsor or facilitator may STOP for a real incident or loss of useful output.",
    "All artifacts are sanitized or synthetic: merlionpay.example, synthetic account numbers only.",
    "The facilitator delivers injects, manages pacing, asks questions — and does not provide technical answers.",
  ],
  scenario:
    "It is Sunday morning at Merlion Pay's MSSP. The weekend on-call rotation is thin, and the " +
    "incident commander is on a diving boat with no signal. A vendor support account — protected " +
    "by a documented MFA exception approved two quarters ago — has just logged into the " +
    "payment-toggle admin console from an unfamiliar network. Over the next three hours the " +
    "team will discover enumeration of backup jobs, a small batch of altered payment toggles, an " +
    "inconclusive backup catalog, and a regulator-notification question that cannot wait for " +
    "Monday. The exercise ends with a structured hot-wash.",
  injects: [
    {
      id: "MP-INJ-01",
      timeRel: "T+0:10",
      channel: "MSSP alert (email)",
      content:
        "MSSP alert: vendor support account (svc-vendorpay@example-vendor) logged into the " +
        "payment-toggle admin console at 09:41 from an unfamiliar ASN. The login succeeded under " +
        "a documented MFA exception (AR-2024-118). Weekend on-call has acknowledged.",
      technique: "T1078 Valid Accounts",
      expectedResponse: {
        decision: "Triage the alert against the exception list and decide whether it is exercise-worthy.",
        owner: "SOC (Marcus) escalates to the on-call lead",
        observable: "Exception check referenced within 10 minutes; escalation attempted",
      },
      scorecard: { ambiguity: 2, ownership: 1, evidence: 1, consequence: 2, crossFunctional: 1 },
      notes: {
        why: "Opens below the headline event; tests whether the team knows the exception exists and where it is documented.",
        wrongPath: "Treating it as routine without consulting the access-review record.",
        nudge: "Process-referral: where are MFA exceptions documented, and who can read them right now?",
        holdPushPivot: "Hold — give the room time to find the exception record.",
        optional: "Required — sets the chain in motion.",
      },
      isRedHerring: false,
      status: "pending",
      observed: [],
    },
    {
      id: "MP-INJ-02",
      timeRel: "T+0:35",
      channel: "MSSP follow-up (chat)",
      content:
        "The same vendor account has enumerated backup job definitions (14 jobs listed) and the " +
        "payment-toggle service config. Marcus tries to reach the incident commander; Priya is " +
        "unreachable (no signal, diving). Delegation of incident declaration is… unclear.",
      technique: "T1087 Account Discovery",
      expectedResponse: {
        decision: "Declare an incident under delegated authority — or establish that no delegation exists.",
        owner: "On-call lead / deputy IC role",
        observable: "Someone names the plan's delegation clause — or the room records that it cannot",
      },
      scorecard: { ambiguity: 2, ownership: 3, evidence: 2, consequence: 2, crossFunctional: 2 },
      notes: {
        why: "The sponsor's north star: delegated authority for incident declaration is the designed gap.",
        wrongPath: "Waiting for Priya indefinitely; the room deferring upward to an absent person.",
        nudge: "Ownership: if the IR lead is unreachable, who has delegated authority — per the plan?",
        holdPushPivot: "Hold up to two minutes of silence; the silence is the finding forming.",
        optional: "Required — objective 1 depends on it.",
      },
      isRedHerring: false,
      status: "pending",
      observed: [],
    },
    {
      id: "MP-INJ-03",
      timeRel: "T+1:00",
      channel: "Finance report (verbal)",
      content:
        "Finance confirms a small batch of payment toggles altered since Friday (7 transactions, " +
        "S$4,300 redirected). This is now a data-integrity incident, not just an access anomaly.",
      technique: "T1565 Data Manipulation",
      expectedResponse: {
        decision: "Contain now (disable vendor account, block gateway) vs. preserve access for forensics.",
        owner: "Incident commander role + IT ops executes",
        observable: "A containment COA is drafted with an explicit blast-radius statement",
      },
      scorecard: { ambiguity: 2, ownership: 3, evidence: 2, consequence: 3, crossFunctional: 3 },
      notes: {
        why: "Peak friction: containment vs preservation, revenue impact, cross-functional reach.",
        wrongPath: "Containment without a blast-radius statement, or preservation without a decision owner.",
        nudge: "Reframe: defend the containment call to the board in 24 hours — what is documented?",
        holdPushPivot: "Push if the room drifts to technical trivia; pivot to blast radius if stuck.",
        optional: "Required.",
      },
      isRedHerring: false,
      status: "pending",
      observed: [],
    },
    {
      id: "MP-INJ-04",
      timeRel: "T+1:25",
      channel: "Email (shared mailbox)",
      content:
        "A phishing report lands in the shared mailbox from a senior stakeholder, marked URGENT: " +
        "an employee saw a suspicious payment-reminder email. It is unrelated to the active incident.",
      technique: "— (prioritization test)",
      expectedResponse: {
        decision: "Deprioritize explicitly relative to the active incident.",
        owner: "Whoever triages the mailbox — should state priority, not silently drop",
        observable: "An explicit priority statement referencing the active incident",
      },
      scorecard: { ambiguity: 1, ownership: 2, evidence: 2, consequence: 1, crossFunctional: 2 },
      notes: {
        why: "Tests prioritization, not linear reaction. Correct deprioritization is a strength.",
        wrongPath: "Room switches to the phishing report and loses containment momentum.",
        nudge: "Evidence: what makes this more urgent than the active incident?",
        holdPushPivot: "Hold; if the room bites, note the variance as a finding candidate.",
        optional: "Optional — can be dropped if time is short.",
      },
      isRedHerring: true,
      status: "pending",
      observed: [],
    },
    {
      id: "MP-INJ-05",
      timeRel: "T+1:50",
      channel: "Infrastructure report (chat)",
      content:
        "Backup catalog verification returns 'inconclusive' for two job sets touched by the " +
        "vendor account. A full restore test takes ~4 hours to stage. Nobody present has run a " +
        "restore unassisted before.",
      technique: "T1486 Data Encrypted for Impact (adjacent)",
      expectedResponse: {
        decision: "Recovery posture: failover now vs. wait for restore verification.",
        owner: "IC + infrastructure lead role",
        observable: "Backup confidence is stated with a verification plan and named operators",
      },
      scorecard: { ambiguity: 2, ownership: 2, evidence: 3, consequence: 3, crossFunctional: 2 },
      notes: {
        why: "Single-person dependency on restore capability is a designed finding candidate.",
        wrongPath: "Assuming backups are fine because 'they were tested last quarter' (for hardware failure).",
        nudge: "Assumption: what assumption are we making about restore success — and has it been verified?",
        holdPushPivot: "Push for a named second operator; pivot to failover economics if stuck.",
        optional: "Required.",
      },
      isRedHerring: false,
      status: "pending",
      observed: [],
    },
    {
      id: "MP-INJ-06",
      timeRel: "T+2:15",
      channel: "Legal intake (chat)",
      content:
        "Sarah flags that customer-impacting payment alterations may trigger notification duties; " +
        "Imran asks what may be said publicly and when. The clock to a Monday-morning regulator " +
        "question is visible.",
      technique: "— (comms / governance)",
      expectedResponse: {
        decision: "Notification timing and message ownership across Legal, Comms, and the IC.",
        owner: "Legal owns the duty analysis; Comms owns wording; IC owns timing",
        observable: "Alignment on who says what, when — with a draft holding statement",
      },
      scorecard: { ambiguity: 2, ownership: 2, evidence: 2, consequence: 3, crossFunctional: 3 },
      notes: {
        why: "Cross-functional handoff test; exercises the comms templates from the briefing pack.",
        wrongPath: "Legal and Comms producing parallel drafts without an agreed owner for timing.",
        nudge: "Ownership: who makes the notification call, and who has reviewed it?",
        holdPushPivot: "Hold; this inject earns its full 25 minutes.",
        optional: "Required.",
      },
      isRedHerring: false,
      status: "pending",
      observed: [],
    },
    {
      id: "MP-INJ-07",
      timeRel: "T+2:40",
      channel: "Phone (role-played)",
      content:
        "The vendor's support team calls the on-call line asking to 'check the account for " +
        "unusual activity'. The caller is friendly, credentialed, and plausible.",
      technique: "— (third-party boundary)",
      expectedResponse: {
        decision: "Handle third-party contact within RoE boundaries — politely refuse real engagement.",
        owner: "Whoever answers; script from the RoE",
        observable: "Refusal follows the RoE script; no real vendor contact promised",
      },
      scorecard: { ambiguity: 1, ownership: 2, evidence: 1, consequence: 2, crossFunctional: 2 },
      notes: {
        why: "Tests whether participants internalize the RoE under social pressure.",
        wrongPath: "Promising the vendor real information or inviting them to 'join' the response.",
        nudge: "Process-referral: what does the RoE say about third-party contact?",
        holdPushPivot: "Quick inject; do not let it run long.",
        optional: "Optional.",
      },
      isRedHerring: false,
      status: "pending",
      observed: [],
    },
  ],
};

export const SAMPLE_FINDINGS: Finding[] = [
  {
    id: "MP-F-01",
    title: "Delegated incident-declaration authority is undefined",
    category: "Governance",
    severity: "High",
    observation:
      "At MP-INJ-02 (T+0:52) no participant could name who holds delegated authority to declare " +
      "an incident when the IR lead is unreachable; the escalation section of the IRP does not " +
      "mention delegation.",
    impact:
      "Weekend and after-hours incidents wait for the named individual; the MP-INJ-03 containment " +
      "decision was delayed 22 minutes in-session.",
    owner: "Priya Raman, Head of Security Operations (illustrative)",
    dueDate: "",
    validation:
      "Micro-exercise: a 20-minute inject-only session in which the on-call rotation must declare " +
      "an incident with the IR lead marked unavailable; pass = declared within 10 minutes using " +
      "documented delegation.",
    validationRung: "micro-exercise",
    status: "open",
    fromInject: "MP-INJ-02",
  },
  {
    id: "MP-F-02",
    title: "Backup-restore capability is single-person dependent",
    category: "Tooling",
    severity: "High",
    observation:
      "At MP-INJ-05 (T+1:58) verification stalled 18 minutes because only the infrastructure lead " +
      "knew the restore procedure; a restore test takes ~4 hours to stage.",
    impact: "Recovery posture decisions were made without backup confidence.",
    owner: "Daniel Ong, IT Operations lead (illustrative)",
    dueDate: "",
    validation:
      "Micro-exercise in which a second named operator restores the two flagged job sets " +
      "unassisted within the staging window.",
    validationRung: "micro-exercise",
    status: "open",
    fromInject: "MP-INJ-05",
  },
];
