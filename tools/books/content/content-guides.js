// TTX Forge — Trainer Guide + Student Guide content.
"use strict";

const TFRONT = {
  title: "TTX Forge Trainer Guide",
  subtitle: "Run-of-show, facilitation cues, demos, misconceptions, and rubrics for the 2-day workshop and 6-week cohort — Draft Edition",
  englishLabel: "TTX FORGE ACADEMY",
  metaLines: [
    "Author: Sean Wong — Enterprise Architect, ACTA-certified Technical Trainer",
    "Companion to: TTX Forge: The Cyber Tabletop Field Manual",
    "License: Code MIT / Text and figures CC BY-SA 4.0",
    "Status: Draft Edition (complete content, pre-publication review)",
  ],
  footerLeft: "TTX Forge Academy",
  footerRight: "Draft Edition",
  abstract: [
    "This guide gives a trainer everything needed to deliver the TTX Forge curriculum: the minute-by-minute run of show for the two-day workshop format, the weekly mapping for the six-week self-paced cohort, slide-by-slide facilitation cues for the 50-slide deck, live-demo scripts for the TTX Forge reference application, the misconception matrix, the troubleshooting matrix, and the grading rubrics. All case-study content (Merlion Pay) is illustrative sample data; nothing in this guide is legal or regulatory advice.",
    "The design principle for every session is the same as the curriculum\u2019s own: **decisions, not duration**. Learners rehearse the operating model (risk → decision → observation → finding → validation) in every block, and each day ends with a hot-wash — modeling stage 1 of the two-stage AAR the curriculum teaches.",
  ],
};

const SFRONT = {
  title: "TTX Forge Student Guide",
  subtitle: "Pre-class preparation, module summaries, lab instructions, self-checkpoints, glossary, and your 30/60/90-day action plan — Draft Edition",
  englishLabel: "TTX FORGE ACADEMY",
  metaLines: [
    "Author: Sean Wong — Enterprise Architect, ACTA-certified Technical Trainer",
    "Companion to: TTX Forge: The Cyber Tabletop Field Manual",
    "License: Code MIT / Text and figures CC BY-SA 4.0",
    "Status: Draft Edition (complete content, pre-publication review)",
  ],
  footerLeft: "TTX Forge Academy",
  footerRight: "Draft Edition",
  abstract: [
    "Welcome to the TTX Forge workshop. This guide is your single companion through the course: what to do before day one, what each module covers, exactly how every lab runs, where to check your own understanding, and what to do in the 90 days after the course ends so the training becomes a program instead of a memory.",
    "Everything you practice uses **illustrative sample data** — the fictional organization Merlion Pay Pte. Ltd. and its cast. No real organizations, regulators, or incidents are described, and nothing in the course is legal or regulatory advice. Your progress (visited modules, completed labs, self-check results) is tracked locally in your browser only; you can export or reset it from the Progress page at any time.",
  ],
};

const TRAINER = [
  { type: "h1", text: "1. Course Formats and Outcomes" },
  { type: "para", text: "The curriculum ships in two delivery formats that share one assessment scheme. The **two-day workshop** (7 contact hours per day, 14 total) is the intensive: eight modules, eight labs, two applied scenario sprints, and a capstone MSEL-build on day two. The **six-week cohort** (one 2-hour live session per week plus 2-3 hours of self-paced labs) spreads the same material across a working month, which suits security teams who cannot leave operations for two consecutive days. Both formats end with the same capstone and the same rubric, so completion means the same thing either way." },
  { type: "para", text: "Graduates can: scope an exercise around decisions rather than duration; write a compliant RoE and charter; design a decision-rich scenario with scorecard-balanced injects and an ATT&CK-mapped chain; build a complete MSEL with facilitator notes; facilitate with silence discipline and the nudge families; run the two-stage AAR and transform observations into owned, validated findings; and present a quarterly program plan with metrics. The capstone assesses all eight outcomes in one artifact (Section 6)." },
  { type: "table", caption: "Table 1.1 — Audience assumptions and prerequisites.", headers: ["Audience", "Assumed background", "Not assumed"], widths: [30, 40, 30], rows: [
    ["Security consultants / facilitators", "Incident response familiarity, client-facing experience", "Prior facilitation training"],
    ["SOC / CSIRT staff", "Operational security practice", "Cloud or vendor-specific knowledge"],
    ["Resilience / risk managers", "Governance and audit exposure", "Deep technical security"],
    ["Engineering leads building exercise tooling", "Reads TypeScript comfortably (tutorial track)", "Security operations background"],
  ] },

  { type: "h1", text: "2. Run of Show — Two-Day Workshop" },
  { type: "table", caption: "Table 2.1 — Day 1 (Foundations through MSEL). Times are wall-clock minutes; \u201capp\u201d blocks use the embedded reference application.", headers: ["Block", "Min", "Segment", "Trainer activity"], widths: [12, 8, 34, 46], rows: [
    ["D1-0", "20", "Welcome, outcomes, mastery tracker setup", "Introductions; learners open the portal, log in to Progress page; state the two-day promise: \u201cyou leave with a runnable exercise, not notes\u201d"],
    ["D1-1", "35", "Module 1: failure modes + operating model", "Slides 3-10; run Pitfall Lab 1\u2019s diagnosis live (think-pair-share); introduce Merlion Pay cast"],
    ["D1-2", "15", "Break", "\u2014"],
    ["D1-3", "40", "Module 2: scoping + maturity ladder", "Slides 11-17; four scoping questions drill; behavior-vs-self-assessment demo (Section 4.2 script)"],
    ["D1-4", "30", "Lab 2.1 (questionnaire draft, pair work)", "Circulate; push for behavior-based probes; collect two strong critical-question answers to reuse"],
    ["D1-5", "45", "Lunch", "\u2014"],
    ["D1-6", "40", "Module 3: RoE, roles, charter", "Slides 18-22; seven-element RoE walkthrough; challenge-test role-play (three challenges from workbook Lab 3.1)"],
    ["D1-7", "40", "Module 4: scenario design + scorecard", "Slides 23-30; ATT&CK mapping demo; scorecard scoring of MP-INJ-01/04 on whiteboard"],
    ["D1-8", "15", "Break", "\u2014"],
    ["D1-9", "45", "Lab 4.1 start (scenario + decision points)", "Learners draft decision points for Merlion Pay (or own sanitized context); trainer validates three-line format"],
    ["D1-10", "30", "Module 5: MSEL", "Slides 32-36; eleven columns; app demo 1 (Section 4.3): open built-in Merlion Pay exercise"],
    ["D1-11", "20", "Day-1 hot-wash (model stage-1 AAR)", "Four questions on the wall; capture raw impressions; name tomorrow\u2019s capstone"],
  ] },
  { type: "table", caption: "Table 2.2 — Day 2 (Facilitation through Program).", headers: ["Block", "Min", "Segment", "Trainer activity"], widths: [12, 8, 34, 46], rows: [
    ["D2-0", "15", "Re-engage: findings from the hot-wash", "Recap wall; connect overnight insights to Module 6"],
    ["D2-1", "45", "Module 6: facilitation discipline", "Slides 37-43 incl. nudge families; stall drill (app rehearsal mode); 20 percent rule demonstration"],
    ["D2-2", "50", "Live facilitation practice in triads", "One facilitator, two participants, app Runner on screen; rotate every 12 minutes; observers use scribe form"],
    ["D2-3", "15", "Break", "\u2014"],
    ["D2-4", "40", "Module 7: evidence, findings, validation", "Slides 44-49; observation→finding transformation on real Day-1 observations; seven-element anatomy"],
    ["D2-5", "45", "Lunch", "\u2014"],
    ["D2-6", "60", "Capstone: build and run your MSEL (app Builder + Runner)", "Teams of 3-4 build a full MSEL from a brief (Section 6), run it in the Runner, export session data"],
    ["D2-7", "40", "Module 8: program, metrics, Definition of Done", "Slides 49-52; sponsor-view table from capstone exports; ten-question checklist self-audit"],
    ["D2-8", "25", "Capstone hot-wash + rubric scoring", "Peer scoring with Table W.1 rubric; trainer moderates"],
    ["D2-9", "20", "Close: 30/60/90 plan (student guide Section 7)", "Learners complete the action plan; export mastery progress; next-step menu (micro-exercise, program proposal)"],
  ] },
  { type: "para", text: "**Six-week cohort mapping.** Week 1: Modules 1-2 (D1-0\u2026D1-4). Week 2: Module 3 + Lab 3.1 (D1-6). Week 3: Modules 4-5 + Lab 4.1 (D1-7\u2026D1-10). Week 4: Module 6 + triad practice (D2-1\u2026D2-2). Week 5: Module 7 + Lab 7.1 (D2-4). Week 6: capstone (D2-6) + Module 8 + close (D2-7\u2026D2-9). Each live session opens with a 10-minute hot-wash of the prior week\u2019s self-paced labs — the cohort models the two-stage AAR weekly." },

  { type: "h1", text: "3. Slide-by-Slide Facilitation Cues" },
  { type: "para", text: "The deck (training/slide-deck.pptx, 52 slides) carries section markers, diagrams, recap slides, and lab transition cues. The cues below cover the slides where delivery makes or breaks the message; for the rest, the slide\u2019s speaker notes carry the standard beat." },
  { type: "list", items: [
    "**Slide 5 (five failure modes).** Ask before revealing: \u201cwhich of these have you personally attended?\u201d — hands make the list land. Emphasize that all five have chapter fixes.",
    "**Slide 7 (operating model chain).** Draw the chain empty on the whiteboard first, then fill it with Merlion Pay\u2019s vendor-access example. Learners copy the empty chain into their notes.",
    "**Slide 13 (maturity ladder).** Run the calibration poll: \u201cwhere is your organization, behaviorally?\u201d Collect answers by show of hands and surface the honesty problem without shaming anyone.",
    "**Slide 19 (RoE seven elements).** Read the no-blame clause aloud verbatim. Tell the story of the facilitator whose AAR said \u201cteam successfully isolated\u201d — then reveal what the silence would have shown.",
    "**Slide 25 (decision points).** The three-line format is the takeaway: decision, owner, observable behavior. Have learners say all three lines for their own current incident worry.",
    "**Slide 27 (scorecard).** Score MP-INJ-01 live on the whiteboard; argue one dimension deliberately wrong and let the room correct you — modeling that scores are defended, not revealed.",
    "**Slide 33 (MSEL columns).** Emphasize Expected Response as \u201cthe column that decides whether the inject belongs.\u201d App demo 1 follows this slide.",
    "**Slide 39 (silence states).** Run the 120-second silent stall: pose MP-INJ-02, stop talking, and let the room feel two minutes. Debrief the discomfort — that discomfort is the skill.",
    "**Slide 46 (finding anatomy).** Transform one real Day-1 observation into a finding in front of the room, asking the room for each element in turn.",
    "**Slide 50 (program flywheel and Definition of Done).** Close by walking the chain backward from \u201cprogram linkage\u201d — learners name which link their own organization would break first.",
  ] },

  { type: "h1", text: "4. Live-Demo Scripts" },
  { type: "h2", text: "4.1 Demo 1 — the built-in Merlion Pay exercise (Module 5)" },
  { type: "para", text: "Open the portal, go to **Live App**, maximize the frame, and accept the \u201cRunning in client-side sandbox mode\u201d banner (say aloud: \u201ceverything you see runs in your browser; nothing leaves it — the same app embeds in your intranet\u201d). Load the built-in Merlion Pay exercise in the Runner. Walk the MSEL: inject list with times, the expected-response panel, the variance fields. Deliver MP-INJ-01, log an observed response with a timestamp, mark variance, and export the session as CSV. Point at the inject IDs and say: \u201cthe same IDs will appear in your AAR, your metrics, and next quarter\u2019s validation injects.\u201d Total: 6-8 minutes. Do not reset state yet — learners need the data present for Lab 5.1." },
  { type: "h2", text: "4.2 Demo 2 — scoring a new inject (Module 4)" },
  { type: "para", text: "In the Builder, duplicate MP-INJ-03 and re-score it on the Decision-Friction Scorecard live with the room (\u201cwhat should Ambiguity be if we add a second plausible reading of the alert?\u201d). Save, reopen the Runner, and show the changed inject in place. Message: the scorecard is a design instrument, not a formality — the builder enforces the three-line expected response, which is the discipline made mechanical." },
  { type: "h2", text: "4.3 Demo 3 — rehearsal mode and reset (Module 6)" },
  { type: "para", text: "Open the Runner in rehearsal mode; run MP-INJ-02 and use the PAUSE control at the moment a \u201cstall\u201d would occur; narrate the two-minute rule against the visible timer. Then use **Reset / Sandbox State** on the portal frame and confirm the app returns to its pristine sample data. This is also the moment to show the side-by-side **View Source / Open Tutorial Step** link, connecting the tool to Part 4 of the tutorial series for the engineering-minded learners." },

  { type: "h1", text: "5. Misconceptions and Troubleshooting" },
  { type: "table", caption: "Table 5.1 — Common learner misconceptions and corrections.", headers: ["Misconception", "Why it is wrong", "How to correct in class"], widths: [30, 35, 35], rows: [
    ["\u201cA good exercise runs smoothly.\u201d", "Smoothness usually means nothing was tested; stalls are the data", "Contrast two AAR extracts (smooth vs. stall-rich); ask which produced findings"],
    ["\u201cFindings go in the AAR; the rest is commentary.\u201d", "Uncaptured behavior is unfindable; capture is a pre-exercise design task", "Show the scribe form and observer template before the facilitation practice"],
    ["\u201cThe facilitator\u2019s job is to keep things moving.\u201d", "Movement that destroys findings is failure; the two-minute rule is the discipline", "Run the 120-second stall and debrief the discomfort"],
    ["\u201cValidation = the policy was updated.\u201d", "Documentation is the weakest rung; behavior must be re-tested", "Walk the validation ladder with the backup-restore finding (answer key 7.2)"],
    ["\u201cMaturity = what the self-assessment says.\u201d", "Behavioral evidence trumps claims; divergence is a finding", "Run the calibration poll and surface a real divergence story"],
    ["\u201cMore injects = more pressure = better.\u201d", "Noise is not pressure; 15-25 minutes per decision point is the budget", "Cut the 22-inject MSEL (Debugging challenge D1) live in the Builder"],
  ] },
  { type: "table", caption: "Table 5.2 — Troubleshooting matrix for common classroom situations.", headers: ["Symptom", "Likely cause", "Trainer response"], widths: [30, 30, 40], rows: [
    ["Learners cannot open the portal/app", "Corporate proxy or blocked CDN", "All assets are local/static; check the offline fallback banner; use the printed lab cards as fallback and note it as an accessibility finding"],
    ["App state lost between sessions", "Browser private mode or storage cleared", "Show localStorage persistence check in Progress page; have learners export state before closing"],
    ["Capstone teams stall at expected responses", "They are writing procedures, not decisions", "Force the three-line format; reject entries without an observable behavior"],
    ["A dominant participant answers everything", "Natural seniority dynamics", "Use the \u201cno answering for other roles\u201d rule; assign them the observer template — converts the dynamic"],
    ["Room is quiet in triads", "Facilitator dependency forming", "Name the state aloud as teachable moment; switch the nudges to ownership family"],
    ["Export CSV has empty variance fields", "Runner used without logging", "Replay one inject with logging as demonstration; variance fields are the point of the export"],
  ] },

  { type: "h1", text: "6. Capstone and Rubrics" },
  { type: "para", text: "The **capstone brief**: \u201cYour sponsor (role-played by the trainer) worries that a third-party analytics vendor\u2019s dashboard account — which can export customer-level data — has never had its access reviewed on weekends. Design and run a 90-minute L2 exercise: scenario narrative, five injects with full MSEL columns, one red herring, scorecard scores, and a hot-wash; then deliver the AAR findings table with owners and validation methods, and the sponsor-view metrics row.\u201d Teams of 3-4; the trainer plays sponsor for the RoE sign-off and observes one facilitation segment per team." },
  { type: "table", caption: "Table 6.1 — Capstone rubric (score 1-4 per row; total /32; 24+ = pass, 28+ = distinction).", headers: ["Dimension", "1", "2", "3", "4"], widths: [24, 19, 19, 19, 19], rows: [
    ["Scenario specificity", "Generic story", "Some client detail", "Client-specific chain", "Credibility-tested, ATT&CK-mapped"],
    ["Decision design", "Topics only", "Decisions, weak owners", "Three-line format complete", "Scorecard-balanced staircase with red herring"],
    ["MSEL completeness", "Inject list only", "Partial columns", "All 11 columns", "Notes enable a stand-in facilitator"],
    ["Facilitation discipline", "Answered throughout", "Some nudges", "Two-minute rule held", "Silence diagnosed, logged, debriefed"],
    ["Findings quality", "Categories of disappointment", "Some specifics", "All 7 elements", "Evidence-grade with quotes and inject IDs"],
    ["Validation design", "None", "Documentation only", "Micro-exercise defined", "Ladder matched to severity, unannounced re-tests"],
    ["Metrics & sponsor view", "Absent", "Numbers only", "Sponsor-view row", "Interpretation and next validation included"],
    ["Program linkage", "None", "Ideas only", "Two-quarter sketch", "Objectives trace to finding IDs; transfer plan"],
  ] },

  { type: "h1", text: "7. Logistics, Materials, and Accessibility" },
  { type: "para", text: "**Room and kit:** tables for triads, one screen or projector, learners with laptops (the portal runs fully client-side; a local `npm run preview` fallback covers blocked-network rooms — see website/README.md). **Printed materials:** ground-rules card, scribe form, observer template, and the lab cards for every module. **Timing buffers:** each day carries 15 minutes of slack inside blocks D1-9 and D2-6; if a segment overruns, shorten the triad rotations, never the capstone. **Accessibility:** all slide text meets contrast guidance; the app supports keyboard operation for core flows and the portal provides reduced-motion handling for the 3D game; printed alternatives exist for every digital worksheet. Collect accessibility needs at D1-0 and adapt before D1-9." },
];

const STUDENT = [
  { type: "h1", text: "1. Before Class: Preparation Checklist" },
  { type: "list", items: [
    "Read Chapters 1-2 of the field manual (or the portal\u2019s Applied-mode versions) — about 60 minutes.",
    "Bring one real (sanitized) story: the last incident or near-miss where a decision was hard. You will use it in Module 2.",
    "Open the portal, visit the **Live App** page, and accept the sandbox banner; confirm you can load the built-in Merlion Pay exercise.",
    "Create your progress profile on the **Progress** page (it is local to your browser; export it if you will switch devices).",
    "Print or keep handy: the ground-rules card, scribe form, and observer template (Worksheets page).",
    "Optional for the tutorial track: Node.js 20+ installed; the tutorials rebuild the app from scratch in Parts 0-8.",
  ] },

  { type: "h1", text: "2. How the Course Works" },
  { type: "para", text: "Every module follows the same rhythm: **concept** (the chapter\u2019s four questions), **instrument** (the template, scorecard, or MSEL), **practice** (the lab), and **checkpoint** (self-assessment you score yourself against). The workbook contains every lab and its complete answer key — the checkpoints are honest only if you score before reading. In the two-day format the rhythm compresses but never disappears; in the cohort format you do labs between sessions. Your browser tracks visited modules, completed labs, and self-check results on the Progress page; nothing leaves your machine." },

  { type: "h1", text: "3. Module Summaries" },
  { type: "table", caption: "Table 3.1 — Module map with lab and checkpoint.", headers: ["Module", "Core idea", "Lab", "Checkpoint question"], widths: [16, 36, 22, 26], rows: [
    ["M1 Failure modes", "TTX = controlled experiment; five failure modes; the five-link operating model", "Lab 1.1 diagnosis", "Can you name the link each failure breaks?"],
    ["M2 Scoping & maturity", "Four scoping questions; behavior-based diagnostics; the L1-L4 ladder and its non-negotiable rule", "Lab 2.1 questionnaire", "What is your sponsor\u2019s one-sentence uncertainty?"],
    ["M3 RoE & roles", "Seven RoE elements; five participant types + command roles; the charter", "Lab 3.1 RoE + charter", "Can your RoE answer three live challenges?"],
    ["M4 Scenario design", "Design from the risk profile; ATT&CK mapping; decision points; the scorecard", "Lab 4.1 scenario", "Does every inject force a decision?"],
    ["M5 The MSEL", "Eleven columns; expected response as the test; facilitator notes; variance", "Lab 5.1 MSEL + app", "Could a stand-in facilitate from your notes?"],
    ["M6 Facilitation", "20 percent rule; five stall states; two-minute rule; nudge families", "Lab 6.1 stall drill", "Did you hold the silence when it counted?"],
    ["M7 Findings & AAR", "Two-stage AAR; observation→finding; seven-element anatomy; validation ladder; metrics", "Lab 7.1 session→AAR", "Does every finding survive the five-minute test?"],
    ["M8 Program", "Quarterly cadence; scenario library; Definition of Done; ten-question checklist", "Lab 8.1 two-quarter plan", "Does Q1 trace to finding IDs?"],
  ] },

  { type: "h1", text: "4. Lab Instructions (Quick Reference)" },
  { type: "para", text: "Full instructions live in the workbook; this is the at-a-glance version, including the app route for each lab." },
  { type: "list", items: [
    "**Lab 1.1** — score the template ransomware injects on the scorecard; rewrite Inject 1. (Workbook; no app.)",
    "**Lab 2.1** — draft and pilot your scoping questionnaire. (Workbook; bring your sanitized story.)",
    "**Lab 3.1** — write the Merlion Pay RoE and charter; pass the three challenge tests. (Workbook.)",
    "**Lab 4.1** — design the scenario: narrative, five decision points, ATT&CK mapping, scorecard. (Workbook + Builder on the Live App page.)",
    "**Lab 5.1** — complete the eleven-column MSEL; recreate it in the Builder; run it solo in the Runner; export. (Live App.)",
    "**Lab 6.1** — stall drill in rehearsal mode; nudge script; measure your talk-time. (Live App.)",
    "**Lab 7.1** — convert your session export into a formal AAR; compute metrics. (Live App export + workbook.)",
    "**Lab 8.1** — two-quarter program plan with sponsor view and transfer plan. (Workbook.)",
  ] },
  { type: "callout", variant: "tip", title: "Working with the embedded app", paras: [
    "The app on the Live App page runs entirely in your browser (sandbox mode banner explains this). Your exercises persist in local storage; **Reset / Sandbox State** returns the built-in sample; export your work (JSON/CSV) before resetting — reset clears everything back to pristine sample data. If the frame ever fails to load (blocked network), the banner\u2019s fallback link shows the same steps as a printed card.",
  ] },

  { type: "h1", text: "5. Self-Checkpoints" },
  { type: "para", text: "Score yourself 1-4 after each module (1 = cannot yet, 4 = could teach it). Any module scoring under 3 gets its chapter re-read and the lab re-run before the next session — the mastery tracker records these so you can see the trend." },
  { type: "list", ordered: true, items: [
    "I can name the five failure modes and the operating-model link each one breaks.",
    "I can run the four scoping questions and defend a maturity placement with behavioral evidence.",
    "I can write a seven-element RoE that answers three live challenges without improvising.",
    "I can design a scenario where every inject forces a decision, an owner, and an observable behavior.",
    "I can build a full MSEL whose expected responses a stand-in facilitator could use.",
    "I can hold silence for two minutes and diagnose which of the five stall states I am watching.",
    "I can transform a raw observation into a finding with all seven elements and a validation method.",
    "I can present a two-quarter program whose opening objectives cite finding IDs.",
  ] },

  { type: "h1", text: "6. Glossary (Fast Reference)" },
  { type: "para", text: "The full glossary is Appendix A of the field manual. The ten terms you will use most in class: **AAR**, **decision friction**, **decision point**, **hot-wash**, **inject**, **micro-exercise**, **MSEL**, **nudge**, **RoE**, **validation ladder**. When a classmate uses a term you cannot define, stop and look it up together — the glossary habit is part of the discipline." },

  { type: "h1", text: "7. Your 30/60/90-Day Action Plan" },
  { type: "para", text: "The course ends when you can run the loop without us. Fill this plan on the last afternoon (block D2-9) and put the first date in your calendar before you leave." },
  { type: "table", caption: "Table 7.1 — Post-course action plan (complete in class).", headers: ["Window", "Action", "Done when"], widths: [14, 56, 30], rows: [
    ["Day 30", "Run one micro-exercise (20-30 min) with your own team using the app\u2019s Builder on a real (sanitized) worry; hot-wash it", "Session log exported; one finding with owner"],
    ["Day 60", "Facilitate a full L2 table read (90 min) from your MSEL; run both AAR stages", "Formal AAR with 3+ validated findings"],
    ["Day 90", "Present the sponsor view (metrics + next validation) and secure the next exercise date", "A calendar invitation, not a hope"],
  ] },
  { type: "para", text: "Keep using the portal after class: the library page accepts your own documents and scenario uploads, the 3D game rehearses containment decisions in five-minute sittings, and the Progress page is your evidence trail. The tutorials remain the path if you want to bend the tooling to your organization\u2019s vocabulary — everything in it is FOSS and yours to modify." },
];

module.exports = { TFRONT, SFRONT, TRAINER, STUDENT };
