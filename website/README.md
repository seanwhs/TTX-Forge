# TTX Forge — Website Portal

React 19 + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui-style components (Radix) + React Router v7 + React Three Fiber.

## Routes

| Route | Page |
|---|---|
| `/` | Home — hero 3D scene, ecosystem map, progress snapshot |
| `/books` | Online readers: field manual, workbook, student guide (full-text search, rigor toggles Applied/Analytical/Deep-Dive, PDF downloads) |
| `/tutorials` | The 9-part series with syntax highlighting (marked + highlight.js) |
| `/training` | Downloads: slide deck, trainer & student guides, both books |
| `/app` | **Embedded live app** — sandboxed iframe on `public/app/`, sandbox-mode banner, Reset/Sandbox State (postMessage `ttx-reset`), fullscreen, View Source / Open Tutorial Step link |
| `/game` | Breach Grid — 3D containment game wired to decision-friction concepts |
| `/library` | Content uploader (IndexedDB) + JSON manifest export/import |
| `/progress` | Mastery tracker (localStorage): visits, labs, self-checks; JSON export/import; problem-bank CSV export |
| `/worksheets` | Print-styled templates (scoping questionnaire, RoE, scorecard, finding card, program plan) |

## Develop, verify, build

```bash
npm ci
npm run dev        # local dev server
npm run verify     # pre-flight checks (lockfile sync, relative assets, content, downloads)
npm run build      # tsc + vite build + copy dist/index.html → dist/404.html
```

## GitHub Pages subpath

```bash
VITE_BASE=/ttx-forge/ npm run build
npx serve dist -s
```

- `vite.config.ts`: `const base = process.env.VITE_BASE ?? "/";`
- `src/main.tsx`: `<BrowserRouter basename={import.meta.env.BASE_URL}>`
- No hard-coded `/` asset paths; deep links survive refresh via `dist/404.html`.
- The embedded app bundle (`public/app/`) is built with `base: "./"` so it resolves under any subpath.

If the embedded frame cannot load (blocked network), the `/app` page shows an explicit fallback with local-run instructions — never an infinite spinner.
