# TTX Forge — Reference Application

A client-side tabletop exercise console implementing the instruments from the field manual: an exercise builder with the Decision-Friction Scorecard, a facilitator Runner (MSEL timeline, session clock, variance logging, hot-wash), a findings tracker with the seven-element anatomy, and a metrics dashboard with the sponsor view.

Everything runs **entirely in the browser** — state persists in `localStorage` under `ttxforge.state.v1`; there is no server, no account, and no telemetry. The built-in Merlion Pay exercise is illustrative sample data.

## Run locally

```bash
npm ci        # or npm install
npm run dev   # http://localhost:5173
```

## Test

```bash
npm test      # vitest: scorecard, metrics, storage round-trips
```

## Build (relative-base static bundle)

```bash
npm run build             # outputs dist/ with base "./"
npx serve dist -s         # verify locally at http://localhost:3000
```

The build uses a relative base (`base: "./"`), so `dist/` works when served from any subpath — including the website portal's embedded frame (`website/public/app/`) and GitHub Pages project pages.

## Reset / sandbox protocol

- **In-app:** the header's **Reset sandbox** button restores the pristine Merlion Pay sample after confirmation.
- **From the portal:** the embedded frame listens for `postMessage({ type: "ttx-reset" })` (and `?reset=1`) to clear local state and reload — this powers the portal's "Reset / Sandbox State" control.

## Data model

`src/types.ts` mirrors the book: `Exercise` → `Inject[]` (eleven MSEL columns, scorecard, facilitator notes) → `ObservedResponse[]` (variance log) → `Finding[]` (seven-element anatomy, validation ladder) → metrics (`src/lib/metrics.ts`, Table 7.3 of the manual). Export/import is schema-tagged JSON (`ttxforge.state.v1`); CSV export produces the session log, findings, and sponsor view sections.

## Repository map

- Tutorial series: `../tutorials/part-00-introduction.md` … `part-08-deployment.md` rebuilds this app step by step.
- Website portal: `../website/` embeds the built bundle at the `/app` route in a sandboxed iframe with sandbox-mode banner, reset control, fullscreen toggle, and a "View Source / Open Tutorial Step" link.

## License

MIT. Third-party packages are listed in `../THIRD_PARTY_NOTICES.md`.
