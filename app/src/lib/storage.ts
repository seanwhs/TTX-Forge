// TTX Forge — persistence: localStorage, export/import, and reset to sample data.
// Everything stays in the browser; there is no server and no telemetry.
import type { AppState } from "../types";
import { SAMPLE_EXERCISE, SAMPLE_FINDINGS } from "./sample";

const STORAGE_KEY = "ttxforge.state.v1";
export const STORAGE_KEY_EXPORT = STORAGE_KEY; // exported for tests and the reset protocol

export function freshState(): AppState {
  return {
    exercise: structuredClone(SAMPLE_EXERCISE),
    session: { startedAt: "", events: [], hotWash: "" },
    findings: structuredClone(SAMPLE_FINDINGS),
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed?.exercise?.injects) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable (private mode, quota). The app still works in-memory.
  }
}

export function exportState(state: AppState): string {
  return JSON.stringify(
    {
      schema: "ttxforge.state.v1",
      exportedAt: new Date().toISOString(),
      ...state,
    },
    null,
    2,
  );
}

export function importState(json: string): AppState {
  const parsed = JSON.parse(json) as { schema?: string } & AppState;
  if (parsed.schema !== "ttxforge.state.v1" || !parsed?.exercise?.injects) {
    throw new Error("Not a TTX Forge state file (schema mismatch).");
  }
  return parsed;
}

/** Clears stored state and returns the pristine built-in sample. */
export function resetState(): AppState {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return freshState();
}
