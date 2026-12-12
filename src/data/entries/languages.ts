import { entriesFor } from "#/data/entries/define"

// Add this quadrant's entries here. The quadrant id is stamped by entriesFor.
export const languages = entriesFor("languages", [
  { name: "Go", ring: "adopt", url: "https://go.dev" },
  { name: "Python", ring: "adopt", url: "https://www.python.org" },
  { name: "Rust", ring: "hold", url: "https://www.rust-lang.org" },
  { name: "TypeScript", ring: "adopt", url: "https://www.typescriptlang.org" },
])
