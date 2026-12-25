// TTX Forge — Exercise Builder: edit exercise metadata, objectives, RoE, and injects.
// Every inject editor exposes the three-line expected response and the five-dimension
// Decision-Friction Scorecard, so the builder enforces the book's design discipline.
import { useState } from "react";
import type { AppState, Inject } from "../types";
import { SCORECARD_DIMENSIONS, scorecardAdvice, totalScore } from "../lib/scorecard";

interface Props {
  state: AppState;
  setState: (updater: (s: AppState) => AppState) => void;
}

let injectCounter = 100;
function nextInjectId(state: AppState): string {
  injectCounter += 1;
  return `${state.exercise.id.split("-")[0].toUpperCase()}-INJ-${injectCounter}`;
}

export default function Builder({ state, setState }: Props) {
  const { exercise } = state;
  const [openId, setOpenId] = useState<string | null>(null);

  const patchExercise = (patch: Partial<AppState["exercise"]>) =>
    setState((s) => ({ ...s, exercise: { ...s.exercise, ...patch } }));

  const patchInject = (id: string, patch: Partial<Inject>) =>
    setState((s) => ({
      ...s,
      exercise: { ...s.exercise, injects: s.exercise.injects.map((i) => (i.id === id ? { ...i, ...patch } : i)) },
    }));

  const addInject = () => {
    const blank: Inject = {
      id: nextInjectId(state),
      timeRel: "T+0:00",
      channel: "verbal",
      content: "",
      technique: "",
      expectedResponse: { decision: "", owner: "", observable: "" },
      scorecard: { ambiguity: 1, ownership: 1, evidence: 1, consequence: 1, crossFunctional: 1 },
      notes: { why: "", wrongPath: "", nudge: "", holdPushPivot: "", optional: "Optional" },
      isRedHerring: false,
      status: "pending",
      observed: [],
    };
    setState((s) => ({ ...s, exercise: { ...s.exercise, injects: [...s.exercise.injects, blank] } }));
    setOpenId(blank.id);
  };

  return (
    <div>
      <div className="card">
        <h2>Exercise</h2>
        <div className="grid2">
          <div>
            <label htmlFor="ex-title">Title</label>
            <input id="ex-title" value={exercise.title} onChange={(e) => patchExercise({ title: e.target.value })} />
          </div>
          <div>
            <label htmlFor="ex-level">Maturity level</label>
            <select id="ex-level" value={exercise.level} onChange={(e) => patchExercise({ level: e.target.value as AppState["exercise"]["level"] })}>
              {["L1", "L2", "L3", "L4"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>
        <h3>Design north star (the sponsor's genuine uncertainty)</h3>
        <textarea value={exercise.sponsorNorthStar} onChange={(e) => patchExercise({ sponsorNorthStar: e.target.value })} />
        <h3>Objectives (one per line)</h3>
        <textarea value={exercise.objectives.join("\n")} onChange={(e) => patchExercise({ objectives: e.target.value.split("\n") })} />
        <h3>Rules of Engagement (one clause per line)</h3>
        <textarea value={exercise.roe.join("\n")} onChange={(e) => patchExercise({ roe: e.target.value.split("\n") })} />
        <h3>Scenario narrative</h3>
        <textarea rows={5} value={exercise.scenario} onChange={(e) => patchExercise({ scenario: e.target.value })} />
      </div>

      <div className="card">
        <h2>MSEL injects ({exercise.injects.length})</h2>
        <p className="empty">Each inject carries the eleven MSEL columns: pacing, content, expected response (decision / owner / observable), scorecard, and facilitator notes.</p>
        {exercise.injects.map((inj) => {
          const open = openId === inj.id;
          return (
            <div key={inj.id} className="inject-row" data-testid={`inject-${inj.id}`}>
              <div className="meta">
                <strong className="mono">{inj.id}</strong>
                <span className="mono">{inj.timeRel}</span>
                <span className="chip">{inj.channel}</span>
                {inj.isRedHerring && <span className="chip orange">red herring</span>}
                {inj.technique && <span className="chip">{inj.technique}</span>}
                <span className="chip">friction {totalScore(inj.scorecard)}/15</span>
                <button style={{ marginLeft: "auto" }} onClick={() => setOpenId(open ? null : inj.id)}>
                  {open ? "Close" : "Edit"}
                </button>
                <button
                  className="warn"
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      exercise: { ...s.exercise, injects: s.exercise.injects.filter((i) => i.id !== inj.id) },
                    }))
                  }
                >
                  Remove
                </button>
              </div>
              {open ? (
                <>
                  <div className="grid3">
                    <div>
                      <label htmlFor={`${inj.id}-time`}>Relative time</label>
                      <input id={`${inj.id}-time`} value={inj.timeRel} onChange={(e) => patchInject(inj.id, { timeRel: e.target.value })} />
                    </div>
                    <div>
                      <label htmlFor={`${inj.id}-channel`}>Delivery channel</label>
                      <input id={`${inj.id}-channel`} value={inj.channel} onChange={(e) => patchInject(inj.id, { channel: e.target.value })} />
                    </div>
                    <div>
                      <label htmlFor={`${inj.id}-tech`}>ATT&CK technique</label>
                      <input id={`${inj.id}-tech`} value={inj.technique} onChange={(e) => patchInject(inj.id, { technique: e.target.value })} />
                    </div>
                  </div>
                  <label htmlFor={`${inj.id}-content`}>Inject content (what the room sees)</label>
                  <textarea id={`${inj.id}-content`} value={inj.content} onChange={(e) => patchInject(inj.id, { content: e.target.value })} />
                  <h3>Expected response — the three lines</h3>
                  <div className="grid3">
                    <div>
                      <label htmlFor={`${inj.id}-dec`}>Decision</label>
                      <textarea id={`${inj.id}-dec`} value={inj.expectedResponse.decision} onChange={(e) => patchInject(inj.id, { expectedResponse: { ...inj.expectedResponse, decision: e.target.value } })} />
                    </div>
                    <div>
                      <label htmlFor={`${inj.id}-own`}>Owner</label>
                      <textarea id={`${inj.id}-own`} value={inj.expectedResponse.owner} onChange={(e) => patchInject(inj.id, { expectedResponse: { ...inj.expectedResponse, owner: e.target.value } })} />
                    </div>
                    <div>
                      <label htmlFor={`${inj.id}-obs`}>Observable behavior</label>
                      <textarea id={`${inj.id}-obs`} value={inj.expectedResponse.observable} onChange={(e) => patchInject(inj.id, { expectedResponse: { ...inj.expectedResponse, observable: e.target.value } })} />
                    </div>
                  </div>
                  <h3>Decision-Friction Scorecard (0-3 per dimension)</h3>
                  <div className="grid3">
                    {SCORECARD_DIMENSIONS.map((d) => (
                      <div key={d.key}>
                        <label htmlFor={`${inj.id}-${d.key}`}>{d.label} — {d.low} → {d.high}</label>
                        <select
                          id={`${inj.id}-${d.key}`}
                          value={inj.scorecard[d.key]}
                          onChange={(e) => patchInject(inj.id, { scorecard: { ...inj.scorecard, [d.key]: Number(e.target.value) } })}
                        >
                          {[0, 1, 2, 3].map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                  {scorecardAdvice(inj).map((tip, idx) => (
                    <p key={idx} style={{ color: "var(--danger)", fontSize: 13 }}>⚠ {tip}</p>
                  ))}
                  <h3>Facilitator notes (private layer)</h3>
                  <div className="grid2">
                    <div>
                      <label htmlFor={`${inj.id}-why`}>Why this inject exists</label>
                      <textarea id={`${inj.id}-why`} value={inj.notes.why} onChange={(e) => patchInject(inj.id, { notes: { ...inj.notes, why: e.target.value } })} />
                    </div>
                    <div>
                      <label htmlFor={`${inj.id}-wrong`}>Likely wrong path</label>
                      <textarea id={`${inj.id}-wrong`} value={inj.notes.wrongPath} onChange={(e) => patchInject(inj.id, { notes: { ...inj.notes, wrongPath: e.target.value } })} />
                    </div>
                    <div>
                      <label htmlFor={`${inj.id}-nudge`}>Nudge if stalled</label>
                      <textarea id={`${inj.id}-nudge`} value={inj.notes.nudge} onChange={(e) => patchInject(inj.id, { notes: { ...inj.notes, nudge: e.target.value } })} />
                    </div>
                    <div>
                      <label htmlFor={`${inj.id}-hpp`}>Hold / push / pivot</label>
                      <textarea id={`${inj.id}-hpp`} value={inj.notes.holdPushPivot} onChange={(e) => patchInject(inj.id, { notes: { ...inj.notes, holdPushPivot: e.target.value } })} />
                    </div>
                  </div>
                  <label style={{ marginTop: 8 }}>
                    <input type="checkbox" checked={inj.isRedHerring} onChange={(e) => patchInject(inj.id, { isRedHerring: e.target.checked })} style={{ width: "auto" }} />{" "}
                    Red herring (prioritization test)
                  </label>
                </>
              ) : (
                <p style={{ fontSize: 13 }}>{inj.content || <span className="empty">No content yet</span>}</p>
              )}
            </div>
          );
        })}
        <button className="primary" onClick={addInject}>+ Add inject</button>
      </div>
    </div>
  );
}
