// Library — dynamic content uploader (books, docs, comics, videos, slides, guides,
// stories) persisted in IndexedDB, with JSON manifest export/import.
import * as React from "react";
import { Button, Card, CardContent, CardHeader, CardTitle, Select } from "../components/ui/primitives";
import { TYPE_OPTIONS, addItem, clearLibrary, exportManifest, importManifest, listItems, removeItem, type LibraryItem } from "../lib/library-db";

export default function Library() {
  const [items, setItems] = React.useState<LibraryItem[]>([]);
  const [type, setType] = React.useState<string>("book");
  const [notes, setNotes] = React.useState("");
  const [msg, setMsg] = React.useState("");
  const refresh = React.useCallback(() => { listItems().then(setItems).catch(() => setItems([])); }, []);
  React.useEffect(refresh, [refresh]);

  const upload = async (files: FileList | null) => {
    if (!files) return;
    for (const f of Array.from(files)) {
      await addItem({ name: f.name, type, mime: f.type || "application/octet-stream", size: f.size, notes: notes || undefined, data: f });
    }
    setNotes("");
    setMsg(`Added ${files.length} item(s) to the local library (IndexedDB).`);
    refresh();
  };

  const doExport = async (embed: boolean) => {
    const manifest = await exportManifest(embed);
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = embed ? "ttx-library-manifest-full.json" : "ttx-library-manifest.json";
    a.click();
    setMsg(embed ? "Manifest exported with embedded data (files ≤ 2 MB)." : "Metadata-only manifest exported.");
  };

  const doImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const res = await importManifest(await file.text());
      setMsg(`Imported ${res.added} item(s); ${res.skippedLarge} metadata-only entries were recorded without content.`);
      refresh();
    } catch (e) {
      setMsg(`Import failed: ${e instanceof Error ? e.message : "unknown error"}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-brand-900">Content library</h1>
        <p className="mt-1 max-w-prose text-sm text-ink-soft">
          Your own books, documents, comics, videos, slides, guides, and stories — persisted in this browser's IndexedDB.
          Export a JSON manifest to move the collection between machines; small files embed as data URLs.
        </p>
      </div>
      <Card>
        <CardHeader><CardTitle>Upload content</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <Select value={type} onChange={(e) => setType(e.target.value)} aria-label="Content type">
              {TYPE_OPTIONS.map((t) => <option key={t}>{t}</option>)}
            </Select>
            <input
              className="h-10 rounded-xl border border-slate-300 px-3 text-sm sm:col-span-2"
              placeholder="Notes (optional) — e.g. our IRP v3, incident comms templates"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
          <input
            type="file"
            multiple
            aria-label="Choose files"
            className="block w-full text-sm text-ink-soft file:mr-3 file:rounded-xl file:border-0 file:bg-brand-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
            onChange={(e) => upload(e.target.files)}
          />
          {msg && <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-700">{msg}</p>}
        </CardContent>
      </Card>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => doExport(true)}>⬇ Export manifest (embedded)</Button>
        <Button variant="outline" onClick={() => doExport(false)}>⬇ Export manifest (metadata only)</Button>
        <label className="inline-flex">
          <input type="file" accept="application/json" className="hidden" onChange={(e) => doImport(e.target.files?.[0])} />
          <span className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold">⬆ Import manifest</span>
        </label>
        <Button variant="destructive" onClick={async () => { if (confirm("Remove ALL library items from this browser?")) { await clearLibrary(); setMsg("Library cleared."); refresh(); } }}>
          Clear library
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <Card key={it.id}>
            <CardHeader>
              <CardTitle className="text-base">{it.name}</CardTitle>
              <div className="mt-1 flex flex-wrap gap-1">
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">{it.type}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-ink-soft">{(it.size / 1024).toFixed(0)} KB</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-ink-soft">{new Date(it.addedAt).toLocaleDateString()}</span>
              </div>
            </CardHeader>
            <CardContent className="text-xs text-ink-soft">
              {it.notes && <p className="mb-2">{it.notes}</p>}
              <button className="font-semibold text-red-600 hover:underline" onClick={async () => { await removeItem(it.id); refresh(); }}>Remove</button>
            </CardContent>
          </Card>
        ))}
        {items.length === 0 && <p className="text-sm italic text-ink-soft">The library is empty — upload something above. Nothing ever leaves this browser.</p>}
      </div>
    </div>
  );
}
