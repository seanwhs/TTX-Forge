// Live App page: embeds the built reference application (website/public/app/) in a
// sandboxed frame with a sandbox-mode banner, Reset/Sandbox control, fullscreen
// toggle, and a View Source / Open Tutorial Step link.
import * as React from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/primitives";

const APP_URL = `${import.meta.env.BASE_URL}app/index.html`;

export default function AppEmbed() {
  const frameRef = React.useRef<HTMLIFrameElement>(null);
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [full, setFull] = React.useState(false);

  const reset = () => frameRef.current?.contentWindow?.postMessage({ type: "ttx-reset" }, "*");

  const toggleFullscreen = () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen();
    setFull((f) => !f);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-900">TTX Forge — live app</h1>
          <p className="mt-1 text-sm text-ink-soft">
            The complete reference application, embedded from <code className="rounded bg-slate-100 px-1">public/app/</code>. Builder, Runner,
            Findings, and Metrics — everything runs client-side.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={reset} title="Clears the frame's localStorage and reloads the pristine sample">
            ↺ Reset / Sandbox State
          </Button>
          <Button variant="outline" onClick={toggleFullscreen}>
            ⛶ {full ? "Exit fullscreen" : "Fullscreen"}
          </Button>
          <Link
            to="/tutorials"
            className="inline-flex h-10 items-center rounded-xl border border-brand-500 px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
          >
            ⟨/⟩ View Source / Open Tutorial Step
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-flame-500/50 bg-flame-50 px-4 py-2 text-sm text-flame-600" role="status">
        <strong>Running in client-side sandbox mode</strong> — state persists in your browser's localStorage only; nothing is sent to any
        server. For the full-stack server setup, see <code>app/README.md</code> in the repository.
      </div>

      <div ref={wrapperRef} className="relative overflow-hidden rounded-2xl border border-slate-300 bg-white">
        {!loaded && !failed && (
          <div className="absolute inset-0 grid place-items-center text-sm text-ink-soft">loading the app bundle…</div>
        )}
        {failed && (
          <div className="grid min-h-[420px] place-items-center p-8 text-center">
            <div>
              <p className="font-semibold text-ink">The embedded app could not load here.</p>
              <p className="mx-auto mt-2 max-w-prose text-sm text-ink-soft">
                This is the explicit offline fallback, not a spinner: the frame is blocked or the bundle is unreachable. Run it
                locally instead — <code>cd app &amp;&amp; npm ci &amp;&amp; npm run dev</code> — or read the Runner walkthrough in{" "}
                <Link to="/tutorials" className="text-brand-600 underline">Tutorial Part 4</Link>.
              </p>
              <Button className="mt-4" variant="outline" onClick={() => { setFailed(false); if (frameRef.current) frameRef.current.src = APP_URL; }}>
                Retry
              </Button>
            </div>
          </div>
        )}
        <iframe
          ref={frameRef}
          src={APP_URL}
          title="TTX Forge — live exercise console"
          className={full ? "h-[85vh] w-full" : "h-[720px] w-full"}
          sandbox="allow-scripts allow-same-origin allow-downloads allow-modals allow-forms"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      </div>
      <p className="text-xs text-ink-soft">
        Keyboard: the frame contents support full tab navigation; the Reset control above is the accessible equivalent of the
        in-app "Reset sandbox" button. Tutorial cross-walk: Builder = Part 3 · Runner = Part 4 · Metrics = Part 5 · Findings = Part 6.
      </p>
    </div>
  );
}
