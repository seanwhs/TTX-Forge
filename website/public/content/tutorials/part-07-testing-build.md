> **Status:** Completed — Part 7 of 8 | **Active:** Testing, Relative-Base Build, and the Embed Contract | **Next:** Part 8 — Portal Embedding and GitHub Pages Deployment

# Part 7 — Testing, Build, and the Embed Contract

> **The Target:** the full Vitest suite green (18 tests), a production build with a **relative base** that works from any subpath, and the bundle copied into the portal's `website/public/app/` — the embed contract Part 8 depends on.

## The Concept

Three quality gates, in the order you hit them:

1. **Unit tests** cover everything that is pure logic: scorecard math, metric computation, storage round-trips. UI components are exercised manually (Parts 3-6's verification steps) — for an app this size, that split maximizes the signal per test written.
2. **`tsc -b && vite build`** — type errors fail the build. Strict + `noUnusedLocals` catches dead code and implicit `any` before they ship.
3. **The relative-base rule.** A default Vite build emits absolute asset URLs (`/assets/index-*.js`). That works at `/` and breaks at `/ttx-forge/app/` on GitHub Pages. `base: "./"` emits `./assets/…` — the one-line decision that makes the bundle embeddable anywhere.

## The Implementation

### The config (one file, two consumers)

```ts
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { outDir: "dist", sourcemap: false },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
} as import("vitest/config").ViteUserConfig);
```

Vitest reads the same config — tests and builds share one source of truth for aliases and plugins.

### The suites

`src/lib/scorecard.test.ts` — friction totals, decision-richness, cliff detection, advice lines (8 tests).
`src/lib/storage.test.ts` — deep-copy isolation, save/load round-trip, corrupt fallback, export/import schema check, reset pristineness (6 tests).
`src/lib/metrics.test.ts` — the three time metrics against a synthetic Merlion Pay-shaped session (5/8/22 minutes), closure and repeat math, CSV sections (7 tests → 4 with the three time metrics, 4 total in that file's four describes).

Total: **18 tests**, all against pure modules, all runnable in Node without a browser.

### Build and smoke-test

```bash
npm run build          # tsc -b && vite build → dist/
npx serve dist -s      # verify the bundle at http://localhost:3000
```

Check `dist/index.html`: every asset URL must start with `./` — that is the embed contract. Copy the bundle into the portal:

```bash
mkdir -p ../website/public/app
cp -r dist/* ../website/public/app/
```

### The reset contract (for the portal frame)

`src/main.tsx` carries the postMessage listener from Part 2:

```tsx
window.addEventListener("message", (ev) => {
  if (ev.data && (ev.data as { type?: string }).type === "ttx-reset") {
    try { localStorage.removeItem("ttxforge.state.v1"); } catch { /* ignore */ }
    window.location.reload();
  }
});
```

The portal's **Reset / Sandbox State** button posts `ttx-reset` at the iframe; `?reset=1` covers environments where postMessage is unavailable. Documenting this here matters: the portal and the app are separate builds that share a *protocol*, not a process.

## The Verification

```bash
npm test          # 18 passed
npm run build     # exit 0, dist/ emitted
npx serve dist -s # deliver an inject + log a response at localhost:3000 — all features work
```

Pass conditions: 18/18 green; `dist/index.html` contains only relative asset URLs; the served bundle runs the full Builder→Runner→Findings→Metrics loop from a subpath (e.g. `localhost:3000/app/` if you served it nested); the reset protocol responds to `?reset=1` by clearing state and reloading.
