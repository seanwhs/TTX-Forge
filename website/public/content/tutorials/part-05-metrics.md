> **Status:** Completed — Part 5 of 8 | **Active:** Metrics and Exports (five program metrics + sponsor view + CSV) | **Next:** Part 6 — The Findings Tracker (seven-element anatomy)

# Part 5 — Metrics and Exports: The Sponsor View, Computed From Timestamps

> **The Target:** a Metrics tab that computes the five program metrics from session events, renders the sponsor-view table (current / prior / target / interpretation / next validation), and exports the whole session as CSV for the formal AAR.

## The Concept

The manual is blunt about metrics: measure *direction over repeated exercises*, and compute from timestamps, not recollection. All three time metrics share one shape — *delivery event → first matching decision event*, in minutes:

- **Time to first action** — first decision/note after the triggering (first delivered) inject.
- **Time to escalation** — first decision matching escalation vocabulary after a `-02`-style trigger.
- **Time to containment decision** — first decision matching containment/isolation/preserve vocabulary after a `-03`-style trigger.

The keyword matching is deliberately simple and *tuned to your vocabulary* — the module header says so. The two discipline metrics read the findings list: closure on time, and the repeat-finding rate (findings that carry a `repeatOf`). The sponsor view is a table, not a dashboard, because the manual wants it read in a five-minute meeting.

## The Implementation

### `src/lib/metrics.ts` — the pure core

```ts
export interface TimeMetric { label: string; minutes: number | null; trigger: string; decisionText: string; }

function isoMinutes(a: string, b: string): number {
  return Math.round(((new Date(b).getTime() - new Date(a).getTime()) / 60000) * 10) / 10;
}

export function timeToFirstAction(events: SessionEvent[]): TimeMetric {
  const first = events.find((e) => e.kind === "deliver");
  if (!first) return { label: "Time to first action", minutes: null, trigger: "", decisionText: "" };
  const decision = events.find((e) => (e.kind === "decision" || e.kind === "note") && e.at >= first.at);
  return {
    label: "Time to first action",
    minutes: decision ? isoMinutes(first.at, decision.at) : null,
    trigger: first.injectId ?? "",
    decisionText: decision?.text ?? "",
  };
}

export function timeToContainment(events: SessionEvent[]): TimeMetric {
  const trigger = events.find((e) => e.kind === "deliver" && (e.injectId?.endsWith("-03") || /contain|manipulat|alter/i.test(e.text)));
  if (!trigger) return { label: "Time to containment decision", minutes: null, trigger: "", decisionText: "" };
  const decision = events.find(
    (e) => e.kind === "decision" && e.at >= trigger.at && /contain|isolat|disable|block|preserv/i.test(e.text),
  );
  return { label: "Time to containment decision", minutes: decision ? isoMinutes(trigger.at, decision.at) : null, trigger: trigger.injectId ?? "", decisionText: decision?.text ?? "" };
}
```

Closure and repeat metrics:

```ts
export function findingsClosedOnTime(findings: Finding[], now = new Date()): ClosureMetric {
  const dated = findings.filter((f) => f.dueDate);
  const closedOnTime = dated.filter((f) => f.status === "closed" && (!f.closedAt || f.closedAt <= f.dueDate)).length;
  const pastDue = dated.filter((f) => f.status === "open" && new Date(f.dueDate) < now).length;
  return { total: dated.length, closedOnTime, pastDue,
           percentOnTime: dated.length ? Math.round((closedOnTime / dated.length) * 100) : null };
}

export function repeatFindingRate(findings: Finding[]): RepeatMetric {
  const repeats = findings.filter((f) => f.repeatOf).length;
  return { total: findings.length, repeats,
           percentRepeat: findings.length ? Math.round((repeats / findings.length) * 100) : null };
}
```

The sponsor view assembles all five, with an optional `prior` map from a previous export — *prior* is what makes it a trend, not a snapshot:

```ts
export function sponsorView(state: AppState, prior?: Record<string, string>): SponsorViewRow[] {
  // rows: metric, current, prior, target, interpretation, nextValidation
}
```

And the CSV export writes three sections — session log, findings, sponsor view — with RFC-4180 escaping:

```ts
function csvEscape(v: string): string {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function exportSessionCsv(state: AppState): string {
  // "# Session log\n" + inject rows
  // "# Findings\n" + finding rows
  // "# Sponsor view\n" + sponsor rows
}
```

### `src/components/Metrics.tsx` — the dashboard

Three metric cards on top (value, label, trigger inject), the sponsor table beneath (horizontally scrollable — the portal wraps it in `overflow-x: auto`), and the export buttons. The empty state says *why* it is empty: "No session data yet — run the exercise in the Runner tab… Metrics are computed from logged timestamps, not recollection."

## The Verification

`src/lib/metrics.test.ts` builds a synthetic session (deliveries at +2/+35/+60, decisions at +7/+43/+82 — the Merlion Pay shape) and asserts the three latencies are **5 / 8 / 22 minutes**, matching the manual's worked example. It also covers the closure/repeat math and the CSV sections.

```ts
it("computes time to containment decision", () => {
  const m = timeToContainment(sessionWithDeliveries().session.events);
  expect(m.minutes).toBe(22);
});
```

```bash
npm test   # 7 passed in this suite; whole repo green
npm run dev  # Metrics tab → run a delivery + decision in the Runner, come back, cards show minutes
```

Pass conditions: cards and table populate from a real session; "Export session CSV" downloads a file whose three sections open cleanly in a spreadsheet; a prior-export JSON supplied to `sponsorView` fills the *Prior* column.
