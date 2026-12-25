// TTX Forge — Exercise Runner: the facilitator console. Delivers injects in MSEL order,
// runs the session clock, logs observed responses with timestamps into the variance
// columns, captures the hot-wash, and offers rehearsal-mode pauses.
import { useEffect, useRef, useState } from "react";
import type { AppState, Inject, SessionEvent } from "../types";
import { STORAGE_KEY_EXPORT } from "../lib/storage";

interface Props {
  state: AppState;
  setState: (updater: (s: AppState) => AppState) => void;
  updateInject: (id: string, patch: Partial<Inject>) => void;
}

function useElapsed(running: boolean): number {
  const [elapsed, setElapsed] = useState(0);
  const start = useRef<number>(0);
  useEffect(() => {
    if (!running) return;
    start.current = Date.now() - elapsed * 1000;
    const t = window.setInterval(() => setElapsed(Math.floor((Date.now() - start.current) / 1000)), 1000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  return elapsed;
}

function fmtClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function Runner({ state, setState, updateInject }: Props) {
  const { exercise, session } = state;
  const [running, setRunning] = useState(false);
  const elapsed = useElapsed(running);
  const [openObs, setOpenObs] = useState<string | null>(null);
  const [obsText, setObsText] = useState("");
  const [variance, setVariance] = useState("");
  const [significance, setSignificance] = useState<"none" | "finding" | "artifact">("finding");
  const [hotWash, setHotWash] = useState(session.hotWash);

  const addEvent = (kind: SessionEvent["kind"], text: string, injectId?: string) => {
    setState((s) => ({
      ...s,
      session: { ...s.session, events: [...s.session.events, { at: new Date().toISOString(), kind, text, injectId }] },
    }));
  };

  const startSession = () => {
    setState((s) => ({ ...s, session: { startedAt: new Date().toISOString(), events: [], hotWash: "" } }));
    setRunning(true);
  };

  const deliver = (inj: Inject) => {
    const at = new Date().toISOString();
    updateInject(inj.id, { status: "delivered", deliveredAt: at });
    addEvent("deliver", `Inject delivered via ${inj.channel}`, inj.id);
    setOpenObs(inj.id);
  };

  const logObserved = (inj: Inject) => {
    if (!obsText.trim()) return;
    updateInject(inj.id, {
      observed: [
        ...inj.observed,
        { at: new Date().toISOString(), response: obsText.trim(), variance, significance },
      ],
    });
    addEvent("decision", obsText.trim(), inj.id);
    setObsText("");
    setVariance("");
    setSignificance("finding");
    setOpenObs(null);
  };

  const saveHotWash = () => {
    setState((s) => ({ ...s, session: { ...s.session, hotWash } }));
  };

  const nextPending = exercise.injects.find((i) => i.status === "pending");
  const delivered = exercise.injects.filter((i) => i.status === "delivered");

  return (
    <div>
      <div className="card">
        <h2>{exercise.title}</h2>
        <p style={{ fontSize: 13, whiteSpace: "pre-wrap" }}>{exercise.scenario}</p>
        <div className="row-actions">
          {!session.startedAt && (
            <button className="primary" onClick={startSession} data-testid="start-session">
              Start session clock
            </button>
          )}
          <button onClick={() => setRunning((r) => !r)}>{running ? "PAUSE (rehearsal)" : "RESUME"}</button>
          <span className="mono" data-testid="clock">
            session clock: {session.startedAt ? fmtClock(elapsed) : "--:--"} (two-minute rule: hold silences up to 02:00 before nudging)
          </span>
        </div>
        <p className="mono">Events logged: {session.events.length} · Ground rule: “I don’t know” is acceptable — and becomes a finding.</p>
      </div>

      <div className="card">
        <h2>MSEL timeline</h2>
        {exercise.injects.map((inj) => (
          <div key={inj.id} className={`inject-row ${inj.status}`} data-testid={`runner-${inj.id}`}>
            <div className="meta">
              <strong className="mono">{inj.id}</strong>
              <span className="mono">{inj.timeRel}</span>
              <span className="chip">{inj.channel}</span>
              {inj.isRedHerring && <span className="chip orange">red herring</span>}
              <span className={`chip ${inj.status === "delivered" ? "" : "orange"}`}>{inj.status}</span>
            </div>
            <p style={{ fontSize: 13, whiteSpace: "pre-wrap" }}>{inj.content}</p>
            <p style={{ fontSize: 12, color: "var(--ink-soft)" }}>
              <strong>Expected:</strong> {inj.expectedResponse.decision} · <strong>Owner:</strong> {inj.expectedResponse.owner} ·{" "}
              <strong>Observable:</strong> {inj.expectedResponse.observable}
            </p>
            {inj.status === "pending" && (
              <div className="row-actions">
                <button className="primary" onClick={() => deliver(inj)} data-testid={`deliver-${inj.id}`}>
                  Deliver {inj.id}
                </button>
                {inj.id === nextPending?.id && <span className="empty">next up</span>}
              </div>
            )}
            {inj.status === "delivered" && (
              <>
                {inj.observed.map((o, idx) => (
                  <div key={idx} className="obs-entry">
                    <span className="mono">{new Date(o.at).toLocaleTimeString()}</span> — {o.response}
                    {o.variance && <> · <strong>variance:</strong> {o.variance}</>}
                    · <span className="chip">{o.significance}</span>
                  </div>
                ))}
                {openObs === inj.id ? (
                  <div className="obs-entry">
                    <label htmlFor={`${inj.id}-obs-response`}>Observed response</label>
                    <textarea id={`${inj.id}-obs-response`} value={obsText} onChange={(e) => setObsText(e.target.value)} />
                    <label htmlFor={`${inj.id}-obs-variance`}>Variance vs expected (what + significance)</label>
                    <input id={`${inj.id}-obs-variance`} value={variance} onChange={(e) => setVariance(e.target.value)} />
                    <label htmlFor={`${inj.id}-obs-sig`}>Significance</label>
                    <select id={`${inj.id}-obs-sig`} value={significance} onChange={(e) => setSignificance(e.target.value as typeof significance)}>
                      <option value="none">none — a better path than expected</option>
                      <option value="finding">finding — a real gap surfaced</option>
                      <option value="artifact">artifact — the inject confused the room</option>
                    </select>
                    <div className="row-actions">
                      <button className="primary" onClick={() => logObserved(inj)}>Log response</button>
                      <button onClick={() => setOpenObs(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="row-actions">
                    <button onClick={() => setOpenObs(inj.id)}>+ Log observed response</button>
                    <button
                      onClick={() =>
                        setState((s) => ({
                          ...s,
                          session: { ...s.session, events: [...s.session.events, { at: new Date().toISOString(), kind: "note", text: "PAUSE logged", injectId: inj.id }] },
                        }))
                      }
                    >
                      PAUSE here
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
        <p className="empty">{delivered.length}/{exercise.injects.length} injects delivered. Deliver the next inject when the room has decided — not when the clock says so.</p>
      </div>

      <div className="card">
        <h2>Hot-wash (stage 1 of the AAR)</h2>
        <p className="empty">Raw impressions only — no findings yet. What felt hardest? What surprised? What would you do differently tonight?</p>
        <textarea rows={5} value={hotWash} onChange={(e) => setHotWash(e.target.value)} />
        <div className="row-actions">
          <button className="primary" onClick={saveHotWash}>Save hot-wash</button>
          <span className="empty">storage key: {STORAGE_KEY_EXPORT} · export from Metrics for the formal AAR</span>
        </div>
      </div>
    </div>
  );
}
