// Progress — local mastery tracker: visited routes, completed labs, self-check scores;
// export/import/reset, plus the JSON/CSV problem-bank export and print worksheet links.
import * as React from "react";
import { Link } from "react-router-dom";
import { Button, Card, CardContent, CardHeader, CardTitle } from "../components/ui/primitives";
import { ToggleGroup } from "../components/ToggleGroup";
import {
  exportProgress, importProgress, loadProgress, resetProgress, setSelfCheck, toggleLab, type ProgressState,
} from "../lib/progress";
import { fetchProblemBank } from "../lib/api";

const MODULES = ["M1 Failure modes", "M2 Scoping & maturity", "M3 RoE & roles", "M4 Scenario design", "M5 The MSEL", "M6 Facilitation", "M7 Findings & AAR", "M8 Program"];
const LABS = ["Lab 1.1 Diagnose", "Lab 2.1 Questionnaire", "Lab 3.1 RoE + charter", "Lab 4.1 Scenario", "Lab 5.1 MSEL + app", "Lab 6.1 Stall drill", "Lab 7.1 Session→AAR", "Lab 8.1 Two-quarter plan"];

function csvEscape(v: string) { return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }

export default function Progress() {
  const [p, setP] = React.useState<ProgressState>(() => loadProgress());
  const [msg, setMsg] = React.useState("");

  const exportCsv = async () => {
    const bank = await fetchProblemBank();
    const rows = [["module", "set", "n", "question"], ...bank.map((b) => [b.module, b.set, String(b.n), b.question])];
    const csv = rows.map((r) => r.map(csvEscape).join(",")).join("\n") + "\n";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "ttx-forge-problem-bank.csv";
    a.click();
    setMsg("Problem bank exported as CSV (drill questions with module and set columns).");
  };

  const doImport = async (file: File | undefined) => {
    if (!file) return;
    try { setP(importProgress(await file.text())); setMsg("Progress imported."); }
    catch (e) { setMsg(`Import failed: ${e instanceof Error ? e.message : "unknown"}`); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-900">Your mastery tracker</h1>
          <p className="mt-1 text-sm text-ink-soft">Stored in localStorage only — export it before switching machines.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(new Blob([exportProgress()], { type: "application/json" }));
            a.download = "ttx-forge-progress.json"; a.click();
          }}>⬇ Export progress</Button>
          <label className="inline-flex">
            <input type="file" accept="application/json" className="hidden" onChange={(e) => doImport(e.target.files?.[0])} />
            <span className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold">⬆ Import</span>
          </label>
          <Button variant="outline" onClick={exportCsv}>⬇ Problem bank CSV</Button>
          <Button variant="destructive" onClick={() => { resetProgress(); setP(loadProgress()); setMsg("Tracker reset."); }}>Reset tracker</Button>
        </div>
      </div>
      {msg && <p className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-700">{msg}</p>}

      <div className="grid gap-3 sm:grid-cols-4">
        {[["Routes visited", Object.keys(p.visited).length], ["Labs completed", `${p.labsCompleted.length}/8`], ["Self-checks scored", `${Object.keys(p.selfChecks).length}/8`], ["Last update", new Date(p.updatedAt).toLocaleString()]].map(([l, v]) => (
          <div key={l as string} className="rounded-xl border border-slate-200 bg-white p-3 text-center">
            <div className="font-display text-lg font-bold text-brand-700">{v}</div>
            <div className="text-xs text-ink-soft">{l}</div>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>Labs — mark what you have run</CardTitle></CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2">
          {LABS.map((lab) => (
            <label key={lab} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <input type="checkbox" checked={p.labsCompleted.includes(lab)} onChange={() => setP(toggleLab(lab))} className="h-4 w-4" />
              {lab}
            </label>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Self-checkpoints — score 1-4 per module (4 = could teach it)</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {MODULES.map((m) => (
            <div key={m} className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold">{m}</span>
              <ToggleGroup<string>
                label={m}
                value={String(p.selfChecks[m] ?? 0)}
                onChange={(v) => setP(setSelfCheck(m, Number(v)))}
                options={[1, 2, 3, 4].map((n) => ({ value: String(n), label: String(n), hint: `${n} of 4` }))}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-teal-500">
        <CardHeader><CardTitle>Keep going</CardTitle></CardHeader>
        <CardContent className="text-sm text-ink-soft">
          Print-styled templates live on the <Link className="font-semibold text-teal-600 underline" to="/worksheets">Worksheets</Link> page;
          the full lab instructions are in the <Link className="font-semibold text-brand-600 underline" to="/books">Companion Workbook</Link>.
        </CardContent>
      </Card>
    </div>
  );
}
