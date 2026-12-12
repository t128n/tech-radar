# Tech Radar

A single-page tech radar: one SVG, four quadrants, four rings, numbered blips.
Built with Astro, no client framework, no chart library — the geometry is computed
at build time and the page ships a few kilobytes of JavaScript.

## What it does differently

- **One plane, no chrome.** A title block, the diagram and four borderless
  directories share one page. There is no header, toolbar, filter row or
  permanent detail card; at rest it reads like a printed diagram.
- **Numbers instead of on-plot labels.** Every entry has a sequential id, and the
  directories beside the diagram list `12. Name` by quadrant and ring. The plot
  carries numerals only, so labels can never collide or go missing.
- **Directories beside their quadrants.** Languages top-left, frameworks
  top-right, infrastructure bottom-left and tooling bottom-right, each split into
  Adopt/Trial and Assess/Hold columns.
- **Three-state blips.** A circle is unchanged, an up triangle moved in, a down
  triangle moved out and a diamond new. The key sits in the title block.
- **Progressive disclosure.** Hover or focus a directory row to underline its name
  and highlight its blip; hover a blip to underline its row and show one temporary
  name. Click either to open a transient detail dialog. Deep-linkable:
  `#postgresql`.
- **A search that stays out of the way.** `/` or `Cmd/Ctrl+K` opens a floating
  search; Enter opens the first match, Esc closes. No persistent input.
- **Editorial and flat.** Arial/Helvetica, hairline grid, large ring watermarks,
  saturated ring hues, tabular numerals, light and dark mode.
- **Print plate.** A print stylesheet forces a light A4 landscape sheet even from
  dark mode: title, directories, radar, and a hidden-on-screen "How to read" note
  with ring meanings.
- **Dark mode, reduced motion, keyboard and screen-reader friendly.**

## Run it

```bash
bun install
bun run dev      # http://localhost:4321/tech-radar/
bun run test     # layout and data guarantees
bun run build    # static output in dist/
```

## Edit the radar

Content lives in `src/data/`, one module per concern:

- `meta.ts` — title, edition, intro
- `rings.ts` — the four rings, innermost first
- `quadrants.ts` — the four quadrants
- `entries/languages.ts`, `entries/frameworks.ts`, `entries/infrastructure.ts`,
  `entries/tooling.ts` — one file per quadrant. Each uses `entriesFor(quadrant,
  [...])`, so the quadrant is stated once and a ring typo fails the type check.
- `index.ts` — composition root, no content

The 0.1 release ships with every entry list empty. Add entries to the
per-quadrant files; `bun run test` and the build validate them.

An entry looks like this:

```ts
{
  name: "PostgreSQL",
  ring: "adopt",              // must match a ring id
  url: "https://www.postgresql.org", // optional, http(s) only
  note: "Default database.",  // optional, max 220 characters
  change: "up",               // optional: "up" | "down" | "new"
  since: "2024.06",           // optional, first edition
}
```

Rules the build enforces (`bun run test`, and the page refuses to build):

- exactly 4 rings, innermost first, and 4 quadrants, one per corner
- unique entry names
- known ring and quadrant ids
- `http(s)` URLs only

Placement is deterministic: the same name keeps its spot between builds, and dots
are pushed apart so they never overlap. Ids are assigned in quadrant reading order
(top-left, top-right, bottom-left, bottom-right), then ring (Adopt, Trial, Assess,
Hold), then name. `change` chooses the blip shape: up triangle for moved in, down
triangle for moved out, diamond for new. The layout is tested with an 80-entry
seed so numbers still fit and blips do not overlap.

Internal imports use the `#/` alias for `src/` in TypeScript, Vite and Vitest.

## Deploy to GitHub Pages

`astro.config.mjs` already points at `https://t128n.github.io/tech-radar`
(`base: "/tech-radar"`). Override with `SITE_URL` and `BASE_PATH=/` for a custom
domain.

Push to `main`: `.github/workflows/deploy.yml` builds and publishes `dist/`.

## Structure

- `src/lib/layout.ts` — ring and quadrant geometry, deterministic dot placement
- `src/lib/numbering.ts` — stable entry ids in reading order
- `src/lib/radar-data.ts` — types, slug, validation
- `src/components/Radar.astro` — the numbered SVG blips
- `src/components/Directory.astro` — one quadrant's flanking directory
- `src/scripts/radar.ts` — highlight, detail dialog, search overlay, deep links
- `src/pages/index.astro` — page shell and styles
- `src/data/` — content and the radar composition root

`#/…` resolves to `src/…` in `package.json`, `tsconfig.json`, `astro.config.mjs`
and `vitest.config.ts`.
