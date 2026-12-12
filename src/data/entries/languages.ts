import { entriesFor } from "#/data/entries/define"

// Add this quadrant's entries here. The quadrant id is stamped by entriesFor.
export const languages = entriesFor("languages", [
  { name: "Go", ring: "adopt" },
  { name: "Python", ring: "adopt" },
  { name: "Rust", ring: "hold" },
  { name: "TypeScript", ring: "adopt" },
])
