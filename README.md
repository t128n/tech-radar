# Tech Radar

A single-page tech radar: one SVG, four quadrants, four rings, clickable dots.
Built with Astro, no client framework, no chart library — the geometry is computed
at build time and the page ships a few kilobytes of JavaScript.

## What it does differently

- **One page, no scroll on desktop.** The radar is sized to the viewport instead
  of scrolling under an endless legend.
- **Labels instead of numbers.** Names sit next to their dot where there is room;
  the rest show on hover, focus or search.
- **Clickable dots.** Each dot opens a detail panel with note, link, ring,
  quadrant and movement. Deep-linkable: `#postgresql`.
- **Search and ring filters.** Filtering dims everything that does not match.
- **Full index.** A dialog lists every entry by quadrant and ring.
- **Keyboard and screen reader friendly.** Dots are real links, `/` focuses
  search, `Esc` clears.
- **Dark mode, reduced motion.**

## Run it

```bash
bun install
bun run dev      # http://localhost:4321/tech-radar/
bun run test     # layout and data guarantees
bun run build    # static output in dist/
```

## Edit the radar

Everything lives in [`src/data/radar.ts`](src/data/radar.ts):

```ts
{
  name: "PostgreSQL",
  quadrant: "infrastructure", // must match a quadrant id
  ring: "adopt",              // must match a ring id
  url: "https://www.postgresql.org", // optional, http(s) only
  note: "Default database.",  // optional, max 220 characters
  moved: "up",                // optional: "up" | "down"
  since: "2024.06",           // optional, first edition
}
```

Rules the build enforces (`bun run test`, and the page refuses to build):

- exactly 4 rings, innermost first, and 4 quadrants, one per corner
- unique entry names
- known ring and quadrant ids
- `http(s)` URLs only

Placement is deterministic: the same name keeps its spot between builds, and dots
are pushed apart so they never overlap. `moved` draws the little triangle.

## Deploy to GitHub Pages

`astro.config.mjs` already points at `https://t128n.github.io/tech-radar`
(`base: "/tech-radar"`). Override with `SITE_URL` and `BASE_PATH=/` for a custom
domain.

Push to `main`: `.github/workflows/deploy.yml` builds and publishes `dist/`.

## Structure

- `src/lib/layout.ts` — ring and quadrant geometry, dot placement, label collision
- `src/lib/radar-data.ts` — types, slug, validation
- `src/components/Radar.astro` — the SVG
- `src/scripts/radar.ts` — selection, filters, search, index dialog
- `src/pages/index.astro` — page shell and styles
