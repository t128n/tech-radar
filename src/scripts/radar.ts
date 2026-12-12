interface EntryPayload {
  key: string
  name: string
  quadrant: string
  quadrantId: string
  ring: string
  ringId: string
  url: string | null
  note: string | null
  since: string | null
  moved: "up" | "down" | null
}

interface Payload {
  edition: string
  entries: EntryPayload[]
}

const text = (value: string | null | undefined) => value ?? ""

export function initRadar(): void {
  const dataElement = document.getElementById("radar-data")
  if (!dataElement?.textContent) return

  let payload: Payload
  try {
    payload = JSON.parse(dataElement.textContent) as Payload
  } catch {
    return
  }

  const root = document.querySelector<HTMLElement>("[data-radar-root]")
  if (!root) return

  const entries = new Map(payload.entries.map((entry) => [entry.key, entry]))
  const marks = [...document.querySelectorAll<SVGAElement>("[data-key][data-ring]")]
  const search = document.querySelector<HTMLInputElement>("#radar-search")
  const count = document.querySelector<HTMLElement>("[data-count]")
  const entryPanel = document.querySelector<HTMLElement>("[data-panel-entry]")
  const summaryPanel = document.querySelector<HTMLElement>("[data-panel-summary]")
  const panelMeta = document.querySelector<HTMLElement>("[data-panel-meta]")
  const panelName = document.querySelector<HTMLElement>("[data-panel-name]")
  const panelNote = document.querySelector<HTMLElement>("[data-panel-note]")
  const panelLink = document.querySelector<HTMLAnchorElement>("[data-panel-link]")
  const panelSince = document.querySelector<HTMLElement>("[data-panel-since]")
  const panelMoved = document.querySelector<HTMLElement>("[data-panel-moved]")
  const panelQuadrant = document.querySelector<HTMLElement>("[data-panel-quadrant]")
  const chips = [...document.querySelectorAll<HTMLButtonElement>("[data-ring-filter]")]
  const indexDialog = document.querySelector<HTMLDialogElement>("#index-dialog")

  const hiddenRings = new Set<string>()
  let query = ""
  let selected: string | null = null

  const matches = (entry: EntryPayload): boolean => {
    if (hiddenRings.has(entry.ringId)) return false
    if (!query) return true
    const haystack = `${entry.name} ${entry.ring} ${entry.quadrant} ${text(entry.note)}`.toLowerCase()
    return haystack.includes(query)
  }

  const applyFilters = (): void => {
    let visible = 0
    for (const mark of marks) {
      const key = mark.dataset.key ?? ""
      const entry = entries.get(key)
      const hit = entry ? matches(entry) : false
      mark.classList.toggle("is-match", hit)
      if (hit) visible += 1
    }
    root.classList.toggle("is-filtering", query !== "" || hiddenRings.size > 0)
    if (count) {
      count.textContent =
        query !== "" || hiddenRings.size > 0
          ? `${visible} of ${payload.entries.length}`
          : `${payload.entries.length} entries`
    }
  }

  const render = (key: string | null): void => {
    selected = key
    for (const mark of marks) {
      mark.classList.toggle("is-selected", mark.dataset.key === key)
    }

    const entry = key ? entries.get(key) : undefined
    const hasEntry = Boolean(entry)

    if (entryPanel) entryPanel.hidden = !hasEntry
    if (summaryPanel) summaryPanel.hidden = hasEntry
    if (!entry) return

    if (panelMeta) panelMeta.textContent = `${entry.quadrant} · ${entry.ring}`
    if (panelName) panelName.textContent = entry.name
    if (panelNote) {
      panelNote.textContent = text(entry.note)
      panelNote.hidden = !entry.note
    }
    const sinceRow = document.querySelector<HTMLElement>('[data-fact="since"]')
    const movedRow = document.querySelector<HTMLElement>('[data-fact="moved"]')
    if (panelSince) panelSince.textContent = text(entry.since)
    if (sinceRow) sinceRow.hidden = !entry.since
    if (panelMoved) {
      panelMoved.textContent = entry.moved === "up" ? "up" : entry.moved === "down" ? "down" : ""
    }
    if (movedRow) movedRow.hidden = !entry.moved
    if (panelQuadrant) panelQuadrant.textContent = entry.quadrant
    if (panelLink) {
      if (entry.url) {
        panelLink.href = entry.url
        panelLink.hidden = false
        panelLink.textContent = new URL(entry.url).host.replace(/^www\./, "")
      } else {
        panelLink.removeAttribute("href")
        panelLink.hidden = true
      }
    }
  }

  const setHash = (key: string | null): void => {
    const next = key ? `#${key}` : `${location.pathname}${location.search}`
    history.replaceState(null, "", next)
  }

  const select = (key: string | null, options: { hash?: boolean } = {}): void => {
    render(key)
    if (options.hash !== false) setHash(key)
  }

  for (const mark of marks) {
    const key = mark.dataset.key ?? ""
    mark.addEventListener("click", (event) => {
      event.preventDefault()
      select(key)
      mark.focus({ preventScroll: true })
    })
    mark.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault()
        select(key)
      }
    })
  }

  search?.addEventListener("input", () => {
    query = search.value.trim().toLowerCase()
    applyFilters()
  })

  for (const chip of chips) {
    chip.addEventListener("click", () => {
      const ring = chip.dataset.ringFilter ?? ""
      if (hiddenRings.has(ring)) hiddenRings.delete(ring)
      else hiddenRings.add(ring)
      chip.setAttribute("aria-pressed", String(!hiddenRings.has(ring)))
      applyFilters()
    })
  }

  document.querySelector("[data-index-open]")?.addEventListener("click", () => {
    indexDialog?.showModal()
  })
  document.querySelector("[data-index-close]")?.addEventListener("click", () => {
    indexDialog?.close()
  })
  indexDialog?.addEventListener("click", (event) => {
    const item = (event.target as Element | null)?.closest<HTMLButtonElement>("[data-index-key]")
    if (!item) return
    const key = item.dataset.indexKey ?? ""
    indexDialog.close()
    select(key)
    document.querySelector<SVGElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true })
  })

  document.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement | null
    const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA"

    if (event.key === "Escape") {
      if (search?.value) {
        search.value = ""
        query = ""
        applyFilters()
        search.blur()
        return
      }
      if (selected) select(null)
      return
    }

    if ((event.key === "/" && !typing) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
      event.preventDefault()
      search?.focus()
      search?.select()
    }
  })

  window.addEventListener("hashchange", () => {
    const key = decodeURIComponent(location.hash.slice(1))
    render(entries.has(key) ? key : null)
  })

  const initial = decodeURIComponent(location.hash.slice(1))
  applyFilters()
  render(entries.has(initial) ? initial : null)
}
