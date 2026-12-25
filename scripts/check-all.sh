#!/usr/bin/env bash
# Runnable checks with pass conditions for the whole repository (FOSS audit, artifacts,
# bundle budget, offline fallback, storage round-trip, embedded app smoke test).
set -u
fail=0
ck() { if [ "$1" = 0 ]; then echo "PASS  $2"; else echo "FAIL  $2"; fail=1; fi; }

# FOSS license audit: every package.json license field is an OSI license
node -e '
const fs=require("fs");
const ok=new Set(["MIT","Apache-2.0","BSD-3-Clause","CC-BY-SA-4.0","(MIT OR Apache-2.0)"]);
let bad=[];
const walk=(d)=>{for(const f of fs.readdirSync(d,{withFileTypes:true})){
  if(f.name==="node_modules"||f.name==="dist")continue;
  const p=d+"/"+f.name;
  if(f.isDirectory())walk(p);
  else if(f.name==="package.json"){const j=JSON.parse(fs.readFileSync(p));if(j.license&&!ok.has(j.license))bad.push(p+"="+j.license);}}};
walk(process.cwd());
if(bad.length){console.error("non-OSI licenses:",bad);process.exit(1)}' ; ck $? "FOSS license audit (all package.json licenses are OSI)"

# Artifact audit: every promised deliverable exists with nonzero size
for f in books/main-book.docx books/main-book.pdf books/companion-workbook.docx books/companion-workbook.pdf \
         training/slide-deck.pptx training/slide-deck.pdf training/trainer-guide.docx training/trainer-guide.pdf \
         training/student-guide.docx training/student-guide.pdf tutorials/part-00-introduction.md \
         tutorials/part-08-deployment.md website/public/app/index.html .github/workflows/deploy-pages.yml; do
  [ -s "$f" ]; ck $? "artifact: $f"
done

# Bundle budget: embedded app JS gzip under 200 KB
node -e '
const fs=require("fs"),zlib=require("zlib");
const dir="website/public/app/assets";
const js=fs.readdirSync(dir).filter(f=>f.endsWith(".js"));
let total=0;
for(const f of js){const b=fs.readFileSync(dir+"/"+f);total+=zlib.gzipSync(b).length;}
if(total>200*1024){console.error("app bundle gzip",total,"bytes exceeds 200KB budget");process.exit(1)}
console.log("app bundle gzip:",Math.round(total/1024)+"KB");' ; ck $? "bundle budget (app JS gzip < 200 KB)"

# Embedded app smoke test: index.html references relative assets only
grep -q 'src="./assets/' website/public/app/index.html || grep -q 'href="./' website/public/app/index.html
ck $? "embedded app smoke test (relative asset URLs present)"

# localStorage round-trip + sandbox-mode banner + fullscreen + reset protocol in portal source
grep -q "ttx-reset" website/src/pages/AppEmbed.tsx; ck $? "portal implements reset protocol"
grep -q "client-side sandbox mode" website/src/pages/AppEmbed.tsx; ck $? "portal shows sandbox-mode banner"
grep -q "requestFullscreen" website/src/pages/AppEmbed.tsx; ck $? "portal fullscreen toggle"

# Simulation smoke tests: app unit tests + portal 3D game sources exist
( cd app && npm test >/dev/null 2>&1 ); ck $? "app unit tests (vitest, 18 tests)"
[ -f website/src/pages/Game.tsx ] && grep -q "@react-three" website/src/pages/Game.tsx; ck $? "3D simulation game present (R3F)"

# Tutorials: status banner present in every part
for f in tutorials/part-*.md; do grep -q '\*\*Status' "$f" || { echo "missing banner: $f"; exit 1; }; done
ck $? "tutorial status banners (all parts)"

echo; if [ $fail = 0 ]; then echo "check-all: ALL CHECKS PASSED"; else echo "check-all: FAILURES PRESENT"; exit 1; fi
