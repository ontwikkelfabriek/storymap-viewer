import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { MENU_CONFIGS } from "./src/data/menus";

// GitHub Pages serves this site under /storymap-viewer/.
// Menu addresses like /storymap-viewer/vuurtoren must answer 200 (a 404
// status makes some browsers and embeds show an error), so write a real
// <menu>/index.html for every menu. 404.html stays as a fallback.
function menuPages(): Plugin {
  return {
    name: "menu-pages",
    apply: "build",
    closeBundle() {
      const out = path.resolve(import.meta.dirname, "dist");
      const index = path.join(out, "index.html");
      for (const id of Object.keys(MENU_CONFIGS)) {
        mkdirSync(path.join(out, id), { recursive: true });
        copyFileSync(index, path.join(out, id, "index.html"));
      }
      copyFileSync(index, path.join(out, "404.html"));
    },
  };
}

export default defineConfig({
  base: process.env.BASE_PATH ?? "/storymap-viewer/",
  plugins: [react(), tailwindcss(), menuPages()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
});
