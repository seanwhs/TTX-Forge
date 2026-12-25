// Exports the single-source book content model into website-consumable JSON under
// website/public/content/. Run from tools/books: node export-web-content.js
"use strict";
const fs = require("fs");
const path = require("path");

const C1 = require("./content/content-main-1.js");
const C2 = require("./content/content-main-2.js");
const C3 = require("./content/content-main-3.js");
const WB = require("./content/content-workbook.js");
const GD = require("./content/content-guides.js");

const OUT = path.join(__dirname, "..", "..", "website", "public", "content");
fs.mkdirSync(OUT, { recursive: true });

function bookDoc(front, chapters, meta) {
  return {
    title: front.title,
    subtitle: front.subtitle,
    meta: front.metaLines,
    ...meta,
    chapters,
  };
}

const mainBook = bookDoc(C1.FRONT, [
  { title: C1.CH1[0].text, blocks: C1.CH1.slice(1) },
  { title: C1.CH2[0].text, blocks: C1.CH2.slice(1) },
  { title: C2.CH3[0].text, blocks: C2.CH3.slice(1) },
  { title: C2.CH4[0].text, blocks: C2.CH4.slice(1) },
  { title: C2.CH5[0].text, blocks: C2.CH5.slice(1) },
  { title: C3.CH6[0].text, blocks: C3.CH6.slice(1) },
  { title: C3.CH7[0].text, blocks: C3.CH7.slice(1) },
  { title: C3.CH8[0].text, blocks: C3.CH8.slice(1) },
], {
  id: "main-book",
  abstract: C1.FRONT.abstract,
  license: "CC BY-SA 4.0 (text and figures) — Draft Edition",
  figures: true,
});

const workbook = bookDoc(WB.WFRONT, [
  { title: WB.W1[0].text, blocks: WB.W1.slice(1) },
  { title: WB.W2[0].text, blocks: WB.W2.slice(1) },
  { title: WB.W3[0].text, blocks: WB.W3.slice(1) },
  { title: WB.W4[0].text, blocks: WB.W4.slice(1) },
  { title: WB.W5[0].text, blocks: WB.W5.slice(1) },
  { title: WB.W6[0].text, blocks: WB.W6.slice(1) },
  { title: WB.W7[0].text, blocks: WB.W7.slice(1) },
  { title: WB.W8[0].text, blocks: WB.W8.slice(1) },
], {
  id: "companion-workbook",
  abstract: WB.WFRONT.abstract,
  license: "CC BY-SA 4.0 (text and figures) — Draft Edition",
  figures: false,
});

const studentGuide = bookDoc(GD.SFRONT, [
  { title: GD.STUDENT[0].text, blocks: GD.STUDENT.slice(1) },
], {
  id: "student-guide",
  abstract: GD.SFRONT.abstract,
  license: "CC BY-SA 4.0 (text and figures) — Draft Edition",
  figures: false,
});

// Tutorial index (markdown itself is fetched from /content/tutorials/*.md)
const tutorialsIndex = {
  title: "TTX Forge — Multi-Part Tutorial Series",
  subtitle: "Rebuild the reference application from an empty directory — Target → Concept → Implementation → Verification.",
  parts: [
    { file: "part-00-introduction.md", title: "Part 0 — Introduction: Outcomes, Architecture, and Workspace Setup", module: "Series overview" },
    { file: "part-01-data-model.md", title: "Part 1 — The Data Model: Modeling the MSEL as Typed Data", module: "M1 data model" },
    { file: "part-02-persistence.md", title: "Part 2 — Persistence: localStorage, Export/Import, and the Reset Protocol", module: "M2 storage" },
    { file: "part-03-builder.md", title: "Part 3 — The Exercise Builder: Make the Design Discipline Mechanical", module: "M3 builder" },
    { file: "part-04-runner.md", title: "Part 4 — The Exercise Runner: The Facilitator Console", module: "M4 runner" },
    { file: "part-05-metrics.md", title: "Part 5 — Metrics and Exports: The Sponsor View, Computed From Timestamps", module: "M5 metrics" },
    { file: "part-06-findings.md", title: "Part 6 — The Findings Tracker: Where Observations Become Accountability", module: "M6 findings" },
    { file: "part-07-testing-build.md", title: "Part 7 — Testing, Build, and the Embed Contract", module: "M7 quality gates" },
    { file: "part-08-deployment.md", title: "Part 8 — Portal Embedding and GitHub Pages Deployment", module: "M8 deployment" },
  ],
};

// Problem bank (workbook drill sets) → JSON for the CSV exporter on the Progress page
function collectDrills(blocks, moduleName) {
  const out = [];
  let currentDrill = null;
  let answerPending = false;
  for (const b of blocks) {
    if (b.type === "h2" && b.text.startsWith("Drill set")) { currentDrill = b.text; answerPending = false; }
    if (b.type === "list" && b.ordered && currentDrill) {
      b.items.forEach((q, i) => out.push({ module: moduleName, set: currentDrill, n: i + 1, question: q }));
      answerPending = true;
    }
    if (b.type === "h2" && b.text.startsWith("Answer key")) { currentDrill = null; }
  }
  return out;
}
const problemBank = [
  ...collectDrills(WB.W1, "M1 Failure modes"),
  ...collectDrills(WB.W2, "M2 Scoping & maturity"),
  ...collectDrills(WB.W3, "M3 RoE & roles"),
  ...collectDrills(WB.W4, "M4 Scenario design"),
  ...collectDrills(WB.W5, "M5 The MSEL"),
  ...collectDrills(WB.W6, "M6 Facilitation"),
  ...collectDrills(WB.W7, "M7 Findings & AAR"),
  ...collectDrills(WB.W8, "M8 Program"),
];

for (const [name, data] of [
  ["main-book.json", mainBook],
  ["companion-workbook.json", workbook],
  ["student-guide.json", studentGuide],
  ["tutorials.json", tutorialsIndex],
  ["problem-bank.json", problemBank],
]) {
  fs.writeFileSync(path.join(OUT, name), JSON.stringify(data, null, 1), "utf-8");
  console.log("wrote", name, Math.round(fs.statSync(path.join(OUT, name)).size / 1024) + "KB");
}
console.log("export done");
