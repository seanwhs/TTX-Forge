// Worksheets — print-styled fill-in templates (W2 scoping questionnaire, W3 RoE,
// W4 scorecard, W7 finding card, W8 program plan). Print button uses window.print().
import { Button } from "../components/ui/primitives";

const SHEETS = [
  {
    id: "W2", title: "W2 — Scoping Questionnaire", intro: "Six areas, 15-20 minutes of respondent effort, behavior-based prompts only. The critical question goes verbatim.",
    fields: [
      "1. Organizational context (sector, size, footprint, key products)",
      "2. IRP usage history — when was it last opened during a real incident, by whom, did it help?",
      "3. Prior incident friction — the two or three things that went badly last time (their words)",
      "4. Third-party risk — vendors with privileged access, MSSP/MDR, shared platforms",
      "5. Exercise history — what was tested, what was found, what happened to the findings",
      "CRITICAL QUESTION: If this exercise could reveal one thing about your incident response capability that you are genuinely uncertain about, what would it be?",
    ],
  },
  {
    id: "W3", title: "W3 — Rules of Engagement (seven elements)", intro: "One to two sentences per element, plain language, sponsor signature before design starts.",
    fields: [
      "1. Purpose and objectives (specific, measurable — not 'test incident response')",
      "2. Scope and boundaries (explicit out-of-scope list)",
      "3. No-blame clause (findings describe process gaps, not individual performance)",
      "4. STOP/PAUSE authority (who may stop, for what)",
      "5. Artifact handling (synthetic only — no real credentials, production data, PII)",
      "6. Communication rules (tagged exercise channels; real channels never used)",
      "7. Consultant/facilitator role (deliver injects, manage pacing — never technical answers)",
    ],
  },
  {
    id: "W4", title: "W4 — Decision-Friction Scorecard", intro: "Score 0-3 per dimension. A high-value inject does not need 3s everywhere — but if everything scores 0-1, the exercise is too easy.",
    fields: [
      "Inject ID: ____________   Ambiguity (0-3): ____   Ownership (0-3): ____",
      "Evidence (0-3): ____   Consequence (0-3): ____   Cross-functional (0-3): ____",
      "The decision this inject forces:",
      "The owner (who should make it — or the ambiguity you intend to expose):",
      "The observable behavior that distinguishes a strong response:",
      "Advice check: any dimension pair at 0-1/0-1 → recast; total ≥ 13 → mid-staircase only.",
    ],
  },
  {
    id: "W7", title: "W7 — Finding card (seven-element anatomy)", intro: "One card per finding. Resistance to naming owners is itself a governance finding.",
    fields: [
      "Finding title (the gap in process terms):",
      "Observation (timestamped, cites inject ID):",
      "Impact:",
      "Category (Policy / Execution / Tooling / Communication / Governance) + Severity (H/M/L):",
      "Named individual owner (a person, not a team):",
      "Due date:",
      "Validation method + ladder rung (documentation / walkthrough / micro-exercise / repeat observation):",
    ],
  },
  {
    id: "W8", title: "W8 — Two-quarter program plan", intro: "Q1 closes the AAR's top findings with micro-exercises; Q2 re-tests them unannounced and rotates the scenario family.",
    fields: [
      "Q1 opening objectives (each traces to a finding ID and inject ID):",
      "Q1 micro-exercises (finding → test → pass criterion):",
      "Q2 scenario family + rotation rationale:",
      "Q2 unannounced re-tests (which closed findings):",
      "Metrics targets for both quarters (current / prior / target / interpretation / next validation):",
      "Internal capability transfer: who owns the program after Q2?",
    ],
  },
];

export default function Worksheets() {
  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-900">Print worksheets</h1>
          <p className="mt-1 max-w-prose text-sm text-ink-soft">
            The five core templates from the workbook, styled for paper. Print-friendly: controls hide and fill-lines appear when you print.
          </p>
        </div>
        <Button onClick={() => window.print()}>🖶 Print all</Button>
      </div>
      {SHEETS.map((s) => (
        <section key={s.id} className="print-sheet rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-xl font-bold text-brand-700">{s.title}</h2>
          <p className="mt-1 text-sm text-ink-soft">{s.intro}</p>
          <div className="mt-4 space-y-2">
            {s.fields.map((f, i) => (
              <div key={i}>
                <p className="text-sm font-semibold">{f}</p>
                <div className="fill-line" />
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs italic text-ink-soft">TTX Forge Academy · Draft Edition · CC BY-SA 4.0 · Merlion Pay examples are illustrative sample data.</p>
        </section>
      ))}
    </div>
  );
}
