// TTX Forge — Findings tracker: the seven-element anatomy from the field manual
// (category, severity, observation with inject ID, impact, named owner, due date,
// validation method + ladder rung), plus closure and repeat tracking.
import { useState } from "react";
import { CATEGORY_FIX, type AppState, type Finding, type FindingCategory, type Severity } from "../types";

interface Props {
  state: AppState;
  updateFinding: (id: string, patch: Partial<Finding>) => void;
  addFinding: (f: Finding) => void;
}

const CATEGORIES: FindingCategory[] = ["Policy", "Execution", "Tooling", "Communication", "Governance"];
const SEVERITIES: Severity[] = ["High", "Medium", "Low"];

function nextId(state: AppState): string {
  const n = state.findings.length + 1;
  return `F-${String(n).padStart(2, "0")}`;
}

export default function Findings({ state, updateFinding, addFinding }: Props) {
  const { findings, exercise } = state;
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<Finding>(() => blankDraft(nextId(state), exercise.injects[0]?.id ?? ""));

  const blankDraft = (id: string, fromInject: string): Finding => ({
    id,
    title: "",
    category: "Governance",
    severity: "Medium",
    observation: "",
    impact: "",
    owner: "",
    dueDate: "",
    validation: "",
    validationRung: "micro-exercise",
    status: "open",
    fromInject,
    repeatOf: "",
  });

  return (
    <div>
      <div className="card">
        <h2>Findings ({findings.length}) — every field is load-bearing</h2>
        <p className="empty">
          A finding is not a recommendation: it names the gap in process terms, cites a timestamped observation, states impact, assigns a
          named individual owner, sets a due date, and defines a validation method that tests the fix — not its documentation.
        </p>
        {findings.map((f) => (
          <div key={f.id} className="inject-row" data-testid={`finding-${f.id}`}>
            <div className="meta">
              <strong className="mono">{f.id}</strong>
              <span className={`chip ${f.severity === "High" ? "red" : ""}`}>{f.severity}</span>
              <span className="chip">{f.category}</span>
              <span className="chip">{f.validationRung}</span>
              <span className={`chip ${f.status === "closed" ? "" : "orange"}`}>{f.status}</span>
              {f.fromInject && <span className="chip orange">from {f.fromInject}</span>}
              {f.repeatOf && <span className="chip red">repeat of {f.repeatOf}</span>}
            </div>
            <h3 style={{ margin: "4px 0" }}>{f.title}</h3>
            <p style={{ fontSize: 13 }}><strong>Observation:</strong> {f.observation}</p>
            <p style={{ fontSize: 13 }}><strong>Impact:</strong> {f.impact}</p>
            <p style={{ fontSize: 13 }}><strong>Owner:</strong> {f.owner || <span className="empty">unnamed — resistance to naming owners is itself a governance finding</span>}</p>
            <p style={{ fontSize: 13 }}><strong>Validation ({f.validationRung}):</strong> {f.validation}</p>
            <div className="grid3">
              <div>
                <label htmlFor={`${f.id}-owner`}>Named owner (a person, not a team)</label>
                <input id={`${f.id}-owner`} value={f.owner} onChange={(e) => updateFinding(f.id, { owner: e.target.value })} />
              </div>
              <div>
                <label htmlFor={`${f.id}-due`}>Due date</label>
                <input id={`${f.id}-due`} type="date" value={f.dueDate} onChange={(e) => updateFinding(f.id, { dueDate: e.target.value })} />
              </div>
              <div>
                <label htmlFor={`${f.id}-sev`}>Severity</label>
                <select id={`${f.id}-sev`} value={f.severity} onChange={(e) => updateFinding(f.id, { severity: e.target.value as Severity })}>
                  {SEVERITIES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <label htmlFor={`${f.id}-val`}>Validation method (test the remediation, not the document)</label>
            <textarea id={`${f.id}-val`} value={f.validation} onChange={(e) => updateFinding(f.id, { validation: e.target.value })} />
            <div className="row-actions">
              {f.status === "open" ? (
                <button className="primary" onClick={() => updateFinding(f.id, { status: "closed", closedAt: new Date().toISOString() })}>
                  Mark closed (validated)
                </button>
              ) : (
                <button onClick={() => updateFinding(f.id, { status: "open", closedAt: undefined })}>Reopen</button>
              )}
            </div>
          </div>
        ))}
        {!adding && (
          <button className="primary" onClick={() => setAdding(true)}>+ New finding</button>
        )}
        {adding && (
          <div className="inject-row">
            <div className="grid2">
              <div>
                <label htmlFor="nf-title">Title</label>
                <input id="nf-title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </div>
              <div>
                <label htmlFor="nf-owner">Named owner</label>
                <input id="nf-owner" value={draft.owner} onChange={(e) => setDraft({ ...draft, owner: e.target.value })} />
              </div>
              <div>
                <label htmlFor="nf-cat">Category — {CATEGORY_FIX[draft.category]}</label>
                <select id="nf-cat" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as FindingCategory })}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="nf-from">From inject</label>
                <select id="nf-from" value={draft.fromInject} onChange={(e) => setDraft({ ...draft, fromInject: e.target.value })}>
                  <option value="">(none)</option>
                  {exercise.injects.map((i) => <option key={i.id}>{i.id}</option>)}
                </select>
              </div>
            </div>
            <label htmlFor="nf-obs">Observation (timestamped, cites the inject ID)</label>
            <textarea id="nf-obs" value={draft.observation} onChange={(e) => setDraft({ ...draft, observation: e.target.value })} />
            <label htmlFor="nf-imp">Impact</label>
            <textarea id="nf-imp" value={draft.impact} onChange={(e) => setDraft({ ...draft, impact: e.target.value })} />
            <label htmlFor="nf-val">Validation method</label>
            <textarea id="nf-val" value={draft.validation} onChange={(e) => setDraft({ ...draft, validation: e.target.value })} />
            <div className="row-actions">
              <button
                className="primary"
                onClick={() => {
                  if (!draft.title.trim() || !draft.owner.trim()) {
                    window.alert("A finding needs at least a title and a named owner.");
                    return;
                  }
                  addFinding({ ...draft, id: nextId(state) });
                  setDraft(blankDraft(nextId({ ...state, findings: [...state.findings, draft] }), exercise.injects[0]?.id ?? ""));
                  setAdding(false);
                }}
              >
                Add finding
              </button>
              <button onClick={() => setAdding(false)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
