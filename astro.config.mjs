import { fileURLToPath } from "node:url"
import { defineConfig } from "astro/config"

// GitHub Pages serves a project repo at https://<user>.github.io/<repo>/.
// Override with BASE_PATH=/ for a custom domain, SITE_URL for another origin.
const base = process.env.BASE_PATH ?? "/tech-radar"

export default defineConfig({
  site: process.env.SITE_URL ?? "https://t128n.github.io",
  base,
  output: "static",
  build: { inlineStylesheets: "auto" },
  vite: {
    resolve: {
      alias: {
        "#/": fileURLToPath(new URL("./src/", import.meta.url)),
      },
    },
  },
})
