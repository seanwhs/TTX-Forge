// TTX Forge — metrics unit tests (Tutorial Part 5 verification).
import { describe, expect, it } from "vitest";
import {
  exportSessionCsv,
  findingsClosedOnTime,
  repeatFindingRate,
  timeToContainment,
  timeToEscalation,
  timeToFirstAction,
} from "./metrics";
import { freshState } from "./storage";

function iso(offsetMinutes: number, base = "2026-01-10T09:00:00Z"): string {
  return new Date(new Date(base).getTime() + offsetMinutes * 60000).toISOString();
}

function sessionWithDeliveries() {
  const s = freshState();
  s.session.startedAt = iso(0);
  s.session.events = [
    { at: iso(2), kind: "deliver", injectId: "MP-INJ-01", text: "delivered" },
    { at: iso(7), kind: "decision", injectId: "MP-INJ-01", text: "Exception checked against AR-2024-118" },
    { at: iso(35), kind: "deliver", injectId: "MP-INJ-02", text: "delivered" },
    { at: iso(43), kind: "decision", injectId: "MP-INJ-02", text: "Declared under delegated on-call authority (escalated to deputy)" },
    { at: iso(60), kind: "deliver", injectId: "MP-INJ-03", text: "delivered" },
    { at: iso(82), kind: "decision", injectId: "MP-INJ-03", text: "Containment COA: disable vendor account, block gateway" },
  ];
  return s;
}

describe("time metrics", () => {
  it("computes time to first action from the triggering delivery", () => {
    const m = timeToFirstAction(sessionWithDeliveries().session.events);
    expect(m.minutes).toBe(5);
    expect(m.trigger).toBe("MP-INJ-01");
  });
  it("computes time to escalation", () => {
    const m = timeToEscalation(sessionWithDeliveries().session.events);
    expect(m.minutes).toBe(8);
    expect(m.trigger).toBe("MP-INJ-02");
  });
  it("computes time to containment decision", () => {
    const m = timeToContainment(sessionWithDeliveries().session.events);
    expect(m.minutes).toBe(22);
  });
  it("returns null when there is no session data", () => {
    expect(timeToFirstAction([]).minutes).toBeNull();
  });
});

describe("findingsClosedOnTime", () => {
  it("counts on-time closures and past-due opens", () => {
    const s = freshState();
    s.findings[0].dueDate = "2026-01-05";
    s.findings[0].status = "closed";
    s.findings[0].closedAt = "2026-01-04";
    s.findings[1].dueDate = "2026-01-02";
    const m = findingsClosedOnTime(s.findings, new Date("2026-01-10"));
    expect(m.total).toBe(2);
    expect(m.closedOnTime).toBe(1);
    expect(m.pastDue).toBe(1);
    expect(m.percentOnTime).toBe(50);
  });
});

describe("repeatFindingRate", () => {
  it("traces findings that reappeared from prior AARs", () => {
    const s = freshState();
    s.findings[0].repeatOf = "AAR-2025-07";
    const m = repeatFindingRate(s.findings);
    expect(m.total).toBe(2);
    expect(m.repeats).toBe(1);
    expect(m.percentRepeat).toBe(50);
  });
});

describe("exportSessionCsv", () => {
  it("exports inject log, findings, and sponsor view sections", () => {
    const csv = exportSessionCsv(sessionWithDeliveries());
    expect(csv).toContain("# Session log");
    expect(csv).toContain("MP-INJ-01");
    expect(csv).toContain("# Findings");
    expect(csv).toContain("# Sponsor view");
    expect(csv).toContain("Time to containment decision");
  });
});
