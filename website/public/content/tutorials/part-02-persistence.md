> **Status:** Completed — Part 2 of 8 | **Active:** Persistence (localStorage, export/import, reset) | **Next:** Part 3 — The Exercise Builder (scorecard + design guards)

# Part 2 — Persistence: localStorage, Export/Import, and the Reset Protocol

> **The Target:** a single storage module that loads state on startup, saves on every change, round-trips a schema-tagged JSON export/import, and resets to the pristine sample — the seam that makes the app embeddable and the sandbox banner honest.

## The Concept

A client-side app lives or dies by one rule: **the user must never lose work silently, and must never fear stale state**. We handle both with a tiny contract:

- One storage key (`ttxforge.state.v1`) holds the entire `AppState`. One key keeps export files and the reset protocol simple, and versioning happens in the *schema tag*, not the key name.
- Every read is defensive: corrupt or foreign JSON falls back to `freshState()` instead of crashing the app mid-exercise.
- Export/import is the same JSON with a `schema` tag — an import that does not carry our tag is rejected with a human-readable error rather than merged.
- `resetState()` powers the **Reset / Sandbox State** control. It clears the key and returns a deep copy of the built-in sample, so "reset" is provably pristine.

This module is also the *only* place that touches browser storage. When someone eventually wants a backend or IndexedDB, this file is the entire diff surface.

## The Implementation

### `src/lib/storage.ts`

```ts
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
  return JSON.stringify({ schema: "ttxforge.state.v1", exportedAt: new Date().toISOString(), ...state }, null, 2);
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
```

Two details worth calling out:

- `structuredClone` gives a *deep* copy of the sample. Without it, the first mutation of a delivered inject would write through to the module-level constant and "reset" would lie.
- `saveState` swallows quota/private-mode errors on purpose: an exercise must not die because a browser refuses storage. The UI keeps state in memory; the sandbox banner already says persistence is best-effort.

### Wire it into the shell (final form arrives in Part 4)

The App keeps one `useState` initialized from `loadState()` and saves on every change:

```tsx
const [state, setState] = useState<AppState>(() => loadState());

useEffect(() => {
  saveState(state);
}, [state]);
```

### The reset protocol (for the embedded frame, Part 8)

`src/main.tsx` listens for the portal's reset message so the "Reset / Sandbox State" button outside the iframe can clear the sandbox inside it:

```tsx
window.addEventListener("message", (ev) => {
  if (ev.data && (ev.data as { type?: string }).type === "ttx-reset") {
    try { localStorage.removeItem("ttxforge.state.v1"); } catch { /* ignore */ }
    window.location.reload();
  }
});
```

`?reset=1` is the no-postMessage fallback for keyboard-only and file:// contexts.

## The Verification

`src/lib/storage.test.ts` — a minimal `localStorage` shim keeps the suite runnable in plain Node (no jsdom needed):

```ts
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
```

The six tests: deep-copy isolation (mutate `freshState()`, assert the sample is untouched), save/load round-trip, corrupt-JSON fallback, export/import round-trip, foreign-schema rejection with the clear error, and reset returning pristine findings with the key actually cleared.

```bash
npm test   # 6 passed (plus Part 1's 2)
```

Pass conditions: all six green; killing the dev server mid-session and reopening restores the last state; an export file edited to `"schema": "other"` is refused on import with the schema-mismatch message.
