// Copies dist/index.html → dist/404.html so GitHub Pages serves the SPA shell on deep links.
import { copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");
const src = join(dist, "index.html");
const dst = join(dist, "404.html");
if (!existsSync(src)) {
  console.error("copy-404: dist/index.html not found — run the build first");
  process.exit(1);
}
copyFileSync(src, dst);
console.log("copy-404: wrote", dst);
