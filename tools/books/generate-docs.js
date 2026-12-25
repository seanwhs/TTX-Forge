// TTX Forge — docx generator for Main Book, Companion Workbook, Trainer Guide, Student Guide.
// Implements the docx skill: validated cover recipes (R1/R2), 3-section page numbering,
// TableOfContents + placeholders, 1.3x spacing, cross-engine-safe tables. English documents:
// Times New Roman body (12pt), left aligned, black text; headings in palette primary.
"use strict";
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, PageBreak, Header, Footer, PageNumber, NumberFormat,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, ShadingType,
  TableLayoutType, SectionType, TableOfContents, LevelFormat,
} = require("docx");
const fs = require("fs");
const path = require("path");

const CONTENT = require("./content/content-main-1.js");
const M2 = require("./content/content-main-2.js");
const M3 = require("./content/content-main-3.js");
const WB = require("./content/content-workbook.js");
const GD = require("./content/content-guides.js");

const ASSETS = path.join(__dirname, "assets");
const OUTDIR = process.argv[2] || path.join(__dirname, "out");

// ---------------------------------------------------------------- palettes
const PALETTES = {
  "CM-2": { // Blue Orange — whitepaper (main book)
    bg: "FEFEFE", primary: "1284BA", accent: "FF862F",
    cover: { titleColor: "1284BA", subtitleColor: "606060", metaColor: "707070", footerColor: "A0A0A0" },
    table: { headerBg: "1284BA", headerText: "FFFFFF", accentLine: "1284BA", innerLine: "D8E4EC", surface: "EDF4F9" },
  },
  "WM-1": { // Warm Teal — education/training (guides, workbook)
    bg: "F4F1E9", primary: "15857A", accent: "FF6A3B",
    cover: { titleColor: "15857A", subtitleColor: "606060", metaColor: "707070", footerColor: "A0A0A0" },
    table: { headerBg: "15857A", headerText: "FFFFFF", accentLine: "15857A", innerLine: "D5D0C8", surface: "F0EDE5" },
  },
};

const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB };

const FONT_BODY = { ascii: "Times New Roman", eastAsia: "Times New Roman" };
const FONT_HEAD = { ascii: "Times New Roman", eastAsia: "Times New Roman" };
const FONT_CODE = { ascii: "Courier New", eastAsia: "Courier New" };

// ---------------------------------------------------------------- helpers
function pngSize(buf) {
  // PNG: IHDR width/height at offsets 16/20. JPEG: scan SOF markers.
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let off = 2;
    while (off + 9 < buf.length) {
      if (buf[off] !== 0xff) { off += 1; continue; }
      const marker = buf[off + 1];
      const len = buf.readUInt16BE(off + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { width: buf.readUInt16BE(off + 7), height: buf.readUInt16BE(off + 5) };
      }
      off += 2 + len;
    }
  }
  throw new Error("unsupported image format");
}

function inlineRuns(text, base = {}) {
  const runs = [];
  const src = String(text);
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0, m;
  const mk = (t) => new TextRun({ text: t, size: 24, font: FONT_BODY, color: "000000", ...base });
  while ((m = re.exec(src)) !== null) {
    if (m.index > last) runs.push(mk(src.slice(last, m.index)));
    const t = m[0];
    if (t.startsWith("**")) runs.push(new TextRun({ text: t.slice(2, -2), bold: true, size: 24, font: FONT_BODY, color: "000000", ...base }));
    else if (t.startsWith("`")) runs.push(new TextRun({ text: t.slice(1, -1), size: 20, font: FONT_CODE, color: "3A3A3A", ...base, ...(base.size ? { size: base.size } : {}) }));
    else runs.push(new TextRun({ text: t.slice(1, -1), italics: true, size: 24, font: FONT_BODY, color: "000000", ...base }));
    last = m.index + t.length;
  }
  if (last < src.length) runs.push(mk(src.slice(last)));
  return runs;
}

function safeText(v, ph) {
  if (v === undefined || v === null || v === "" || String(v) === "NaN" || String(v) === "undefined") return ph || "\u3010Please fill in\u3011";
  return String(v);
}

// Width-aware title layout for English/mixed titles (design-system calcTitleLayoutMixed).
function estimateTextWidth(text, pt) {
  let w = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0);
    const isCJK = (code >= 0x4e00 && code <= 0x9fff) || (code >= 0x3000 && code <= 0x303f) || (code >= 0xff00 && code <= 0xffef);
    w += isCJK ? pt * 20 : pt * 11;
  }
  return w;
}
function splitTitleLinesMixed(title, maxWidthTw, pt) {
  const words = title.split(" ");
  const lines = []; let cur = "";
  for (const word of words) {
    const cand = cur ? cur + " " + word : word;
    if (estimateTextWidth(cand, pt) <= maxWidthTw || !cur) cur = cand;
    else { lines.push(cur); cur = word; }
  }
  if (cur) lines.push(cur);
  if (lines.length > 1 && lines[lines.length - 1].length <= 2) {
    const lastLine = lines.pop(); lines[lines.length - 1] += " " + lastLine;
  }
  return lines;
}
function calcTitleLayout(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  let titlePt = preferredPt, lines;
  while (titlePt >= minPt) {
    lines = splitTitleLinesMixed(title, maxWidthTwips, titlePt);
    const widest = Math.max(...lines.map((l) => estimateTextWidth(l, titlePt)));
    if (lines.length <= 3 && widest <= maxWidthTwips) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) { lines = splitTitleLinesMixed(title, maxWidthTwips, minPt); titlePt = minPt; }
  return { titlePt, titleLines: lines };
}
function calcCoverSpacing(params) {
  const { titleLineCount = 1, titlePt = 36, hasSubtitle = false, hasEnglishLabel = false,
    metaLineCount = 0, fixedHeight = 800, pageHeight = 16838, marginTop = 0, marginBottom = 0 } = params;
  const SAFETY = 1200;
  const usable = pageHeight - marginTop - marginBottom - SAFETY;
  const titleH = titleLineCount * (titlePt * 23 + 200);
  const subH = hasSubtitle ? (12 * 23 + 600) : 0;
  const engH = hasEnglishLabel ? (9 * 23 + 600) : 0;
  const metaH = metaLineCount * (10 * 23 + 100);
  const implicit = 3 * 300;
  const content = titleH + subH + engH + metaH + fixedHeight + implicit;
  const remaining = Math.max(usable - content, 400);
  const FOOTER_MIN = 800;
  const rawTop = Math.floor(remaining * 0.45), rawBottom = Math.floor(remaining * 0.45);
  const bottomSpacing = Math.max(rawBottom, FOOTER_MIN);
  const topSpacing = Math.max(rawTop - Math.max(0, FOOTER_MIN - rawBottom), 400);
  const midSpacing = Math.max(remaining - topSpacing - bottomSpacing, 0);
  return { topSpacing, midSpacing, bottomSpacing };
}

// ---------------------------------------------------------------- covers
function buildCoverR1(config) {
  const P = config.palette;
  const padL = 1200, padR = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayout(config.title, availableWidth, 40, 24);
  const titleSize = titlePt * 2;
  const spacing = calcCoverSpacing({
    titleLineCount: titleLines.length, titlePt,
    hasSubtitle: !!config.subtitle, hasEnglishLabel: !!config.englishLabel,
    metaLineCount: (config.metaLines || []).length, fixedHeight: 400,
  });
  const accentLeft = { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 12 };
  const children = [];
  children.push(new Paragraph({ spacing: { before: spacing.topSpacing } }));
  if (config.englishLabel) {
    children.push(new Paragraph({
      indent: { left: padL, right: padR }, spacing: { after: 500 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent, space: 8 } },
      children: [new TextRun({ text: config.englishLabel.split("").join("  "), size: 18, color: P.accent, font: { ascii: "Calibri", eastAsia: "Calibri" }, characterSpacing: 40 })],
    }));
  }
  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      indent: { left: padL },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [new TextRun({ text: titleLines[i], size: titleSize, bold: true, color: P.cover.titleColor, font: { ascii: "Arial", eastAsia: "Arial" } })],
    }));
  }
  if (config.subtitle) {
    children.push(new Paragraph({
      indent: { left: padL, right: padR }, spacing: { after: 800, line: 320, lineRule: "atLeast" },
      children: [new TextRun({ text: config.subtitle, size: 24, color: P.cover.subtitleColor, font: { ascii: "Arial", eastAsia: "Arial" } })],
    }));
  }
  for (const line of config.metaLines || []) {
    children.push(new Paragraph({
      indent: { left: padL + 200, right: padR }, spacing: { after: 80 },
      border: { left: accentLeft },
      children: [new TextRun({ text: safeText(line), size: 22, color: P.cover.metaColor, font: { ascii: "Arial", eastAsia: "Arial" } })],
    }));
  }
  children.push(new Paragraph({ spacing: { before: spacing.bottomSpacing } }));
  children.push(new Paragraph({
    indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.accent, space: 8 } },
    spacing: { before: 200 },
    children: [
      new TextRun({ text: safeText(config.footerLeft, ""), size: 16, color: P.cover.footerColor, font: { ascii: "Arial" } }),
      new TextRun({ text: "                                                  " }),
      new TextRun({ text: safeText(config.footerRight, ""), size: 16, color: P.cover.footerColor, font: { ascii: "Arial" } }),
    ],
  }));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({ shading: { type: ShadingType.CLEAR, fill: P.bg }, borders: noBorders, verticalAlign: "top", children })],
    })],
  })];
}

function buildCoverR2(config) {
  const P = config.palette;
  const padL = 1400, padR = 1400;
  const { titlePt, titleLines } = calcTitleLayout(config.title, 11906 - padL - padR, 40, 24);
  const titleSize = titlePt * 2;
  const thickBorder = { style: BorderStyle.SINGLE, size: 18, color: P.accent, space: 20 };
  const children = [];
  children.push(new Paragraph({
    indent: { left: padL - 400, right: padR - 400 }, spacing: { before: 1200, after: 200 },
    border: { top: thickBorder }, children: [],
  }));
  children.push(new Paragraph({ spacing: { before: 1600 } }));
  if (config.englishLabel) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { after: 500 },
      children: [new TextRun({ text: config.englishLabel.split("").join("  "), size: 18, color: P.accent, font: { ascii: "Calibri" }, characterSpacing: 40 })],
    }));
  }
  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: i < titleLines.length - 1 ? 80 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [new TextRun({ text: titleLines[i], size: titleSize, bold: true, color: P.cover.titleColor, font: { ascii: "Arial", eastAsia: "Arial" } })],
    }));
  }
  if (config.subtitle) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { after: 400, line: 320, lineRule: "atLeast" },
      indent: { left: padL - 600, right: padR - 600 },
      children: [new TextRun({ text: config.subtitle, size: 24, color: P.cover.subtitleColor, font: { ascii: "Arial", eastAsia: "Arial" } })],
    }));
  }
  children.push(new Paragraph({ spacing: { before: 1100 } }));
  for (const line of config.metaLines || []) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 100, line: Math.ceil(14 * 23), lineRule: "atLeast" },
      children: [new TextRun({ text: safeText(line), size: 28, color: P.cover.metaColor, font: { ascii: "Arial", eastAsia: "Arial" } })],
    }));
  }
  children.push(new Paragraph({ spacing: { before: 1700 } }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    indent: { left: padL - 400, right: padR - 400 }, spacing: { before: 200 },
    border: { bottom: thickBorder },
    children: [new TextRun({ text: safeText(config.footerRight, ""), size: 18, color: P.cover.footerColor, font: { ascii: "Arial" } })],
  }));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({ shading: { type: ShadingType.CLEAR, fill: P.bg }, borders: noBorders, verticalAlign: "top", children })],
    })],
  })];
}

// ---------------------------------------------------------------- renderers
let tableCounter = 0;
let figureCounter = 0;
let listCounter = 0;

function heading(text, level, primary, pageBreakBefore = false) {
  const sizes = { 1: 32, 2: 28, 3: 26 };
  const lv = { 1: HeadingLevel.HEADING_1, 2: HeadingLevel.HEADING_2, 3: HeadingLevel.HEADING_3 };
  return new Paragraph({
    heading: lv[level], pageBreakBefore,
    spacing: { before: level === 1 ? 360 : 240, after: level === 1 ? 160 : 120, line: 312 },
    children: [new TextRun({ text, bold: true, size: sizes[level], color: primary, font: FONT_HEAD })],
  });
}

function bodyPara(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { line: 312, after: 140 },
    children: inlineRuns(text, opts.run || {}),
    ...(opts.para || {}),
  });
}

function boxTable(children, fill, borderColor) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 2, color: borderColor }, bottom: { style: BorderStyle.SINGLE, size: 2, color: borderColor },
      left: { style: BorderStyle.SINGLE, size: 12, color: borderColor }, right: { style: BorderStyle.SINGLE, size: 2, color: borderColor },
      insideHorizontal: NB, insideVertical: NB,
    },
    rows: [new TableRow({
      cantSplit: false,
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill },
        margins: { top: 140, bottom: 140, left: 220, right: 220 },
        children,
      })],
    })],
  });
}

function renderBlocks(blocks, P, opts = {}) {
  const out = [];
  let firstH1 = opts.firstH1NoBreak || false;
  for (const b of blocks) {
    switch (b.type) {
      case "h1":
        out.push(heading(b.text, 1, P.primary, !firstH1));
        firstH1 = false;
        break;
      case "h2": out.push(heading(b.text, 2, P.primary)); break;
      case "h3": out.push(heading(b.text, 3, P.primary)); break;
      case "para": out.push(bodyPara(b.text)); break;
      case "list": {
        if (b.ordered) {
          listCounter += 1;
          const ref = `ol-${listCounter}`;
          if (!opts.numbering) opts.numbering = [];
          opts.numbering.push(ref);
          for (const item of b.items) {
            out.push(new Paragraph({
              numbering: { reference: ref, level: 0 },
              spacing: { line: 312, after: 80 },
              children: inlineRuns(item),
            }));
          }
        } else {
          for (const item of b.items) {
            out.push(new Paragraph({
              bullet: { level: 0 },
              spacing: { line: 312, after: 80 },
              children: inlineRuns(item),
            }));
          }
        }
        break;
      }
      case "keybox": {
        const kids = [new Paragraph({
          spacing: { line: 312, after: 100 },
          children: [new TextRun({ text: b.title, bold: true, size: 24, color: P.table.headerBg, font: FONT_HEAD })],
        })];
        for (const p of b.paras) kids.push(new Paragraph({ spacing: { line: 312, after: 90 }, children: inlineRuns(p) }));
        out.push(boxTable(kids, P.table.surface, P.table.headerBg));
        out.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
        break;
      }
      case "callout": {
        const fill = b.variant === "trap" ? "FDF0ED" : "F3F8F1";
        const bc = b.variant === "trap" ? "B8412E" : "3E7A3A";
        const kids = [new Paragraph({
          spacing: { line: 312, after: 100 },
          children: [new TextRun({ text: b.title, bold: true, size: 24, color: bc, font: FONT_HEAD })],
        })];
        for (const p of b.paras) kids.push(new Paragraph({ spacing: { line: 312, after: 90 }, children: inlineRuns(p) }));
        out.push(boxTable(kids, fill, bc));
        out.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
        break;
      }
      case "pitfall": {
        const rows = [];
        const cell = (label, text, boldLabel = true) => new TableCell({
          margins: { top: 90, bottom: 90, left: 200, right: 200 },
          borders: noBorders,
          children: [new Paragraph({
            spacing: { line: 312, after: 0 },
            children: [
              ...(label ? [new TextRun({ text: label + "  ", bold: boldLabel, size: 22, color: P.table.headerBg, font: FONT_HEAD })] : []),
              ...inlineRuns(text, { size: 22 }),
            ],
          })],
        });
        rows.push(new TableRow({
          cantSplit: true, tableHeader: true,
          children: [new TableCell({
            shading: { type: ShadingType.CLEAR, fill: P.table.headerBg },
            margins: { top: 110, bottom: 110, left: 200, right: 200 },
            children: [new Paragraph({ spacing: { line: 312, after: 0 }, children: [new TextRun({ text: b.title, bold: true, size: 24, color: P.table.headerText, font: FONT_HEAD })] })],
          })],
        }));
        rows.push(new TableRow({ cantSplit: true, children: [cell("The trap.", b.setup)] }));
        rows.push(new TableRow({ cantSplit: true, children: [cell("Your task.", b.task)] }));
        rows.push(new TableRow({ cantSplit: true, children: [cell("Guided steps.", b.steps)] }));
        rows.push(new TableRow({ cantSplit: true, children: [cell("Self-check.", b.selfcheck)] }));
        rows.push(new TableRow({ cantSplit: true, children: [cell("Answer.", b.answer)] }));
        out.push(new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          layout: TableLayoutType.FIXED,
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: P.table.accentLine },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: P.table.accentLine },
            left: { style: BorderStyle.SINGLE, size: 4, color: P.table.accentLine },
            right: { style: BorderStyle.SINGLE, size: 4, color: P.table.accentLine },
            insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: P.table.innerLine }, insideVertical: NB,
          },
          rows,
        }));
        out.push(new Paragraph({ spacing: { after: 140 }, children: [] }));
        break;
      }
      case "table": {
        tableCounter += 1;
        const widths = b.widths || b.headers.map(() => Math.floor(100 / b.headers.length));
        const headerRow = new TableRow({
          tableHeader: true, cantSplit: true,
          children: b.headers.map((h, i) => new TableCell({
            width: { size: widths[i], type: WidthType.PERCENTAGE },
            shading: { type: ShadingType.CLEAR, fill: P.table.headerBg },
            margins: { top: 80, bottom: 80, left: 110, right: 110 },
            children: [new Paragraph({ spacing: { line: 280, after: 0 }, children: [new TextRun({ text: safeText(h), bold: true, size: 20, color: P.table.headerText, font: FONT_HEAD })] })],
          })),
        });
        const dataRows = b.rows.map((r, ri) => new TableRow({
          cantSplit: true,
          children: r.map((c, i) => new TableCell({
            width: { size: widths[i], type: WidthType.PERCENTAGE },
            shading: ri % 2 === 1 ? { type: ShadingType.CLEAR, fill: P.table.surface } : undefined,
            margins: { top: 70, bottom: 70, left: 110, right: 110 },
            children: [new Paragraph({ spacing: { line: 280, after: 0 }, children: inlineRuns(safeText(c, "\u2014"), { size: 20 }) })],
          })),
        }));
        out.push(new Paragraph({
          keepNext: true, spacing: { before: 160, after: 80, line: 312 },
          children: [new TextRun({ text: b.caption, bold: true, size: 20, color: "444444", font: FONT_HEAD })],
        }));
        out.push(new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          layout: TableLayoutType.FIXED,
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: P.table.accentLine },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: P.table.accentLine },
            left: NB, right: NB,
            insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: P.table.innerLine },
            insideVertical: NB,
          },
          rows: [headerRow, ...dataRows],
        }));
        out.push(new Paragraph({ spacing: { after: 140 }, children: [] }));
        break;
      }
      case "figure": {
        const file = path.join(ASSETS, b.src);
        if (!fs.existsSync(file)) { throw new Error("missing figure: " + b.src); }
        const buf = fs.readFileSync(file);
        const dims = pngSize(buf);
        const displayWidth = b.width || 460;
        const displayHeight = Math.round(displayWidth * (dims.height / dims.width));
        out.push(new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { before: 160, after: 60 },
          children: [new ImageRun({ data: buf, transformation: { width: displayWidth, height: displayHeight }, type: "png" })],
        }));
        out.push(new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { after: 180, line: 280 },
          children: [new TextRun({ text: b.caption, italics: true, size: 19, color: "555555", font: FONT_BODY })],
        }));
        figureCounter += 1;
        break;
      }
      default:
        throw new Error("unknown block type: " + b.type);
    }
  }
  return out;
}

function collectNumbering(blocksList) {
  const refs = [];
  for (const blocks of blocksList) {
    for (const b of blocks) if (b.type === "list" && b.ordered) refs.push("placeholder");
  }
  return refs.length;
}

// ---------------------------------------------------------------- assembly
function buildDoc(config) {
  const P = PALETTES[config.paletteKey];
  tableCounter = 0; figureCounter = 0; listCounter = 0;
  const numberingRefs = [];
  const allBlocks = config.blocks;
  // count ordered lists for numbering config
  let orderedCount = 0;
  for (const blocks of allBlocks) for (const b of blocks) if (b.type === "list" && b.ordered) orderedCount += 1;
  const numberingConfig = [];
  for (let i = 1; i <= orderedCount; i++) {
    numberingConfig.push({
      reference: `ol-${i}`,
      levels: [{
        level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } },
      }],
    });
  }

  const coverKids = config.coverRecipe === "R2" ? buildCoverR2({ ...config.front, palette: P }) : buildCoverR1({ ...config.front, palette: P });

  // front matter: abstract + TOC
  const frontKids = [];
  frontKids.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { before: 240, after: 240 },
    children: [new TextRun({ text: "Abstract", bold: true, size: 30, color: P.primary, font: FONT_HEAD })],
  }));
  for (const p of config.front.abstract) frontKids.push(bodyPara(p));
  frontKids.push(new Paragraph({
    spacing: { before: 300, after: 60 },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.table.innerLine, space: 8 } },
    children: [],
  }));
  frontKids.push(new Paragraph({
    spacing: { after: 120, line: 300 },
    children: [
      new TextRun({ text: "About this edition.  ", bold: true, size: 22, color: "444444", font: FONT_HEAD }),
      new TextRun({ text: "This is the Draft Edition of a free and open-source curriculum. Text and figures are licensed CC BY-SA 4.0; accompanying code is MIT-licensed; third-party packages are listed in THIRD_PARTY_NOTICES.md. All case-study material (Merlion Pay Pte. Ltd.) is illustrative sample data. Header and footer of every page carry the Draft Edition marker; the content itself is complete.", size: 22, color: "444444", font: FONT_BODY }),
    ],
  }));
  frontKids.push(new Paragraph({
    pageBreakBefore: true,
    alignment: AlignmentType.CENTER, spacing: { before: 360, after: 240 },
    children: [new TextRun({ text: "Table of Contents", bold: true, size: 30, color: P.primary, font: FONT_HEAD })],
  }));
  frontKids.push(new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2" }));
  frontKids.push(new Paragraph({
    spacing: { before: 200 },
    children: [new TextRun({ text: "Note: This Table of Contents is generated via field codes. To ensure page number accuracy after editing, please right-click the TOC and select \u201cUpdate Field.\u201d", italics: true, size: 18, color: "888888", font: FONT_BODY })],
  }));

  // body
  const bodyKids = [];
  let first = true;
  for (const blocks of allBlocks) {
    const rendered = renderBlocks(blocks, P, { numbering: numberingRefs, firstH1NoBreak: first });
    bodyKids.push(...rendered);
    first = false;
  }

  const runningHeader = new Header({
    children: [new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: TableLayoutType.FIXED,
      borders: allNoBorders,
      rows: [new TableRow({
        children: [
          new TableCell({
            width: { size: 70, type: WidthType.PERCENTAGE }, borders: noBorders,
            margins: { top: 0, bottom: 40, left: 0, right: 0 },
            children: [new Paragraph({
              spacing: { after: 0, line: 240 },
              children: [new TextRun({ text: config.front.title, size: 17, color: "8A8A8A", font: FONT_BODY })],
            })],
          }),
          new TableCell({
            width: { size: 30, type: WidthType.PERCENTAGE }, borders: noBorders,
            margins: { top: 0, bottom: 40, left: 0, right: 0 },
            children: [new Paragraph({
              alignment: AlignmentType.RIGHT, spacing: { after: 0, line: 240 },
              children: [new TextRun({ text: "DRAFT EDITION", size: 16, bold: true, color: P.accent, font: { ascii: "Arial" }, characterSpacing: 20 })],
            })],
          }),
        ],
      })],
    })],
  });

  const pageFooter = () => new Footer({
    children: [new Paragraph({
      alignment: AlignmentType.CENTER, spacing: { before: 60 },
      border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.table.innerLine, space: 6 } },
      children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "8A8A8A", font: FONT_BODY })],
    })],
  });

  const pgSize = { width: 11906, height: 16838 };
  const pgMargin = { top: 1440, bottom: 1440, left: 1701, right: 1417 };

  const doc = new Document({
    creator: "Sean Wong — TTX Forge Academy",
    title: config.front.title,
    description: config.front.subtitle,
    styles: {
      default: {
        document: {
          run: { font: FONT_BODY, size: 24, color: "000000" },
          paragraph: { spacing: { line: 312 } },
        },
        heading1: {
          run: { font: FONT_HEAD, size: 32, bold: true, color: P.primary },
          paragraph: { spacing: { before: 360, after: 160, line: 312 }, outlineLevel: 0 },
        },
        heading2: {
          run: { font: FONT_HEAD, size: 28, bold: true, color: P.primary },
          paragraph: { spacing: { before: 240, after: 120, line: 312 }, outlineLevel: 1 },
        },
        heading3: {
          run: { font: FONT_HEAD, size: 26, bold: true, color: P.primary },
          paragraph: { spacing: { before: 200, after: 100, line: 312 }, outlineLevel: 2 },
        },
      },
    },
    numbering: { config: numberingConfig },
    sections: [
      { // cover
        properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
        children: coverKids,
      },
      { // front matter — Roman numerals
        properties: {
          type: SectionType.NEXT_PAGE,
          page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } },
        },
        headers: { default: runningHeader },
        footers: { default: pageFooter() },
        children: frontKids,
      },
      { // body — Arabic, restart at 1
        properties: {
          type: SectionType.NEXT_PAGE,
          page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } },
        },
        headers: { default: runningHeader },
        footers: { default: pageFooter() },
        children: bodyKids,
      },
    ],
  });

  return Packer.toBuffer(doc).then((buf) => {
    fs.mkdirSync(OUTDIR, { recursive: true });
    const file = path.join(OUTDIR, config.outName + ".docx");
    fs.writeFileSync(file, buf);
    console.log("WROTE", file, buf.length, "bytes | tables:", tableCounter, "| figures:", figureCounter);
  });
}

const mainBook = { front: CONTENT.FRONT, paletteKey: "CM-2", coverRecipe: "R2", outName: "main-book",
  blocks: [CONTENT.CH1, CONTENT.CH2, M2.CH3, M2.CH4, M2.CH5, M3.CH6, M3.CH7, M3.CH8, M3.APPENDICES] };
const workbook = { front: WB.WFRONT, paletteKey: "WM-1", coverRecipe: "R1", outName: "companion-workbook",
  blocks: [WB.W1, WB.W2, WB.W3, WB.W4, WB.W5, WB.W6, WB.W7, WB.W8] };
const trainer = { front: GD.TFRONT, paletteKey: "WM-1", coverRecipe: "R1", outName: "trainer-guide", blocks: [GD.TRAINER] };
const student = { front: GD.SFRONT, paletteKey: "WM-1", coverRecipe: "R1", outName: "student-guide", blocks: [GD.STUDENT] };

const which = process.argv[3] || "all";
const jobs = which === "all" ? [mainBook, workbook, trainer, student] : [eval(which)];
jobs.reduce((p, j) => p.then(() => buildDoc(j)), Promise.resolve()).then(() => console.log("DONE"));
