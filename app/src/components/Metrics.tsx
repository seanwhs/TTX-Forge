// TTX Forge — Metrics dashboard: the five program metrics (field manual Table 7.3)
// rendered as a sponsor view: current, prior, target, interpretation, next validation.
import type { AppState } from "../types";
import { sponsorView, timeToContainment, timeToEscalation, timeToFirstAction } from "../lib/metrics";

interface Props {
  state: AppState;
  onExportCsv: () => void;
  onExportJson: () => void;
}

export default function Metrics({ state, onExportCsv, onExportJson }: Props) {
  const rows = sponsorView(state);
  const cards = [timeToFirstAction(state.session.events), timeToEscalation(state.session.events), timeToContainment(state.session.events)];

  return (
    <div>
      <div className="card">
        <h2>Program metrics — direction over single numbers</h2>
        {state.session.events.length === 0 && (
          <p className="empty">No session data yet — run the exercise in the Runner tab, then come back. Metrics are computed from logged timestamps, not recollection.</p>
        )}
        <div className="metric-grid">
          {cards.map((m) => (
            <div key={m.label} className="metric-card" data-testid={`metric-${m.label}`}>
              <div className="value">{m.minutes === null ? "—" : `${m.minutes}m`}</div>
              <div className="label">{m.label}</div>
              {m.trigger && <div className="mono">trigger {m.trigger}</div>}
            </div>
          ))}
        </div>
        <h3>Sponsor view</h3>
        <div style={{ overflowX: "auto" }}>
          <table className="data" data-testid="sponsor-view">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Current</th>
                <th>Prior</th>
                <th>Target</th>
                <th>Interpretation</th>
                <th>Next validation</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.metric}>
                  <td>{r.metric}</td>
                  <td>{r.current}</td>
                  <td>{r.prior}</td>
                  <td>{r.target}</td>
                  <td>{r.interpretation}</td>
                  <td>{r.nextValidation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="row-actions">
          <button className="primary" onClick={onExportCsv} data-testid="export-csv">Export session CSV</button>
          <button onClick={onExportJson}>Export session JSON</button>
          <span className="empty">the CSV inject IDs are the same ones your AAR and next quarter's validation injects will cite</span>
        </div>
      </div>
    </div>
  );
}
