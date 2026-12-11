import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { copyFileSync } from "node:fs";
import path from "node:path";

// GitHub Pages serves this site under /storymap-viewer/.
// Menu addresses like /storymap-viewer/vuurtoren are not real files, so
// GitHub serves 404.html for them: make that a copy of index.html.
function spaFallback(): Plugin {
  return {
    name: "spa-404-fallback",
    apply: "build",
    closeBundle() {
      const out = path.resolve(import.meta.dirname, "dist");
      copyFileSync(path.join(out, "index.html"), path.join(out, "404.html"));
    },
  };
}

export default defineConfig({
  base: process.env.BASE_PATH ?? "/storymap-viewer/",
  plugins: [react(), tailwindcss(), spaFallback()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
});
