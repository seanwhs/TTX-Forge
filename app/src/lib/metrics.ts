// TTX Forge — program metrics (field manual Table 7.3) computed from session data.
// All durations are minutes between the triggering inject delivery and the decision event.
import type { AppState, Finding, Inject, SessionEvent } from "../types";

export interface TimeMetric {
  label: string;
  minutes: number | null;
  trigger: string;
  decisionText: string;
}

function isoMinutes(a: string, b: string): number {
  return Math.round(((new Date(b).getTime() - new Date(a).getTime()) / 60000) * 10) / 10;
}

/** Time to first action: first decision/note after the triggering (first delivered) inject. */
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

/** Time to escalation: first decision mentioning escalation keywords, after MP-INJ-02-style trigger. */
export function timeToEscalation(events: SessionEvent[]): TimeMetric {
  const trigger = events.find((e) => e.kind === "deliver" && (e.injectId?.endsWith("-02") || /escalat/i.test(e.text)));
  if (!trigger) return { label: "Time to escalation", minutes: null, trigger: "", decisionText: "" };
  const decision = events.find(
    (e) => e.kind === "decision" && e.at >= trigger.at && /escalat|declare|on-call|deleg/i.test(e.text),
  );
  return {
    label: "Time to escalation",
    minutes: decision ? isoMinutes(trigger.at, decision.at) : null,
    trigger: trigger.injectId ?? "",
    decisionText: decision?.text ?? "",
  };
}

/** Time to containment decision: first containment/isolation decision after MP-INJ-03-style trigger. */
export function timeToContainment(events: SessionEvent[]): TimeMetric {
  const trigger = events.find((e) => e.kind === "deliver" && (e.injectId?.endsWith("-03") || /contain|manipulat|alter/i.test(e.text)));
  if (!trigger) return { label: "Time to containment decision", minutes: null, trigger: "", decisionText: "" };
  const decision = events.find(
    (e) => e.kind === "decision" && e.at >= trigger.at && /contain|isolat|disable|block|preserv/i.test(e.text),
  );
  return {
    label: "Time to containment decision",
    minutes: decision ? isoMinutes(trigger.at, decision.at) : null,
    trigger: trigger.injectId ?? "",
    decisionText: decision?.text ?? "",
  };
}

export interface ClosureMetric {
  total: number;
  closedOnTime: number;
  pastDue: number;
  percentOnTime: number | null;
}

export function findingsClosedOnTime(findings: Finding[], now = new Date()): ClosureMetric {
  const dated = findings.filter((f) => f.dueDate);
  const closedOnTime = dated.filter((f) => f.status === "closed" && (!f.closedAt || f.closedAt <= f.dueDate)).length;
  const pastDue = dated.filter((f) => f.status === "open" && new Date(f.dueDate) < now).length;
  return {
    total: dated.length,
    closedOnTime,
    pastDue,
    percentOnTime: dated.length ? Math.round((closedOnTime / dated.length) * 100) : null,
  };
}

export interface RepeatMetric {
  total: number;
  repeats: number;
  percentRepeat: number | null;
}

export function repeatFindingRate(findings: Finding[]): RepeatMetric {
  const repeats = findings.filter((f) => f.repeatOf).length;
  return {
    total: findings.length,
    repeats,
    percentRepeat: findings.length ? Math.round((repeats / findings.length) * 100) : null,
  };
}

export interface SponsorViewRow {
  metric: string;
  current: string;
  prior: string;
  target: string;
  interpretation: string;
  nextValidation: string;
}

/** Sponsor view: current result, prior result, target, interpretation, next validation.
 * Prior values come from a previously exported metrics JSON if supplied. */
export function sponsorView(state: AppState, prior?: Record<string, string>): SponsorViewRow[] {
  const t1 = timeToFirstAction(state.session.events);
  const t2 = timeToEscalation(state.session.events);
  const t3 = timeToContainment(state.session.events);
  const c = findingsClosedOnTime(state.findings);
  const r = repeatFindingRate(state.findings);
  const fmt = (m: TimeMetric) => (m.minutes === null ? "not measured" : `${m.minutes} min`);
  return [
    { metric: t1.label, current: fmt(t1), prior: prior?.[t1.label] ?? "—", target: "≤ 10 min", interpretation: "Response speed on the triggering inject", nextValidation: "Repeat in next exercise, same scenario family" },
    { metric: t2.label, current: fmt(t2), prior: prior?.[t2.label] ?? "—", target: "≤ 8 min", interpretation: "Escalation paths clearing under ambiguity", nextValidation: "Unannounced declare-and-escalate micro-exercise" },
    { metric: t3.label, current: fmt(t3), prior: prior?.[t3.label] ?? "—", target: "≤ 10 min", interpretation: "Commitment under containment uncertainty", nextValidation: "Weekend scenario re-test" },
    { metric: "Findings closed on time", current: c.percentOnTime === null ? "no dated findings" : `${c.percentOnTime}%`, prior: prior?.["Findings closed on time"] ?? "—", target: "≥ 80%", interpretation: `${c.closedOnTime}/${c.total} closed by due date; ${c.pastDue} past due`, nextValidation: "Roadmap review at next AAR" },
    { metric: "Repeat finding rate", current: r.percentRepeat === null ? "no findings" : `${r.percentRepeat}%`, prior: prior?.["Repeat finding rate"] ?? "—", target: "≤ 20%", interpretation: `${r.repeats}/${r.total} findings trace to prior exercises`, nextValidation: "Cross-check against prior AAR finding IDs" },
  ];
}

function csvEscape(v: string): string {
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function toCsv(rows: Record<string, string>[], headers?: string[]): string {
  if (!rows.length) return "";
  const hs = headers ?? Object.keys(rows[0]);
  const lines = [hs.join(",")];
  for (const r of rows) lines.push(hs.map((h) => csvEscape(r[h] ?? "")).join(","));
  return lines.join("\n") + "\n";
}

/** Full session export: inject delivery/response log, then findings, then sponsor view. */
export function exportSessionCsv(state: AppState): string {
  const injectRows: Record<string, string>[] = state.exercise.injects.map((i: Inject) => ({
    injectId: i.id,
    timeRel: i.timeRel,
    status: i.status,
    deliveredAt: i.deliveredAt ?? "",
    expectedDecision: i.expectedResponse.decision,
    expectedOwner: i.expectedResponse.owner,
    expectedObservable: i.expectedResponse.observable,
    observedResponses: i.observed.map((o) => `[${o.at}] ${o.response} (variance: ${o.variance || "none"}; significance: ${o.significance})`).join(" | "),
  }));
  const findingRows: Record<string, string>[] = state.findings.map((f) => ({
    id: f.id,
    title: f.title,
    category: f.category,
    severity: f.severity,
    owner: f.owner,
    dueDate: f.dueDate,
    status: f.status,
    validation: f.validation,
    fromInject: f.fromInject ?? "",
    repeatOf: f.repeatOf ?? "",
  }));
  const sponsor = sponsorView(state).map((r) => ({ ...r }));
  return (
    "# Session log\n" + toCsv(injectRows) +
    "\n# Findings\n" + toCsv(findingRows) +
    "\n# Sponsor view\n" + toCsv(sponsor)
  );
}
