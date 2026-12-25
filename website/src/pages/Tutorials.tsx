// Tutorials page: index + reader with syntax highlighting (marked + highlight.js).
import * as React from "react";
import { useTutorialIndex, fetchTutorialMarkdown } from "../lib/api";
import { marked } from "marked";
import hljs from "highlight.js/lib/common";
import "highlight.js/styles/github-dark.css";
import { Badge } from "../components/ui/primitives";

export default function Tutorials() {
  const index = useTutorialIndex();
  const [active, setActive] = React.useState<string | null>(null);
  const [markdown, setMarkdown] = React.useState("");
  const [error, setError] = React.useState("");
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    if (!active) return;
    let alive = true;
    setError("");
    fetchTutorialMarkdown(active)
      .then((md) => alive && setMarkdown(md))
      .catch((e) => alive && setError(String(e)));
    return () => { alive = false; };
  }, [active]);

  const rendered = React.useMemo(() => {
    if (!markdown) return "";
    const html = marked.parse(markdown, { async: false, gfm: true, breaks: false }) as string;
    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;
    wrapper.querySelectorAll("pre code").forEach((el) => {
      hljs.highlightElement(el as HTMLElement);
    });
    return wrapper.innerHTML;
  }, [markdown]);

  const filtered = (index?.parts ?? []).filter((p) => !query.trim() || p.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-brand-900">{index?.title ?? "Tutorial Series"}</h1>
        <p className="mt-1 max-w-prose text-sm text-ink-soft">{index?.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <aside className="space-y-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter parts…"
            aria-label="Filter tutorial parts"
            className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-brand-500 focus:outline-none"
          />
          {filtered.map((p) => (
            <button
              key={p.file}
              onClick={() => setActive(p.file)}
              className={
                active === p.file
                  ? "block w-full rounded-xl bg-brand-500 px-4 py-3 text-left text-sm font-semibold text-white"
                  : "block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-semibold text-ink hover:border-brand-400"
              }
            >
              <span className="block">{p.title}</span>
              <span className={active === p.file ? "text-xs text-white/80" : "text-xs text-ink-soft"}>{p.module}</span>
            </button>
          ))}
        </aside>

        <article className="prose-ttx max-w-none rounded-2xl border border-slate-200 bg-white p-6">
          {!active && (
            <>
              <h2>Pick a part to read</h2>
              <p>
                Every part follows the same rhythm — <strong>The Target → The Concept → The Implementation → The Verification</strong> — and ends
                with runnable checks. The series rebuilds <code>app/</code> exactly; the "View Source" links on the Live App page point here.
              </p>
              <p className="text-sm text-ink-soft">
                Source files: <code>website/public/content/tutorials/*.md</code> (this is the same set committed under <code>tutorials/</code> in the repository).
              </p>
            </>
          )}
          {active && error && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
              Could not load {active} ({error}). Offline? The repository's <code>tutorials/</code> folder carries the same files.
            </div>
          )}
          {active && !error && (
            <>
              <div className="mb-4 flex items-center gap-2">
                <Badge className="bg-brand-50 text-brand-700">{active}</Badge>
                <span className="text-xs text-ink-soft">
                  {markdown.length.toLocaleString()} chars · markdown with highlighted code
                </span>
              </div>
              <div dangerouslySetInnerHTML={{ __html: rendered }} />
            </>
          )}
        </article>
      </div>
    </div>
  );
}
