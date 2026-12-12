import type { RadarConfig } from "../lib/radar-data"

/**
 * The whole radar lives here: rings, quadrants and entries.
 * Replace the seed entries with your own list; `npm test` validates them.
 */
export const radar: RadarConfig = {
  title: "Tech Radar",
  edition: "2026.12",
  intro: "What we build with, and what we are keeping an eye on.",

  rings: [
    {
      id: "adopt",
      label: "Adopt",
      blurb: "Proven here. Default choice for new work.",
    },
    {
      id: "trial",
      label: "Trial",
      blurb: "Worth using on a real project, with eyes open.",
    },
    {
      id: "assess",
      label: "Assess",
      blurb: "Interesting enough to prototype and read up on.",
    },
    {
      id: "hold",
      label: "Hold",
      blurb: "Do not start new work on this. Migrate away when cheap.",
    },
  ],

  quadrants: [
    {
      id: "languages",
      label: "Languages & runtimes",
      corner: "tl",
      blurb: "Languages, runtimes and the query languages we write.",
    },
    {
      id: "frameworks",
      label: "Frameworks & libraries",
      corner: "tr",
      blurb: "Frameworks, libraries and the build tools around them.",
    },
    {
      id: "infrastructure",
      label: "Data & infrastructure",
      corner: "bl",
      blurb: "Data stores, hosting and the platform underneath.",
    },
    {
      id: "tooling",
      label: "DevEx & tooling",
      corner: "br",
      blurb: "What we build, test and operate with.",
    },
  ],

  entries: [
    {
      name: "TypeScript",
      quadrant: "languages",
      ring: "adopt",
      url: "https://www.typescriptlang.org",
      note: "Default for anything that touches a browser or a long-lived codebase.",
    },
    {
      name: "Go",
      quadrant: "languages",
      ring: "adopt",
      url: "https://go.dev",
      note: "Small services, CLIs and anything that needs a single static binary.",
    },
    {
      name: "SQL",
      quadrant: "languages",
      ring: "adopt",
      note: "Reach for a query before reaching for an abstraction.",
    },
    {
      name: "Rust",
      quadrant: "languages",
      ring: "trial",
      url: "https://www.rust-lang.org",
      note: "Hot paths and tools where correctness beats iteration speed.",
      moved: "up",
    },
    {
      name: "Python",
      quadrant: "languages",
      ring: "trial",
      url: "https://www.python.org",
      note: "Data work and one-off automation. Pin the environment.",
    },
    {
      name: "Kotlin",
      quadrant: "languages",
      ring: "assess",
      url: "https://kotlinlang.org",
    },
    {
      name: "Zig",
      quadrant: "languages",
      ring: "assess",
      url: "https://ziglang.org",
      moved: "up",
    },
    {
      name: "PHP",
      quadrant: "languages",
      ring: "hold",
      url: "https://www.php.net",
      note: "Maintenance only.",
    },

    {
      name: "Svelte",
      quadrant: "frameworks",
      ring: "adopt",
      url: "https://svelte.dev",
      note: "Small runtime, plain files, good defaults.",
    },
    {
      name: "Astro",
      quadrant: "frameworks",
      ring: "trial",
      url: "https://astro.build",
      note: "Content-first sites with islands. This page uses it.",
      moved: "up",
    },
    {
      name: "React",
      quadrant: "frameworks",
      ring: "trial",
      url: "https://react.dev",
      note: "Fine where the ecosystem matters more than the runtime.",
    },
    {
      name: "Vite",
      quadrant: "frameworks",
      ring: "adopt",
      url: "https://vite.dev",
    },
    {
      name: "Htmx",
      quadrant: "frameworks",
      ring: "assess",
      url: "https://htmx.org",
    },
    {
      name: "Next.js",
      quadrant: "frameworks",
      ring: "hold",
      note: "Only with a reason and a plan for the upgrade path.",
    },

    {
      name: "Docker",
      quadrant: "infrastructure",
      ring: "adopt",
      url: "https://www.docker.com",
    },
    {
      name: "PostgreSQL",
      quadrant: "infrastructure",
      ring: "adopt",
      url: "https://www.postgresql.org",
      note: "Default database. Use more of it before adding another one.",
    },
    {
      name: "GitHub Actions",
      quadrant: "infrastructure",
      ring: "adopt",
      url: "https://github.com/features/actions",
    },
    {
      name: "Cloudflare",
      quadrant: "infrastructure",
      ring: "trial",
      url: "https://www.cloudflare.com",
      note: "Pages, Workers, DNS. Cheap edge, keep the escape hatch in mind.",
    },
    {
      name: "Kubernetes",
      quadrant: "infrastructure",
      ring: "assess",
      url: "https://kubernetes.io",
      note: "Learn it; run it only when the scale pays for it.",
    },
    {
      name: "Fly.io",
      quadrant: "infrastructure",
      ring: "trial",
      url: "https://fly.io",
    },
    {
      name: "Terraform",
      quadrant: "infrastructure",
      ring: "assess",
      url: "https://developer.hashicorp.com/terraform",
      moved: "down",
    },
    {
      name: "Heroku",
      quadrant: "infrastructure",
      ring: "hold",
      url: "https://www.heroku.com",
    },

    {
      name: "Git",
      quadrant: "tooling",
      ring: "adopt",
      url: "https://git-scm.com",
    },
    {
      name: "Neovim",
      quadrant: "tooling",
      ring: "adopt",
      url: "https://neovim.io",
    },
    {
      name: "Biome",
      quadrant: "tooling",
      ring: "adopt",
      url: "https://biomejs.dev",
      note: "One binary for lint and format. Replaces the ESLint + Prettier chain.",
    },
    {
      name: "OpenCode",
      quadrant: "tooling",
      ring: "adopt",
      url: "https://opencode.ai",
      note: "Terminal coding agent with real tools and a local transcript.",
    },
    {
      name: "Bun",
      quadrant: "languages",
      ring: "trial",
      url: "https://bun.sh",
    },
    {
      name: "Vitest",
      quadrant: "tooling",
      ring: "adopt",
      url: "https://vitest.dev",
    },
    {
      name: "Playwright",
      quadrant: "tooling",
      ring: "assess",
      url: "https://playwright.dev",
      moved: "up",
    },
    {
      name: "Jenkins",
      quadrant: "tooling",
      ring: "hold",
      note: "Legacy pipelines only.",
    },
  ],
}
