import type { Ring } from "#/lib/radar-data"

/** Innermost ring first. */
export const rings = [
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
] as const satisfies readonly Ring[]

export type RingId = (typeof rings)[number]["id"]
