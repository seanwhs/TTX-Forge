// Home: hero with 3D teaser, ecosystem map, track cards, and progress snapshot.
import { Link } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import { Suspense, lazy } from "react";
import { Card, CardContent, CardHeader, CardTitle, Badge } from "../components/ui/primitives";
import { loadProgress } from "../lib/progress";

// Lazy-load the 3D scene so the hero paints instantly on slow connections.
const HeroScene = lazy(() => import("../game/HeroScene"));

const TRACKS = [
  { to: "/books", title: "Field Manual & Workbook", desc: "Read the complete book and companion workbook online — search, rigor toggles, and the full figures set.", tag: "books" },
  { to: "/tutorials", title: "Tutorial Series", desc: "Nine parts rebuilding the reference app: Target → Concept → Implementation → Verification.", tag: "tutorials" },
  { to: "/training", title: "Training Kit", desc: "Download the slide deck, trainer guide, and student guide — or read the student guide in the browser.", tag: "training" },
  { to: "/app", title: "Live App", desc: "The TTX Forge console embedded in this portal: builder, runner, findings, metrics — 100% client-side.", tag: "app" },
  { to: "/game", title: "3D Simulation Game", desc: "Breach Grid: rehearse containment decisions under a rising ping pressure — ties score to decision friction.", tag: "game" },
  { to: "/library", title: "Content Library", desc: "Upload your own books, docs, comics, videos, and stories — persisted in IndexedDB with manifest export.", tag: "library" },
];

export default function Home() {
  const p = loadProgress();
  return (
    <div className="space-y-10">
      <section className="grid items-stretch gap-6 lg:grid-cols-2">
        <div className="flex flex-col justify-center rounded-3xl border border-slate-200 bg-white p-8">
          <Badge className="w-fit bg-flame-50 text-flame-600">Draft Edition · FOSS · GitHub Pages ready</Badge>
          <h1 className="font-display mt-4 text-4xl font-extrabold leading-tight text-brand-900 sm:text-5xl">
            Run tabletops that <span className="text-brand-500">change behavior</span> — not checklists.
          </h1>
          <p className="mt-4 max-w-prose text-ink-soft">
            TTX Forge Academy is a complete, open curriculum for designing, facilitating, and evaluating cybersecurity
            tabletop exercises: a field manual, a companion workbook, a multi-part tutorial series, a training kit,
            a reference application, and this portal — all built from the same single content source.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/books"
              className="inline-flex h-10 items-center rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600"
            >
              Read the field manual
            </Link>
            <Link
              to="/app"
              className="inline-flex h-10 items-center rounded-xl bg-flame-500 px-4 text-sm font-semibold text-white hover:bg-flame-600"
            >
              Open the live app
            </Link>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-brand-50 p-3">
              <dt className="text-xs text-ink-soft">Pages read</dt>
              <dd className="font-display text-xl font-bold text-brand-700">{p.visited ? Object.keys(p.visited).length : 0}</dd>
            </div>
            <div className="rounded-xl bg-teal-500/10 p-3">
              <dt className="text-xs text-ink-soft">Labs done</dt>
              <dd className="font-display text-xl font-bold text-teal-600">{p.labsCompleted.length}</dd>
            </div>
            <div className="rounded-xl bg-flame-50 p-3">
              <dt className="text-xs text-ink-soft">Self-checks</dt>
              <dd className="font-display text-xl font-bold text-flame-600">{Object.keys(p.selfChecks).length}/8</dd>
            </div>
          </dl>
        </div>
        <div className="min-h-[320px] overflow-hidden rounded-3xl border border-slate-200 bg-brand-900">
          <Suspense fallback={<div className="grid h-full place-items-center text-sm text-white/70">loading 3D scene…</div>}>
            <Canvas camera={{ position: [4.2, 3.4, 5.2], fov: 45 }}>
              <HeroScene />
            </Canvas>
          </Suspense>
          <div className="absolute bottom-4 left-4 rounded-lg bg-black/40 px-3 py-1.5 text-xs text-white/80">
            Breach Grid — try the <Link to="/game" className="underline">full simulation</Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl font-bold text-brand-900">The ecosystem</h2>
        <p className="mt-1 max-w-prose text-sm text-ink-soft">
          Everything below is generated from one repository and ships as a single FOSS bundle — push it to GitHub and enable Pages.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TRACKS.map((t) => (
            <Card key={t.to} className="transition-shadow hover:shadow-md">
              <CardHeader>
                <Badge className="w-fit bg-brand-50 text-brand-700">{t.tag}</Badge>
                <CardTitle className="mt-2">
                  <Link to={t.to} className="hover:underline">{t.title}</Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-ink-soft">{t.desc}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-2xl font-bold text-brand-900">The operating model, in one line</h2>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold">
          {["Risk", "Decision", "Observation", "Finding", "Validation"].map((s, i) => (
            <span key={s} className="flex items-center gap-2">
              <span className={i % 2 === 0 ? "rounded-lg bg-brand-500 px-3 py-1.5 text-white" : "rounded-lg bg-flame-500 px-3 py-1.5 text-white"}>{s}</span>
              {i < 4 && <span aria-hidden className="text-ink-soft">→</span>}
            </span>
          ))}
        </div>
        <p className="mt-3 max-w-prose text-sm text-ink-soft">
          Every artifact in this ecosystem — chapter, lab, slide, app screen, game mechanic — exists to strengthen one of those five links.
        </p>
      </section>
    </div>
  );
}
