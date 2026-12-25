// TTX Forge — application shell: Builder | Runner | Findings | Metrics.
// State persists to localStorage on every change; the header offers export/import/reset.
import { useEffect, useState } from "react";
import type { AppState, Finding, Inject } from "./types";
import { exportState, freshState, importState, loadState, resetState, saveState } from "./lib/storage";
import { exportSessionCsv } from "./lib/metrics";
import Builder from "./components/Builder";
import Runner from "./components/Runner";
import Findings from "./components/Findings";
import Metrics from "./components/Metrics";

type Tab = "builder" | "runner" | "findings" | "metrics";

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [tab, setTab] = useState<Tab>("runner");

  useEffect(() => {
    saveState(state);
  }, [state]);

  const download = (name: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const updateInject = (id: string, patch: Partial<Inject>) => {
    setState((s) => ({
      ...s,
      exercise: {
        ...s.exercise,
        injects: s.exercise.injects.map((i) => (i.id === id ? { ...i, ...patch } : i)),
      },
    }));
  };

  const updateFinding = (id: string, patch: Partial<Finding>) => {
    setState((s) => ({
      ...s,
      findings: s.findings.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  };

  const addFinding = (f: Finding) => setState((s) => ({ ...s, findings: [...s.findings, f] }));

  const doReset = () => {
    if (!window.confirm("Reset the sandbox to the built-in Merlion Pay sample? Local edits will be lost.")) return;
    setState(resetState());
  };

  const onImport = async (file: File) => {
    try {
      const text = await file.text();
      setState(importState(text));
    } catch (err) {
      window.alert(`Import failed: ${err instanceof Error ? err.message : "unknown error"}`);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          TTX Forge
          <small>tabletop exercise console · client-side sandbox</small>
        </div>
        <nav className="tabs" aria-label="Sections">
          {(["runner", "builder", "findings", "metrics"] as Tab[]).map((t) => (
            <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
              {t === "runner" ? "Exercise Runner" : t === "builder" ? "Exercise Builder" : t === "findings" ? "Findings" : "Metrics"}
            </button>
          ))}
        </nav>
        <div className="row-actions">
          <button onClick={() => download("ttx-forge-state.json", exportState(state), "application/json")}>Export JSON</button>
          <label style={{ margin: 0 }}>
            <input
              type="file"
              accept="application/json"
              style={{ display: "none" }}
              onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])}
            />
            <span style={{ display: "inline-block", border: "1px solid var(--line)", borderRadius: 8, padding: "6px 14px", cursor: "pointer" }}>
              Import
            </span>
          </label>
          <button onClick={doReset}>Reset sandbox</button>
        </div>
      </header>

      <div className="banner" role="status">
        Running in client-side sandbox mode — everything persists in your browser (localStorage), nothing leaves this machine.
        The full-stack setup lives in the repository README.
      </div>

      {tab === "builder" && <Builder state={state} setState={setState} />}
      {tab === "runner" && <Runner state={state} setState={setState} updateInject={updateInject} />}
      {tab === "findings" && <Findings state={state} updateFinding={updateFinding} addFinding={addFinding} />}
      {tab === "metrics" && (
        <Metrics
          state={state}
          onExportCsv={() => download("ttx-forge-session.csv", exportSessionCsv(state), "text/csv")}
          onExportJson={() => download("ttx-forge-session.json", exportState(state), "application/json")}
        />
      )}

      <footer className="card" style={{ fontSize: 12, color: "var(--ink-soft)" }}>
        TTX Forge reference application — MIT licensed, part of the TTX Forge Academy ecosystem
        (book · workbook · tutorials · portal). Merlion Pay sample data is illustrative.
      </footer>
    </div>
  );
}

export { freshState };
