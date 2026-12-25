> **Status:** Completed — Part 6 of 8 | **Active:** The Findings Tracker (seven-element anatomy + validation ladder) | **Next:** Part 7 — Testing, Build, and the Embed Contract

# Part 6 — The Findings Tracker: Where Observations Become Accountability

> **The Target:** a Findings tab that edits and creates findings with the complete seven-element anatomy — process-terms gap, timestamped observation citing an inject ID, impact, named individual owner, due date, validation method with ladder rung, severity — plus closure, reopening, and repeat tracking.

## The Concept

The manual's accountability rule is unforgiving: *every finding must have a named individual as owner; resistance to naming owners is itself a governance finding.* Software's contribution is to make the anatomy visible and the shortcut expensive:

- The owner field carries the reminder inline; the "new finding" form refuses to save without a title **and** a named owner.
- The validation ladder is a typed field (`documentation → walkthrough → micro-exercise → repeat-observation`), displayed as a chip next to severity — a finding that closes on documentation alone is visible as such.
- `fromInject` links the finding back to the MSEL row that surfaced it; `repeatOf` links it to a prior AAR — the two fields that feed Part 5's metrics.

## The Implementation

### New-finding draft — a blank anatomy

```tsx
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
```

### The guard that enforces ownership

```tsx
onClick={() => {
  if (!draft.title.trim() || !draft.owner.trim()) {
    window.alert("A finding needs at least a title and a named owner.");
    return;
  }
  addFinding({ ...draft, id: nextId(state) });
  setAdding(false);
}}
```

### Editing an existing finding

Each finding row renders the anatomy read-only with its edit fields beneath: owner (text), due date (`type="date"`), severity (`select`), and the validation method (textarea) — plus the category chip showing the manual's fix-type mapping from `CATEGORY_FIX` (`src/types.ts`):

```tsx
<label htmlFor="nf-cat">Category — {CATEGORY_FIX[draft.category]}</label>
```

Closure is explicit and reversible, because a closure without validation evidence is theater:

```tsx
{f.status === "open" ? (
  <button className="primary" onClick={() => updateFinding(f.id, { status: "closed", closedAt: new Date().toISOString() })}>
    Mark closed (validated)
  </button>
) : (
  <button onClick={() => updateFinding(f.id, { status: "open", closedAt: undefined })}>Reopen</button>
)}
```

The full component is [`app/src/components/Findings.tsx`](../app/src/components/Findings.tsx). State flows through the same single `App` store as every other tab — `updateFinding` and `addFinding` props keep the component pure.

## The Verification

`npm run dev` → Findings tab:

1. The two built-in Merlion Pay findings render with owner, due-date, severity, and validation chips.
2. **+ New finding** → try saving with an empty owner → the guard message appears; fill both fields → saves with `F-03`.
3. Mark MP-F-01 closed → status chip flips, `closedAt` is stamped; reopen → it clears.
4. Give MP-F-02 a past due date, then check the Metrics tab: *Findings closed on time* counts it past-due (Part 5 wiring works end to end).

Pass conditions: all four hold; keyboard-only completion works; the category label always shows the fix type for the selected category.
