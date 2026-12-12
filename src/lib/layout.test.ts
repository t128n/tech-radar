import { describe, expect, it } from "vitest"
import { ARCS, placeDots, placeLabels, type DotSeed } from "./layout"

const seeds: DotSeed[] = [
  { key: "a", name: "Alpha", ringIndex: 0, corner: "tr" },
  { key: "b", name: "Beta", ringIndex: 0, corner: "tr" },
  { key: "c", name: "Gamma", ringIndex: 2, corner: "tr" },
  { key: "d", name: "Delta", ringIndex: 3, corner: "tl" },
  { key: "e", name: "Epsilon", ringIndex: 1, corner: "bl" },
  { key: "f", name: "Zeta", ringIndex: 0, corner: "br" },
]

const options = { size: 900, radius: 320, dotRadius: 7.5 }

const normalise = (deg: number) => ((deg % 360) + 360) % 360

describe("placeDots", () => {
  it("keeps every dot inside its ring and quadrant", () => {
    const dots = placeDots(seeds, options)
    const bands = [
      [0.04, 0.4],
      [0.4, 0.66],
      [0.66, 0.85],
      [0.85, 0.98],
    ] as const

    for (const dot of dots) {
      const band = bands[dot.ringIndex]!
      const share = dot.radius / 320
      expect(share).toBeGreaterThanOrEqual(band[0] - 0.001)
      expect(share).toBeLessThanOrEqual(band[1] + 0.001)

      const [start, end] = ARCS[dot.corner]
      const angle = normalise(dot.angle)
      expect(angle).toBeGreaterThanOrEqual(start)
      expect(angle).toBeLessThanOrEqual(end)
    }
  })

  it("separates dots by at least their diameter", () => {
    const dots = placeDots(seeds, options)
    for (let i = 0; i < dots.length; i += 1) {
      for (let j = i + 1; j < dots.length; j += 1) {
        const a = dots[i]!
        const b = dots[j]!
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(15)
      }
    }
  })

  it("is deterministic across builds", () => {
    expect(placeDots(seeds, options)).toEqual(placeDots(seeds, options))
  })

  it("fans a dense quadrant out instead of stacking it on one radial", () => {
    const dense: DotSeed[] = Array.from({ length: 24 }, (_, index) => ({
      key: `entry-${index}`,
      name: `Entry ${index}`,
      ringIndex: index % 4,
      corner: "bl" as const,
    }))
    const dots = placeDots(dense, options)
    const angles = new Set(dots.map((dot) => Math.round(dot.angle)))
    expect(angles.size).toBeGreaterThan(18)
  })
})

describe("placeLabels", () => {
  it("never overlaps labels with each other or with dots", () => {
    const dots = placeDots(seeds, options)
    const labels = placeLabels(dots, options)
    const boxes = [...labels.values()]

    for (let i = 0; i < boxes.length; i += 1) {
      const a = boxes[i]!
      expect(a.x).toBeGreaterThanOrEqual(0)
      expect(a.y).toBeGreaterThanOrEqual(0)
      expect(a.x + a.width).toBeLessThanOrEqual(900)
      expect(a.y + a.height).toBeLessThanOrEqual(900)

      for (let j = i + 1; j < boxes.length; j += 1) {
        const b = boxes[j]!
        const overlaps =
          a.x < b.x + b.width &&
          b.x < a.x + a.width &&
          a.y < b.y + b.height &&
          b.y < a.y + a.height
        expect(overlaps).toBe(false)
      }

      for (const dot of dots) {
        const dotBox = {
          x: dot.x - 7.5,
          y: dot.y - 7.5,
          width: 15,
          height: 15,
        }
        const overlaps =
          a.x < dotBox.x + dotBox.width &&
          dotBox.x < a.x + a.width &&
          a.y < dotBox.y + dotBox.height &&
          dotBox.y < a.y + a.height
        expect(overlaps).toBe(false)
      }
    }
  })

  it("places labels for sparse radars", () => {
    const dots = placeDots(seeds, options)
    expect(placeLabels(dots, options).size).toBe(seeds.length)
  })
})
