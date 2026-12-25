// Training page: downloads for every deliverable + student guide reading entry point.
import { Card, CardContent, CardHeader, CardTitle, Badge } from "../components/ui/primitives";
import { Link } from "react-router-dom";

const ITEMS = [
  { file: "slide-deck.pptx", label: "Slide Deck (PowerPoint)", desc: "52 widescreen slides covering all eight modules with diagrams, speaker notes, recap slides, and lab transition cues.", icon: "🎬" },
  { file: "slide-deck.pdf", label: "Slide Deck (PDF)", desc: "Print-ready export of the deck for handouts and offline delivery.", icon: "📄" },
  { file: "trainer-guide.pdf", label: "Trainer Guide", desc: "Run-of-show for the 2-day workshop and 6-week cohort, slide-by-slide cues, demo scripts, misconception and troubleshooting matrices, capstone rubric.", icon: "🧭" },
  { file: "student-guide.pdf", label: "Student Guide", desc: "Pre-class checklist, module summaries, lab quick-reference, self-checkpoints, glossary, and the 30/60/90-day plan.", icon: "🎒" },
  { file: "main-book.pdf", label: "Field Manual (PDF)", desc: "The complete book — eight chapters, five operating-model links, four-question framework, Pitfall Labs, appendices.", icon: "📘" },
  { file: "companion-workbook.pdf", label: "Companion Workbook (PDF)", desc: "Eight modules of labs, drill sets with full answer keys, checklists, debugging challenges, and the self-assessment rubric.", icon: "🛠" },
];

export default function Training() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-brand-900">Training kit downloads</h1>
        <p className="mt-1 max-w-prose text-sm text-ink-soft">
          Everything is FOSS: the deck is generated with open tooling from the same content source as the books.
          All case-study material is illustrative sample data; nothing here is legal or regulatory advice.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {ITEMS.map((it) => (
          <Card key={it.file}>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>{it.icon} {it.label}</CardTitle>
                <Badge className="bg-flame-50 text-flame-600">Draft</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-ink-soft">{it.desc}</p>
              <a
                href={`${import.meta.env.BASE_URL}downloads/${it.file}`}
                download
                className="mt-3 inline-flex h-9 items-center rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600"
              >
                ⬇ Download
              </a>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-teal-500">
        <CardHeader>
          <CardTitle>Prefer reading online?</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-ink-soft">
          The full text of the field manual, workbook, and student guide is readable in the{" "}
          <Link to="/books" className="font-semibold text-brand-600 underline">Books</Link> reader with search and rigor toggles — and the{" "}
          <Link to="/worksheets" className="font-semibold text-teal-600 underline">Worksheets</Link> page renders the print-styled templates.
        </CardContent>
      </Card>
    </div>
  );
}
