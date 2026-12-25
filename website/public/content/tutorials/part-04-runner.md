> **Status:** Completed — Part 4 of 8 | **Active:** The Exercise Runner (MSEL timeline, clock, variance log, hot-wash) | **Next:** Part 5 — Metrics and Exports (the five program metrics + sponsor view)

# Part 4 — The Exercise Runner: The Facilitator Console

> **The Target:** a Runner tab that delivers injects in MSEL order, runs the session clock, logs observed responses with timestamps into the variance columns, marks significance, captures the hot-wash, and PAUSEs for rehearsal — the console the trainer guide's demos drive.

## The Concept

The Runner's job is to **do the bookkeeping so the facilitator can watch the room**. Three design consequences:

1. **Delivery is explicit.** An inject is `pending` until the facilitator clicks Deliver; the click stamps `deliveredAt` and writes a `deliver` event. Metrics in Part 5 measure *decision latency relative to delivery*, so delivery events are the zero points.
2. **Logging is structured.** Every observed response records the response text, an optional variance note, and a significance of `none` (better path than expected) / `finding` (a real gap) / `artifact` (the inject confused the room) — the manual's three-part variance note, made into form fields.
3. **The clock is honest.** A session starts at 00:00 with "Start session clock"; PAUSE freezes it (rehearsal mode). The header reminds the facilitator of the two-minute rule — hold silences up to 02:00 before nudging.

## The Implementation

### A tiny session clock hook — `useElapsed` inside `Runner.tsx`

```tsx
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
```

Pausing stores the offset (`Date.now() - elapsed * 1000`), so RESUME continues rather than restarts — rehearsal mode can freeze time mid-stall without losing the session clock.

### Events and delivery

```tsx
const addEvent = (kind: SessionEvent["kind"], text: string, injectId?: string) => {
  setState((s) => ({
    ...s,
    session: { ...s.session, events: [...s.session.events, { at: new Date().toISOString(), kind, text, injectId }] },
  }));
};

const deliver = (inj: Inject) => {
  const at = new Date().toISOString();
  updateInject(inj.id, { status: "delivered", deliveredAt: at });
  addEvent("deliver", `Inject delivered via ${inj.channel}`, inj.id);
  setOpenObs(inj.id);
};
```

### Logging the observed response — the variance columns

```tsx
const logObserved = (inj: Inject) => {
  if (!obsText.trim()) return;
  updateInject(inj.id, {
    observed: [
      ...inj.observed,
      { at: new Date().toISOString(), response: obsText.trim(), variance, significance },
    ],
  });
  addEvent("decision", obsText.trim(), inj.id);
  setObsText(""); setVariance(""); setSignificance("finding");
  setOpenObs(null);
};
```

The form offers exactly the manual's three significances, worded so the default nudge is honest:

```tsx
<option value="none">none — a better path than expected</option>
<option value="finding">finding — a real gap surfaced</option>
<option value="artifact">artifact — the inject confused the room</option>
```

Delivered rows render their logged responses inline with timestamps, and a **PAUSE here** button writes a `pause` event against the inject — the timestamp the AAR will cite for a stall.

### Session shell and hot-wash

The card at the top shows title, scenario, and the controls; starting a session resets `session` to `{ startedAt: new Date().toISOString(), events: [], hotWash: "" }`. The hot-wash card is a plain textarea saved into `session.hotWash` — stage 1 of the AAR, raw impressions only, with the manual's four questions printed above it.

The full component is [`app/src/components/Runner.tsx`](../app/src/components/Runner.tsx); `App.tsx` (Part 2's persistence wired up) routes tabs and passes `updateInject` down.

## The Verification

Manual pass (the browser is the test bench here; the pure logic gets suites in Part 5):

```bash
npm run dev
```

1. **Start session clock** → clock runs; **PAUSE** → freezes; **RESUME** → continues from the same second.
2. **Deliver MP-INJ-01** → the row turns teal (`delivered`), the observed-response form opens, a `deliver` event exists.
3. Log a response with variance → the entry renders with timestamp, text, and a significance chip; the row's event count grows.
4. Reload the page → everything is still there (Part 2's persistence doing its job).
5. The PAUSE-here button writes a `pause` event you can find in the JSON export.

Pass conditions: all five hold, and the Runner works with keyboard alone (tab order: Deliver → textarea → variance → significance → Log).
