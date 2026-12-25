// TTX Forge — storage unit tests (Tutorial Part 2 verification).
import { afterEach, describe, expect, it } from "vitest";
import { exportState, freshState, importState, resetState, STORAGE_KEY_EXPORT } from "./storage";
import { SAMPLE_EXERCISE } from "./sample";

// Minimal localStorage shim for the node test environment.
const store = new Map<string, string>();
const g = globalThis as unknown as { localStorage?: Storage };
g.localStorage ??= {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: () => null,
  length: 0,
} as Storage;

afterEach(() => store.clear());

describe("freshState", () => {
  it("returns a deep copy of the built-in Merlion Pay exercise", () => {
    const s = freshState();
    s.exercise.injects[0].status = "delivered";
    expect(SAMPLE_EXERCISE.injects[0].status).toBe("pending");
    expect(s.exercise.injects).toHaveLength(7);
  });
});

describe("save/load round-trip", () => {
  it("persists and restores state via localStorage", async () => {
    const { saveState, loadState } = await import("./storage");
    const s = freshState();
    s.session.startedAt = "2026-01-10T09:00:00Z";
    saveState(s);
    const loaded = loadState();
    expect(loaded.session.startedAt).toBe("2026-01-10T09:00:00Z");
    expect(loaded.exercise.title).toContain("Merlion Pay");
  });
  it("falls back to fresh state on corrupt data", async () => {
    store.set(STORAGE_KEY_EXPORT, "{not json");
    const { loadState } = await import("./storage");
    expect(loadState().exercise.id).toBe("merlion-pay-vendor-access");
  });
});

describe("export/import", () => {
  it("round-trips through the schema-tagged JSON", () => {
    const json = exportState(freshState());
    const back = importState(json);
    expect(back.exercise.objectives).toHaveLength(3);
  });
  it("rejects foreign schemas with a clear error", () => {
    expect(() => importState(JSON.stringify({ schema: "other" }))).toThrow(/schema mismatch/i);
  });
});

describe("resetState", () => {
  it("clears storage and returns pristine sample data", async () => {
    const { saveState } = await import("./storage");
    const s = freshState();
    s.findings[0].status = "closed";
    saveState(s);
    const reset = resetState();
    expect(reset.findings[0].status).toBe("open");
    expect(store.has(STORAGE_KEY_EXPORT)).toBe(false);
  });
});
