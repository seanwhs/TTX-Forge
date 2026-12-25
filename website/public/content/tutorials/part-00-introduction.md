> **Status:** Completed — Part 0 of 8 | **Active:** Series introduction & workspace setup | **Next:** Part 1 — The Data Model (MSEL types + Merlion Pay sample)

# Part 0 — Introduction: Outcomes, Architecture, and Workspace Setup

Welcome to the **TTX Forge** tutorial series. Over nine parts you will rebuild the reference application that ships in [`app/`](../app/) — a client-side tabletop exercise console that implements the instruments taught in the field manual (`books/main-book.pdf`): the Decision-Friction Scorecard, the MSEL as a decision map, facilitation variance logging, the seven-element finding anatomy, and the five program metrics. When you finish, the app you built and the app in `app/` will be the same app — and you will understand every line of it.

Everything is FOSS: React 19, TypeScript 5, Vite 6, and Vitest, all MIT-licensed. No backend, no accounts, no telemetry — the app runs entirely in the browser with `localStorage` persistence, which is also what lets it embed into the documentation portal ([`website/`](../website/)) and run on GitHub Pages.

## Who this series is for

- **Engineers on a security or resilience team** who want exercise tooling they can bend to their organization's vocabulary.
- **Trainers and consultants** who want to see (and modify) the mechanics behind the course's live demos.
- **Learners of the workshop** who learn best by building: the trainer guide's demos map to Parts 4-5.

Prerequisites: comfortable reading TypeScript (functions, interfaces, generics at a pinch), Node.js 20+ installed, and npm. No prior React is assumed — the UI code stays deliberately plain (one CSS file, no component framework inside the app).

## Outcomes

By the end of the series you can:

1. Model a MSEL as typed data — eleven columns, expected responses, scorecard, facilitator notes (Part 1).
2. Persist, export, import, and reset application state safely in a browser (Part 2).
3. Build an exercise editor that *enforces* design discipline: decision, owner, observable behavior, scorecard (Part 3).
4. Build the facilitator Runner: MSEL timeline, session clock, variance logging, hot-wash capture (Part 4).
5. Compute the five program metrics and a sponsor view from logged timestamps, and export CSV (Part 5).
6. Implement the findings tracker with named owners and a validation ladder (Part 6).
7. Test the core logic with Vitest and ship a relative-base static bundle (Part 7).
8. Embed the built bundle into the portal and deploy the whole ecosystem to GitHub Pages (Part 8).

## Architecture at a glance

```
<project-repo>/
├── app/                        ← you are rebuilding this
│   ├── index.html
│   ├── package.json            (react 19, vite 6, vitest 3, typescript 5)
│   ├── vite.config.ts          (base: "./" — the subpath-safety decision, Part 7)
│   └── src/
│       ├── main.tsx            (entry + reset protocol listener)
│       ├── App.tsx             (shell: Runner | Builder | Findings | Metrics)
│       ├── styles.css          (one plain stylesheet)
│       ├── types.ts            (the data model — Part 1)
│       ├── lib/
│       │   ├── sample.ts       (Merlion Pay, illustrative sample data)
│       │   ├── storage.ts      (localStorage + export/import/reset — Part 2)
│       │   ├── scorecard.ts    (scorecard math + design guards — Part 3)
│       │   ├── metrics.ts      (five metrics + sponsor view + CSV — Part 5)
│       │   └── *.test.ts       (Vitest suites)
│       └── components/
│           ├── Builder.tsx     (Part 3)
│           ├── Runner.tsx      (Part 4)
│           ├── Findings.tsx    (Part 6)
│           └── Metrics.tsx     (Part 5)
└── website/                    ← embeds the built app at public/app/ (Part 8)
```

Design decisions worth stating up front:

- **Client-side only.** Exercise content is sensitive and exercises are run in closed rooms; a no-server app is also the only shape that runs from a static GitHub Pages site. If you later want a backend, the storage module (Part 2) is the single seam to replace.
- **Relative base (`base: "./"`).** The app must work when served from `/ttx-forge/app/` inside the portal and on project pages. Absolute asset paths are the classic GitHub-Pages breaker; Part 7 shows the one-line fix.
- **Plain CSS, no UI framework.** The book's discipline is the product, not the chrome. One stylesheet keeps the diff readable.

## Workspace setup

**The Target:** a working Vite + React + TypeScript project named `ttx-forge` that renders a placeholder page, runs `npm run dev`, and passes a first `npm test`.

**The Concept:** Vite is the build tool and dev server; TypeScript checks types without emitting; Vitest shares Vite's config so tests and builds agree on one truth. We pin the toolchain in `package.json` so every reader gets the same build.

**The Implementation:**

```bash
mkdir ttx-forge && cd ttx-forge
npm init -y
npm install react react-dom
npm install -D typescript vite @vitejs/plugin-react vitest @types/react @types/react-dom
```

Create `vite.config.ts`:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { outDir: "dist", sourcemap: false },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
} as import("vitest/config").ViteUserConfig);
```

Create `tsconfig.json` (strict, no emit — Vite does the emitting):

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "verbatimModuleSyntax": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["vite/client"]
  },
  "include": ["src"]
}
```

Add the scripts to `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "type": "module"
}
```

Create `index.html` and a placeholder entry:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TTX Forge — Tabletop Exercise Console</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

```tsx
// src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

```tsx
// src/App.tsx — placeholder, replaced in Part 4
export default function App() {
  return <div style={{ padding: 24 }}>TTX Forge — placeholder</div>;
}
```

**The Verification:**

```bash
npm run dev      # placeholder renders at http://localhost:5173
npm run build    # tsc passes; dist/ produced
npm test         # "No test files found" is expected here — Part 1 adds the first suite
```

Pass conditions: the dev server serves the placeholder, `build` exits 0, and the built bundle loads from any path (inspect `dist/index.html` — every asset URL must be relative).

## Roadmap

| Part | Module | You build |
|---|---|---|
| 1 | The data model | `types.ts`, `lib/sample.ts` (Merlion Pay MSEL) |
| 2 | Persistence | `lib/storage.ts` + round-trip tests |
| 3 | The Builder | editor with scorecard + design guards |
| 4 | The Runner | MSEL timeline, clock, variance log, hot-wash |
| 5 | Metrics & exports | five metrics, sponsor view, CSV/JSON |
| 6 | Findings | seven-element anatomy, validation ladder |
| 7 | Testing & build | Vitest suites, relative-base bundle, embed prep |
| 8 | Deployment | portal embedding + GitHub Pages workflow |

House rule for the whole series: every part ends verified, and the repository you end with is the one that ships. Let's build.
