import { entriesFor } from "#/data/entries/define"

// Add this quadrant's entries here. The quadrant id is stamped by entriesFor.
export const languages = entriesFor("languages", [
  { name: "Go", ring: "adopt", url: "https://go.dev" },
  { name: "Rust", ring: "hold", url: "https://www.rust-lang.org" },
  { name: "TypeScript", ring: "adopt", url: "https://www.typescriptlang.org" },
  {
    name: "Blood",
    ring: "assess",
    url: "https://blood-lang.org/",
    note: "Systems language with refinement types, typed effects and no GC. Five CLI tools are out; compiler and docs are announced for next week.",
    change: "new",
  },
])
