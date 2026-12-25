// Books page: online readers for the field manual, workbook, and student guide.
// Search across blocks, rigor-mode filtering, chapter navigation, and PDF download.
import * as React from "react";
import { Link } from "react-router-dom";
import { useBookDoc, type BookDoc, type Chapter } from "../lib/api";
import { BlockList, blockVisible, type RigorMode } from "../components/BlockRenderer";
import { InlineText } from "../components/InlineText";
import { Card, CardContent, CardHeader, CardTitle, Badge } from "../components/ui/primitives";
import { ToggleGroup } from "../components/ToggleGroup";

const DOCS = [
  { id: "main-book", label: "Field Manual", pdf: "downloads/main-book.pdf" },
  { id: "companion-workbook", label: "Companion Workbook", pdf: "downloads/companion-workbook.pdf" },
  { id: "student-guide", label: "Student Guide", pdf: "downloads/student-guide.pdf" },
];

function searchDoc(doc: BookDoc, q: string): Array<{ chapter: string; snippet: string }> {
  if (!q.trim()) return [];
  const needle = q.toLowerCase();
  const hits: Array<{ chapter: string; snippet: string }> = [];
  const scan = (text: string | undefined, chapter: string) => {
    if (text && text.toLowerCase().includes(needle)) {
      const at = text.toLowerCase().indexOf(needle);
      hits.push({ chapter, snippet: "…" + text.slice(Math.max(0, at - 60), at + 100) + "…" });
    }
  };
  for (const ch of doc.chapters) {
    for (const b of ch.blocks) {
      scan(b.text, ch.title);
      scan(b.title, ch.title);
      scan(b.caption, ch.title);
      for (const p of b.paras ?? []) scan(p, ch.title);
      for (const it of b.items ?? []) scan(it, ch.title);
      for (const r of b.rows ?? []) for (const c of r) scan(c, ch.title);
      scan(b.setup, ch.title);
      scan(b.task, ch.title);
      scan(b.selfcheck, ch.title);
      scan(b.answer, ch.title);
      if (hits.length >= 12) return hits;
    }
  }
  return hits;
}

function Reader({ doc }: { doc: BookDoc }) {
  const [mode, setMode] = React.useState<RigorMode>("applied");
  const [query, setQuery] = React.useState("");
  const [openChapter, setOpenChapter] = React.useState(0);
  const hits = React.useMemo(() => searchDoc(doc, query), [doc, query]);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-display text-2xl font-bold text-brand-700">{doc.title}</h2>
        <p className="mt-1 text-sm text-ink-soft">{doc.subtitle}</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <a
            href={`${import.meta.env.BASE_URL}downloads/${doc.id === "student-guide" ? "student-guide" : doc.id}.pdf`}
            className="inline-flex h-9 items-center rounded-xl border border-brand-500 px-4 text-sm font-semibold text-brand-600 hover:bg-brand-50"
            download
          >
            ⬇ Download PDF
          </a>
          <Badge className="bg-flame-50 text-flame-600">Draft Edition</Badge>
          <Badge className="bg-brand-50 text-brand-700">{doc.chapters.length} sections · full text</Badge>
        </div>
        {doc.abstract && (
          <details className="mt-3 rounded-xl bg-paper p-3">
            <summary className="cursor-pointer font-semibold text-brand-700">Abstract</summary>
            <div className="prose-ttx mt-2 max-w-none text-sm">
              {doc.abstract.map((p, i) => (
                <p key={i}><InlineText text={p} /></p>
              ))}
            </div>
          </details>
        )}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="text-sm">
            <span className="mb-1 block font-semibold text-ink-soft">Search the full text</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. two-minute rule, named owner, red herring…"
              className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm focus:border-brand-500 focus:outline-none"
            />
          </label>
          <ToggleGroup<RigorMode>
            value={mode}
            onChange={setMode}
            options={[
              { value: "applied", label: "Applied" },
              { value: "analytical", label: "Analytical" },
              { value: "deepdive", label: "Deep-Dive" },
            ]}
          />
        </div>
        <p className="mt-2 text-xs text-ink-soft">
          Rigor modes filter at render — one source, three depths: Applied shows the narrative and key concepts; Analytical adds
          tables and callouts; Deep-Dive adds every Pitfall Lab.
        </p>
        {hits.length > 0 && (
          <div className="mt-3 rounded-xl border border-brand-100 bg-brand-50/50 p-3 text-sm">
            <div className="font-semibold text-brand-700">{hits.length} match{hits.length === 1 ? "" : "es"}</div>
            <ul className="mt-1 space-y-1">
              {hits.map((h, i) => (
                <li key={i}>
                  <span className="font-semibold">{h.chapter}</span>
                  <span className="text-ink-soft"> — {h.snippet}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {doc.chapters.map((c, i) => (
          <button
            key={i}
            onClick={() => setOpenChapter(i)}
            className={
              openChapter === i
                ? "rounded-xl bg-brand-500 px-3 py-2 text-xs font-bold text-white"
                : "rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-ink-soft hover:border-brand-400"
            }
          >
            {c.title.replace(/^(Chapter \d+ — |Module \d+ — |\d+\. )/, (m) => m)}
          </button>
        ))}
      </div>

      <ChapterView chapter={doc.chapters[openChapter]} mode={mode} />
    </div>
  );
}

function ChapterView({ chapter, mode }: { chapter: Chapter; mode: RigorMode }) {
  const visible = chapter.blocks.filter((b) => blockVisible(b, mode)).length;
  return (
    <article className="prose-ttx max-w-none rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="font-display text-2xl font-bold text-brand-700">{chapter.title}</h2>
      <BlockList blocks={chapter.blocks} mode={mode} />
      <p className="mt-8 text-xs italic text-ink-soft">
        {visible} blocks shown in {mode} mode · switch modes or chapters above · header carries the Draft Edition marker throughout.
      </p>
    </article>
  );
}

export default function Books() {
  const [active, setActive] = React.useState(DOCS[0].id);
  const doc = useBookDoc(active);
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-brand-900">Books & guides, readable online</h1>
      <div className="flex flex-wrap gap-2">
        {DOCS.map((d) => (
          <button
            key={d.id}
            onClick={() => setActive(d.id)}
            className={
              active === d.id
                ? "rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white"
                : "rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-ink-soft hover:border-brand-400"
            }
          >
            {d.label}
          </button>
        ))}
        <Link
          to="/worksheets"
          className="rounded-xl border border-teal-500 px-4 py-2 text-sm font-semibold text-teal-600 hover:bg-teal-500/5"
        >
          Print worksheets →
        </Link>
      </div>
      {doc ? (
        <Reader doc={doc} />
      ) : (
        <Card>
          <CardHeader><CardTitle>Loading content…</CardTitle></CardHeader>
          <CardContent className="text-sm text-ink-soft">
            If this never loads (offline or blocked CDN), the PDF downloads above contain the same complete text — the portal
            degrades to downloads rather than spinning forever.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
