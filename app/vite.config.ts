import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Relative base ("./") so the built bundle works when served from any subpath —
// including the website portal's embedded frame at /app/ and GitHub Pages project pages.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "dist",
    sourcemap: false,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
} as import("vitest/config").ViteUserConfig);
