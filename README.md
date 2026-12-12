# Tech Radar

A tech radar on one page: four quadrants, four rings, one numbered blip per entry. A directory beside each quadrant lists its entries by ring, and hover or focus ties a row to its blip. Click either to open the note, URL and movement. Search opens on `/` or `Cmd/Ctrl+K`, and every entry has a deep link such as `#postgresql`.

## Run it

Install dependencies, then start the dev server and open the URL it prints:

```bash
bun install
bun run dev
```

`bun run test` checks numbering, layout and data. `bun run build` writes the static site to `dist/`.

## Edit the radar

Content is one module per concern in `src/data/`:

- `meta.ts` — title, edition, intro
- `rings.ts` — the four rings, innermost first
- `quadrants.ts` — the four quadrants and their corners
- `entries/languages.ts`, `entries/frameworks.ts`, `entries/infrastructure.ts`, `entries/tooling.ts` — one file per quadrant
- `index.ts` — composition root, no content

Each quadrant file calls `entriesFor(quadrant, [...])`, so the quadrant is stated once and a ring typo fails the type check:

```ts
import { entriesFor } from "#/data/entries/define"

export const infrastructure = entriesFor("infrastructure", [
  {
    name: "PostgreSQL",
    ring: "trial",
    url: "https://www.postgresql.org",
    note: "Default database.",
    change: "up",
    since: "2026.12",
  },
])
```

An entry has these fields:

- `name`: unique across the radar, compared by slug
- `ring`: must match a ring id
- `url`: `http(s)` only
- `note`: up to 220 characters
- `change`: `"up"`, `"down"` or `"new"`; picks the blip shape
- `since`: first edition the entry appeared in

`validateRadar` rejects a radar unless it has:

- exactly four rings, innermost first
- exactly four quadrants, one per corner, with no duplicate ids
- unique entry names
- known ring and quadrant ids
- `http(s)` URLs only
- notes of 220 characters or fewer

The page calls `validateRadar` while building, so a broken entry fails the build instead of shipping.

## Numbering and placement

Ids follow quadrant reading order (top-left, top-right, bottom-left, bottom-right), then ring (Adopt, Trial, Assess, Hold), then name. Blips are circles; `change` swaps in an up triangle for moved in, a down triangle for moved out and a diamond for new.

Placement is deterministic: the same name keeps its spot between builds, and dots are pushed apart so they never overlap. The layout and numbering tests run on 80 entries.

## Deploy to GitHub Pages

The build publishes to `https://t128n.github.io/tech-radar`, with `base: "/tech-radar"`. Set `SITE_URL` for another origin and `BASE_PATH=/` for a custom domain.

Push to `main` and `.github/workflows/deploy.yml` builds and publishes `dist/`.

## Files

- `src/lib/numbering.ts` — sequential ids in reading order
- `src/lib/layout.ts` — ring and quadrant geometry, deterministic dot placement
- `src/lib/radar-data.ts` — types, slug, validation
- `src/components/Radar.astro` — the numbered blips
- `src/components/Directory.astro` — one quadrant's flanking directory
- `src/scripts/radar.ts` — highlight, detail dialog, search, deep links
- `src/pages/index.astro` — page shell, styles, print sheet
- `src/data/` — content and the composition root

`#/*` resolves to `src/*` in `package.json`, `tsconfig.json`, `astro.config.mjs` and `vitest.config.ts`.

## Print

A print stylesheet forces a light A4 landscape sheet, even from dark mode: title, directories, radar, and a "How to read" note with the ring meanings. The note stays hidden on screen.
