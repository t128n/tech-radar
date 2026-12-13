# t128n's tech radar

My tech radar, as a static page: four quadrants, four rings, one numbered blip per entry.

## Run it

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
- `issue`: GitHub issue that last added/moved/updated it (set by automation); clicking the entry opens that issue instead of the detail dialog

`validateRadar` rejects a radar unless it has:

- exactly four rings, innermost first
- exactly four quadrants, one per corner, with no duplicate ids
- unique entry names
- known ring and quadrant ids
- `http(s)` URLs only
- notes of 220 characters or fewer

The page calls `validateRadar` while building, so a broken entry fails the build instead of shipping.

## Propose a change (GitOps)

Radar state lives in `src/data/` on `main`. Change it by proposal, not by direct edit:

1. Open a "Radar change" issue (title prefilled `radar: ` — complete it): URL, action (add/move/update/remove), name, quadrant/ring as applicable, note, and rationale. The rationale is the decision record.
2. A maintainer adds the `radar-approved` label. `.github/workflows/radar-pr.yml` reconciles the issue into a PR on branch `radar/<issue>` — pure logic in `src/lib/radar-intent.ts`, I/O in `.github/scripts/apply.ts`. Invalid requests get an error comment, no PR.
3. The workflow runs `bun run test` + `bun run build` before pushing (PRs made with `GITHUB_TOKEN` don't trigger `ci.yml`, so validation happens in-job). Review and merge the PR; merging closes the issue and the deploy workflow publishes.
4. Editing the issue afterwards regenerates the PR from `main`. Once merged, re-runs are no-ops.

`add` sets `change: "new"` and `since` to the current edition; `move` derives `change: "up"/"down"` from ring order (preserving `"new"` within the same edition). Every applied change stamps `issue` with the proposing issue number — on the published page, clicking such an entry opens that issue (the papertrail); entries without one open the detail dialog as before.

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
