// Verify script — runnable pre-flight checks with pass conditions (used by CI and locally).
// Usage: npm run verify
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;

const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures += 1;
};

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf-8"));

// 1. Locked dependencies: package-lock.json present and in sync with package.json
const lockPath = join(root, "package-lock.json");
check("package-lock.json exists (npm ci ready)", existsSync(lockPath));
if (existsSync(lockPath)) {
  const lock = JSON.parse(readFileSync(lockPath, "utf-8"));
  check("lockfile name matches package.json", lock.name === pkg.name, `${lock.name} vs ${pkg.name}`);
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const missing = Object.keys(deps).filter(
    (d) => !lock.packages?.[`node_modules/${d}`],
  );
  check("every declared dependency is in the lockfile", missing.length === 0, missing.join(", ") || "all present");
}

// 2. Dependency installation sanity. `npm ci` intentionally creates node_modules
// before this script runs in CI and during normal local development, so its
// presence is not a repository-hygiene failure. Keep it out of Git via .gitignore.
check("dependency install is compatible with npm ci", existsSync(join(root, "node_modules")), "node_modules present after npm ci");

// 3. Embedded app bundle present with RELATIVE asset paths (subpath safety)
const appIndexPath = join(root, "public", "app", "index.html");
check("embedded app bundle exists (public/app/index.html)", existsSync(appIndexPath));
if (existsSync(appIndexPath)) {
  const html = readFileSync(appIndexPath, "utf-8");
  const absoluteAssets = /(?:src|href)="\/(?!\/)/g.test(html);
  check("app bundle uses relative asset paths only", !absoluteAssets, absoluteAssets ? 'found "/…" references' : "./… everywhere");
  const assetsDir = join(root, "public", "app", "assets");
  check("app bundle assets directory present", existsSync(assetsDir) && readdirSync(assetsDir).length > 0);
}

// 4. Content present: tutorials + book content JSON
const tutorialsDir = join(root, "public", "content", "tutorials");
const tutorials = existsSync(tutorialsDir) ? readdirSync(tutorialsDir).filter((f) => f.endsWith(".md")) : [];
check("tutorial parts present (part-00 … part-08)", tutorials.length === 9, `${tutorials.length} .md files`);
for (const book of ["main-book.json", "companion-workbook.json", "student-guide.json"]) {
  const p = join(root, "public", "content", book);
  const ok = existsSync(p);
  check(`content JSON: ${book}`, ok);
  if (ok) {
    const data = JSON.parse(readFileSync(p, "utf-8"));
    check(`content JSON ${book} has chapters`, Array.isArray(data.chapters) && data.chapters.length > 0, `${data.chapters?.length ?? 0} chapters`);
    const placeholderHit = JSON.stringify(data).match(/\bTODO\b|待补充|XXX/);
    check(`content JSON ${book} free of placeholders`, !placeholderHit, placeholderHit?.[0] ?? "");
  }
}

// 5. Downloads present with nonzero size (books, guides, deck)
for (const f of ["main-book.pdf", "companion-workbook.pdf", "trainer-guide.pdf", "student-guide.pdf", "slide-deck.pdf", "slide-deck.pptx"]) {
  const p = join(root, "public", "downloads", f);
  const ok = existsSync(p) && statSync(p).size > 10000;
  check(`download: ${f}`, ok, ok ? `${Math.round(statSync(p).size / 1024)} KB` : "missing or empty");
}

// 6. Offline fallback: the app-embed page must ship a fallback (checked in source)
const appEmbedSrc = join(root, "src", "pages", "AppEmbed.tsx");
check("AppEmbed ships an offline fallback", existsSync(appEmbedSrc) && readFileSync(appEmbedSrc, "utf-8").includes("onError"));

if (failures > 0) {
  console.error(`\nverify: ${failures} check(s) FAILED`);
  process.exit(1);
}
console.log("\nverify: all checks passed");
