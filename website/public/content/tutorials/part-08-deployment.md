> **Status:** Completed — Part 8 of 8 | **Active:** Portal Embedding and GitHub Pages Deployment | **Next:** Ship it — push the repository and enable Pages

# Part 8 — Portal Embedding and GitHub Pages Deployment

> **The Target:** the built app embedded in the portal at the `/app` route (sandboxed frame, sandbox banner, reset control, fullscreen toggle, tutorial link), and a GitHub Actions workflow that publishes the whole ecosystem to GitHub Pages under `/<repo-name>/`.

## The Concept

Two builds, one URL space. The portal (`website/`) is a React 19 + Vite + Tailwind + shadcn-style SPA with readers, downloads, the 3D game, the library, and the mastery tracker. The exercise console (`app/`) is the bundle from Part 7, copied into `website/public/app/` so the portal's build carries it as a static asset. They communicate only through the **embed contract**: a sandboxed iframe, the `ttx-reset` postMessage, and relative asset paths everywhere.

The GitHub Pages rules that matter (and are enforced in this repo's config):

- **Base path.** Project pages serve under `/<repo-name>/`, so the portal builds with `VITE_BASE=/<repo-name>/`, `vite.config.ts` honors it (`base = process.env.VITE_BASE ?? "/"`), and the router uses `<BrowserRouter basename={import.meta.env.BASE_URL}>`.
- **No hard-coded `/` asset paths** anywhere, including the embedded app bundle (Part 7's `base: "./"`).
- **`404.html` fallback.** A deep link like `/ttx-forge/books` must survive a refresh — copy `dist/index.html` to `dist/404.html` after building so Pages serves the SPA shell.
- **The workflow builds `app/` first, then `website/`.**

## The Implementation

### The embed route (portal side, `website/src/pages/AppEmbed.tsx`)

```tsx
const APP_URL = `${import.meta.env.BASE_URL}app/index.html`;
// <iframe src={APP_URL} title="TTX Forge — live app"
//   sandbox="allow-scripts allow-same-origin allow-downloads allow-modals allow-forms" />
```

`allow-same-origin` is required for the app's `localStorage` to function inside the frame; the sandbox-mode banner explains what that means in practice (all data stays in the browser).

The reset control posts the Part 7 protocol into the frame:

```tsx
const reset = () => frameRef.current?.contentWindow?.postMessage({ type: "ttx-reset" }, "*");
```

Fullscreen uses the standard Fullscreen API on the frame wrapper; the "View Source / Open Tutorial Step" link points at `/tutorials?highlight=part-04` (the Runner parts) and the GitHub source tree.

### The workflow — `.github/workflows/deploy-pages.yml`

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - name: Build reference app (app/)
        working-directory: app
        run: |
          npm ci
          npm test
          npm run build
          mkdir -p ../website/public/app
          cp -r dist/* ../website/public/app/
      - name: Build website with locked deps
        working-directory: website
        run: |
          npm ci
          npm run verify
          npm run build
          cp dist/index.html dist/404.html
        env:
          VITE_BASE: /${{ github.event.repository.name }}/
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with: { path: website/dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

### Push and enable (one time)

```bash
cd <project-repo>
git init && git add -A && git commit -m "TTX Forge Academy: books, training kit, tutorials, app, portal"
git remote add origin https://github.com/<you>/ttx-forge.git
git push -u origin main
# GitHub → Settings → Pages → Source: GitHub Actions
```

Local pre-flight for the subpath rule:

```bash
cd website
VITE_BASE=/ttx-forge/ npm run build
npx serve dist -s      # deep links and the embedded app must both work
```

## The Verification

| Check | Pass condition |
|---|---|
| Workflow run | `build` job: app tests 18/18, both `npm ci` steps clean, `404.html` present in the artifact |
| Pages URL | `https://<you>.github.io/ttx-forge/` loads the portal with correct asset paths (no blank page from absolute `/assets/…`) |
| Deep link | `/ttx-forge/app` and `/ttx-forge/books` survive a hard refresh (SPA fallback) |
| Embedded app | The `/app` route renders the console; the sandbox banner is visible; a delivery + decision round-trip works inside the frame |
| Reset | Portal **Reset / Sandbox State** clears the frame's state and reloads to pristine sample data |
| Subpath integrity | Browser devtools show zero requests to `/assets/…` (all are `/ttx-forge/…` or relative) |

That is the whole ecosystem: eight parts, one app, one portal, one command to publish. When something in your organization's vocabulary differs — inject IDs, metric thresholds, validation rungs — the seams are where the tutorials put them: `types.ts`, `sample.ts`, `metrics.ts`. Forge on.
