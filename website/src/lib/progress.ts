// Mastery tracker — localStorage only. Records visited routes, completed labs,
// self-check scores, and timestamps; supports export / import / reset.
// Key: ttxforge.portal.progress.v1 — nothing leaves the browser.
import type { BookDoc } from "./api";

const KEY = "ttxforge.portal.progress.v1";

export interface ProgressState {
  visited: Record<string, string>; // path -> last ISO timestamp
  labsCompleted: string[]; // lab / worksheet IDs
  selfChecks: Record<string, number>; // module -> 1..4
  updatedAt: string;
}

export function emptyProgress(): ProgressState {
  return { visited: {}, labsCompleted: [], selfChecks: {}, updatedAt: new Date().toISOString() };
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as ProgressState;
    if (!parsed || typeof parsed !== "object" || !parsed.visited) return emptyProgress();
    return { ...emptyProgress(), ...parsed };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    state.updatedAt = new Date().toISOString();
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // best-effort, as everywhere else in this app
  }
}

export function markVisited(path: string): ProgressState {
  const p = loadProgress();
  p.visited[path] = new Date().toISOString();
  saveProgress(p);
  return p;
}

export function toggleLab(id: string): ProgressState {
  const p = loadProgress();
  p.labsCompleted = p.labsCompleted.includes(id)
    ? p.labsCompleted.filter((x) => x !== id)
    : [...p.labsCompleted, id];
  saveProgress(p);
  return p;
}

export function setSelfCheck(module: string, score: number): ProgressState {
  const p = loadProgress();
  p.selfChecks[module] = score;
  saveProgress(p);
  return p;
}

export function resetProgress(): ProgressState {
  const p = emptyProgress();
  saveProgress(p);
  return p;
}

export function exportProgress(): string {
  return JSON.stringify({ schema: "ttxforge.portal.progress.v1", ...loadProgress() }, null, 2);
}

export function importProgress(json: string): ProgressState {
  const parsed = JSON.parse(json) as { schema?: string } & ProgressState;
  if (parsed.schema !== "ttxforge.portal.progress.v1" || !parsed.visited) {
    throw new Error("Not a TTX Forge progress file (schema mismatch).");
  }
  const p: ProgressState = { ...emptyProgress(), ...parsed };
  saveProgress(p);
  return p;
}

export function progressSummary(p: ProgressState, doc?: BookDoc | null): { visited: number; labs: number; checks: number; totalLabs: number } {
  return {
    visited: Object.keys(p.visited).length,
    labs: p.labsCompleted.length,
    checks: Object.keys(p.selfChecks).length,
    totalLabs: doc?.chapters.reduce((acc, c) => acc + c.blocks.filter((b) => b.type === "lab").length, 0) ?? 8,
  };
}
