export type Corner = "tl" | "tr" | "br" | "bl"

export interface RingBand {
  /** Inner edge, 0..1 of the radar radius. */
  from: number
  /** Outer edge, 0..1 of the radar radius. */
  to: number
}

export interface DotSeed {
  key: string
  name: string
  /** 0 = innermost ring. */
  ringIndex: number
  corner: Corner
}

export interface PlacedDot extends DotSeed {
  x: number
  y: number
  /** Distance from the centre, in viewBox units. */
  radius: number
  /** Degrees, maths convention: 0 = right, 90 = up. */
  angle: number
}

export interface LabelBox {
  x: number
  y: number
  width: number
  height: number
  anchor: "start" | "middle" | "end"
}

export interface LayoutOptions {
  size?: number
  radius?: number
  dotRadius?: number
  /** Minimum space between two dot edges, in viewBox units. */
  gap?: number
  bands?: RingBand[]
  /** Space kept free at both ends of a quadrant's arc, in degrees. */
  arcPadding?: number
  /** Relaxation passes; more passes, more even spacing. */
  iterations?: number
}

const DEFAULTS = {
  size: 900,
  radius: 320,
  dotRadius: 7.5,
  gap: 6,
  bands: [
    { from: 0.04, to: 0.4 },
    { from: 0.4, to: 0.66 },
    { from: 0.66, to: 0.85 },
    { from: 0.85, to: 0.98 },
  ],
  arcPadding: 3,
  iterations: 120,
} satisfies Required<LayoutOptions>

/** Outer edge of each ring as a share of the radar radius. Innermost first. */
export const RING_EDGES = [0.4, 0.66, 0.85, 0.98] as const

/** Quadrant arcs, clockwise from the top-right, each 90 degrees wide. */
export const ARCS: Record<Corner, readonly [number, number]> = {
  tr: [3, 87],
  tl: [93, 177],
  br: [273, 357],
  bl: [183, 267],
}

export function position(
  radius: number,
  angleDeg: number,
  centre = DEFAULTS.size / 2,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180
  return { x: centre + radius * Math.cos(rad), y: centre - radius * Math.sin(rad) }
}

function normaliseAngle(deg: number): number {
  return ((deg % 360) + 360) % 360
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

/** Stable hash so every build places the same entry in the same spot. */
function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function random(seed: string): () => number {
  let a = hash(seed)
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function placeDots(seeds: DotSeed[], options: LayoutOptions = {}): PlacedDot[] {
  const opts = { ...DEFAULTS, ...options }
  const centre = opts.size / 2
  const bands = opts.bands
  const seedsBySlot = new Map<string, DotSeed[]>()

  for (const seed of seeds) {
    const slot = `${seed.corner}:${seed.ringIndex}`
    const list = seedsBySlot.get(slot)
    if (list) list.push(seed)
    else seedsBySlot.set(slot, [seed])
  }

  const dots: PlacedDot[] = []
  const edgeInset = (opts.dotRadius * 2 + opts.gap) / 2
  const lastRing = bands.length - 1
  const limits = (ringIndex: number) => {
    const band = bands[ringIndex] ?? bands[lastRing]!
    return {
      min: band.from * opts.radius + (ringIndex === 0 ? 0 : edgeInset),
      max: band.to * opts.radius + (ringIndex === lastRing ? 0 : -edgeInset),
    }
  }
  const slots = [...seedsBySlot.entries()].sort(([a], [b]) => a.localeCompare(b))
  for (const [, list] of slots) {
    const sorted = [...list].sort((a, b) => a.key.localeCompare(b.key))
    const first = sorted[0]
    if (!first) continue
    const [arcStart, arcEnd] = ARCS[first.corner]
    const pad = Math.min(opts.arcPadding, (arcEnd - arcStart) / 2)
    const usable = arcEnd - arcStart - pad * 2
    const count = sorted.length

    sorted.forEach((seed, index) => {
      const t = count === 1 ? 0.5 : index / (count - 1)
      const spacing = count > 1 ? usable / (count - 1) : 0
      // Stagger and jitter the angle so rings do not line up as spokes.
      const stagger =
        (seed.ringIndex % 2 === 0 ? 0 : spacing / 2) +
        (random(`${seed.key}:angle`)() - 0.5) * spacing * 0.55
      const angle = clamp(arcStart + pad + usable * t + stagger, arcStart + pad, arcEnd - pad)
      const { min, max } = limits(seed.ringIndex)
      const jitter = random(seed.key)() * 2 - 1
      const radius = min + (max - min) / 2 + (jitter * (max - min)) / 3
      const point = position(radius, angle, centre)
      dots.push({ ...seed, x: point.x, y: point.y, radius, angle })
    })
  }

  // Push overlapping dots apart, then pull them back inside their band and arc.
  const minDistance = opts.dotRadius * 2 + opts.gap
  for (let pass = 0; pass < opts.iterations; pass += 1) {
    let moved = false
    for (let i = 0; i < dots.length; i += 1) {
      for (let j = i + 1; j < dots.length; j += 1) {
        const a = dots[i]!
        const b = dots[j]!
        let dx = b.x - a.x
        let dy = b.y - a.y
        let distance = Math.hypot(dx, dy)
        if (distance >= minDistance) continue
        if (distance === 0) {
          dx = random(`${a.key}|${b.key}`)() - 0.5
          dy = random(`${b.key}|${a.key}`)() - 0.5
          distance = Math.hypot(dx, dy) || 1
        }
        const push = (minDistance - distance) / 2 + 0.01
        const ux = (dx / distance) * push
        const uy = (dy / distance) * push
        a.x -= ux
        a.y -= uy
        b.x += ux
        b.y += uy
        moved = true
      }
    }

    for (const dot of dots) {
      const { min, max } = limits(dot.ringIndex)
      const [arcStart, arcEnd] = ARCS[dot.corner]
      const pad = Math.min(opts.arcPadding, (arcEnd - arcStart) / 2)
      const dx = dot.x - centre
      const dy = centre - dot.y
      const radius = clamp(Math.hypot(dx, dy), min, max)
      const angle = clamp(
        normaliseAngle((Math.atan2(dy, dx) * 180) / Math.PI),
        arcStart + pad,
        arcEnd - pad,
      )
      const point = position(radius, angle, centre)
      dot.x = point.x
      dot.y = point.y
      dot.radius = radius
      dot.angle = angle
    }
    if (!moved) break
  }

  return dots
}

const CHAR_WIDTH = 8.2
const LABEL_HEIGHT = 16

export function estimateLabelWidth(name: string, charWidth = CHAR_WIDTH): number {
  return Math.max(18, name.length * charWidth)
}

function overlaps(a: LabelBox, b: { x: number; y: number; width: number; height: number }): boolean {
  return (
    a.x < b.x + b.width &&
    b.x < a.x + a.width &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  )
}

function labelCandidates(
  dot: PlacedDot,
  dotRadius: number,
  width: number,
  height: number,
): LabelBox[] {
  const gap = dotRadius + 4
  const line = 4 // baseline alignment for the label's cap height
  const x = dot.x
  const y = dot.y
  return [
    { x: x + gap, y: y - height / 2 + line / 2, width, height, anchor: "start" },
    { x: x - gap - width, y: y - height / 2 + line / 2, width, height, anchor: "start" },
    { x: x - width / 2, y: y - gap - height, width, height, anchor: "start" },
    { x: x - width / 2, y: y + gap + 2, width, height, anchor: "start" },
    { x: x + gap * 0.8, y: y - gap * 0.8 - height, width, height, anchor: "start" },
    { x: x + gap * 0.8, y: y + gap * 0.8 + 2, width, height, anchor: "start" },
    { x: x - gap * 0.8 - width, y: y - gap * 0.8 - height, width, height, anchor: "start" },
    { x: x - gap * 0.8 - width, y: y + gap * 0.8 + 2, width, height, anchor: "start" },
  ]
}

/**
 * Greedy label placement: every dot gets a fixed label box when there is room,
 * otherwise `null` and the label only shows while the dot is active.
 */
export function placeLabels(
  dots: PlacedDot[],
  options: {
    size?: number
    dotRadius?: number
    charWidth?: number
    labelHeight?: number
  } = {},
): Map<string, LabelBox> {
  const size = options.size ?? DEFAULTS.size
  const dotRadius = options.dotRadius ?? DEFAULTS.dotRadius
  const charWidth = options.charWidth ?? CHAR_WIDTH
  const labelHeight = options.labelHeight ?? LABEL_HEIGHT
  const placed = new Map<string, LabelBox>()
  const obstacles = dots.map((dot) => ({
    x: dot.x - dotRadius - 1,
    y: dot.y - dotRadius - 1,
    width: dotRadius * 2 + 2,
    height: dotRadius * 2 + 2,
  }))
  const ordered = [...dots].sort((a, b) => {
    // Outer rings first: they sit in emptier space.
    if (a.ringIndex !== b.ringIndex) return b.ringIndex - a.ringIndex
    return a.key.localeCompare(b.key)
  })

  for (const dot of ordered) {
    const width = estimateLabelWidth(dot.name, charWidth)
    const candidate = labelCandidates(dot, dotRadius, width, labelHeight).find((box) => {
      if (box.x < 6 || box.y < 6 || box.x + box.width > size - 6 || box.y + box.height > size - 6) {
        return false
      }
      return !obstacles.some((obstacle) => overlaps(box, obstacle))
    })
    if (candidate) {
      placed.set(dot.key, candidate)
      obstacles.push(candidate)
    }
  }

  if (placed.size < dots.length) {
    // Labels without room show on hover instead; kept silent on purpose.
  }

  return placed
}
