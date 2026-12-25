# TTX Forge Academy

A complete, FOSS ecosystem for designing, facilitating, and evaluating **cybersecurity tabletop exercises** — built from a single content source and published straight to GitHub Pages.

**TTX Forge: The Cyber Tabletop Field Manual** (Draft Edition) by Sean Wong — Enterprise Architect, AI-Native Full-Stack Developer, ACTA-certified Technical Trainer (Singapore).

## What's inside

| Path | What it is |
|---|---|
| `books/` | **Main book** + **companion workbook** (docx + pdf). Eight chapters/modules: failure modes, scoping & maturity, RoE, scenario design, the MSEL, facilitation discipline, findings & validation, the quarterly program. Full answer keys. |
| `training/` | **Slide deck** (52 slides, pptx + pdf, speaker notes), **trainer guide**, **student guide** (docx + pdf) — 2-day workshop and 6-week cohort mappings. |
| `tutorials/` | 9-part series rebuilding the reference app — every part uses *The Target → The Concept → The Implementation → The Verification*. |
| `app/` | **TTX Forge** reference application: exercise builder with Decision-Friction Scorecard, facilitator Runner (MSEL timeline, variance logging, hot-wash), findings tracker (seven-element anatomy), metrics dashboard (five program metrics + sponsor view). React 19 + TypeScript + Vite, 18 vitest tests, 100% client-side. |
| `website/` | The portal: book/workbook/tutorial readers (search + rigor toggles), downloads, the **embedded live app** at `/app` (sandboxed frame, Reset/Sandbox control, fullscreen, tutorial links), a **3D simulation game** (Breach Grid), an IndexedDB **content library** with JSON manifest export/import, a **local mastery tracker** (localStorage), and print-styled worksheets. |
| `tools/books/` | The single-source content model + generation toolchain (docx via docx-js, web content exporter). |
| `scripts/check-all.sh` | Runnable checks: FOSS license audit, artifact audit, bundle budget, offline fallback, storage round-trip, embedded-app smoke test, app tests. |

All case-study material (Merlion Pay Pte. Ltd.) is **illustrative sample data**. Nothing here is legal or regulatory advice.

## Publish to GitHub Pages

1. Push the repository (keep this layout — the workflow builds `app/` first, then `website/`):

```bash
git init && git add -A && git commit -m "TTX Forge Academy"
git remote add origin https://github.com/<you>/ttx-forge.git
git push -u origin main
```

2. GitHub → **Settings → Pages → Source: GitHub Actions**. The workflow runs `npm ci` in both `app/` and `website/`, builds the app bundle into `website/public/app/`, builds the site with `VITE_BASE=/<repo-name>/`, copies `dist/index.html → dist/404.html`, and publishes.

3. Local pre-flight (subpath verification):

```bash
cd website
VITE_BASE=/ttx-forge/ npm run build
npx serve dist -s    # deep links AND /app/ must both work
```

Subpath safety: `vite.config.ts` uses `base = process.env.VITE_BASE ?? "/"`; the router uses `basename={import.meta.env.BASE_URL}`; the embedded app bundle is built with `base: "./"` (no hard-coded `/` asset paths anywhere).

## Run things locally

```bash
cd app      && npm ci && npm test && npm run dev   # the exercise console
cd website  && npm ci && npm run dev               # the portal (reads public/content)
bash scripts/check-all.sh                          # full verification suite
```

## Regenerating the documents

The books, workbook, guides, and web content all render from one content model:

```bash
cd tools/books && npm ci
node generate-docs.js ./out all          # docx ×4
python3 postprocess-docx.py out/*.docx   # WPS-safe footers/page numbers
node export-web-content.js               # website/public/content/*.json
```

## License

Code: MIT. Text and figures: CC BY-SA 4.0. Third-party packages: `THIRD_PARTY_NOTICES.md`.
