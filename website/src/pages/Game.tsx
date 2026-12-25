// Breach Grid — the 3D simulation game reinforcing core TTX concepts.
// Pings approach the city; click a node to deploy a defense. The HUD tracks
// containment latency and decision count — the same metrics the app logs.
import * as React from "react";
import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import HeroScene from "../game/HeroScene";
import { Button, Badge } from "../components/ui/primitives";

type NodeState = "open" | "observed" | "contained";
interface GridNode { id: number; x: number; z: number; state: NodeState }

const NEIGHBORS: Record<number, number[]> = {
  0: [1, 3], 1: [0, 2, 4], 2: [1, 5], 3: [0, 4, 6], 4: [1, 3, 5, 7], 5: [2, 4, 8], 6: [3, 7], 7: [4, 6, 8], 8: [5, 7],
};

function NodeMesh({ node, onPick }: { node: GridNode; onPick: (id: number) => void }) {
  const color = node.state === "contained" ? "#15857a" : node.state === "observed" ? "#ff862f" : "#31424c";
  return (
    <mesh position={[node.x, 0.5, node.z]} onClick={(e) => { e.stopPropagation(); onPick(node.id); }}>
      <boxGeometry args={[0.9, 1, 0.9]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={node.state === "open" ? 0 : 0.35} />
    </mesh>
  );
}

export default function Game() {
  const [nodes, setNodes] = React.useState<GridNode[]>(() =>
    Array.from({ length: 9 }, (_, i) => ({ id: i, x: (i % 3) * 1.6 - 1.6, z: Math.floor(i / 3) * 1.6 - 1.6, state: "open" as const })),
  );
  const [threat, setThreat] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  const [decisions, setDecisions] = React.useState(0);
  const [containedAt, setContainedAt] = React.useState<number | null>(null);
  const [startAt, setStartAt] = React.useState<number | null>(null);
  const [elapsed, setElapsed] = React.useState(0);

  React.useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setThreat((v) => v + 1);
      setElapsed((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [running]);

  React.useEffect(() => {
    if (threat >= 60 && running) setRunning(false); // the breach lands — dwell time is up
  }, [threat, running]);

  const pick = (id: number) => {
    if (!running) return;
    setDecisions((d) => d + 1);
    setNodes((ns) => {
      const target = ns[id];
      if (target.state === "open") {
        // Observation first: deploying containment from an observed node also hardens its neighbors.
        return ns.map((n) => (n.id === id ? { ...n, state: "observed" as const } : n));
      }
      if (target.state === "observed") {
        if (containedAt === null) setContainedAt(elapsed);
        return ns.map((n) =>
          n.id === id || NEIGHBORS[id].includes(n.id) ? { ...n, state: "contained" as const } : n,
        );
      }
      return ns;
    });
  };

  const reset = () => {
    setNodes(Array.from({ length: 9 }, (_, i) => ({ id: i, x: (i % 3) * 1.6 - 1.6, z: Math.floor(i / 3) * 1.6 - 1.6, state: "open" as const })));
    setThreat(0); setRunning(false); setDecisions(0); setContainedAt(null); setStartAt(null); setElapsed(0);
  };

  const containedCount = nodes.filter((n) => n.state === "contained").length;
  const done = containedCount === 9;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-900">Breach Grid — containment under pressure</h1>
          <p className="mt-1 max-w-prose text-sm text-ink-soft">
            Pings rise for 60 seconds; <strong>observe first, then contain</strong>. Containment hardens neighbors — but every click
            is a decision, and dwell time is what the score remembers. Exactly the trade-offs the field manual rehearses.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!running && !done && (
            <Button
              className="bg-flame-500 hover:bg-flame-600"
              onClick={() => { setRunning(true); if (startAt === null) setStartAt(Date.now()); }}
            >
              ▶ Start 60-second round
            </Button>
          )}
          <Button variant="outline" onClick={reset}>↺ Reset round</Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {[
          ["Dwell time", `${threat}s / 60s`],
          ["Decisions", String(decisions)],
          ["Contained", `${containedCount}/9 nodes`],
          ["Containment at", containedAt === null ? "—" : `${containedAt}s`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-3 text-center">
            <div className="font-display text-xl font-bold text-brand-700">{value}</div>
            <div className="text-xs text-ink-soft">{label}</div>
          </div>
        ))}
      </div>

      <div className="relative min-h-[420px] overflow-hidden rounded-2xl border border-slate-300 bg-brand-900">
        <Canvas camera={{ position: [5.5, 4.5, 6.5], fov: 42 }}>
          <Suspense fallback={null}>
            <HeroScene />
            {nodes.map((n) => (
              <NodeMesh key={n.id} node={n} onPick={pick} />
            ))}
          </Suspense>
        </Canvas>
        <div className="absolute left-4 top-4 rounded-lg bg-black/40 px-3 py-1.5 text-xs text-white/85">
          Click a node: first click observes, second click contains (+ neighbors)
        </div>
        {done && (
          <div className="absolute inset-0 grid place-items-center bg-black/50">
            <div className="rounded-2xl bg-white p-6 text-center">
              <Badge className="bg-teal-500/10 text-teal-600">Grid contained</Badge>
              <p className="font-display mt-2 text-2xl font-bold text-brand-700">
                {containedAt}s to full containment · {decisions} decisions
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">
                In the console this is what "time to containment decision" measures. Log the same round in the{" "}
                <a className="text-brand-600 underline" href="../app/index.html">Live App</a> and compare the trend.
              </p>
            </div>
          </div>
        )}
        {!running && !done && startAt !== null && threat >= 60 && (
          <div className="absolute inset-0 grid place-items-center bg-black/60">
            <div className="rounded-2xl bg-white p-6 text-center">
              <Badge className="bg-red-500/10 text-red-600">Dwell time expired</Badge>
              <p className="mt-2 text-sm text-ink-soft">{containedCount}/9 nodes contained in {decisions} decisions — reduce time-to-first-action next round.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
