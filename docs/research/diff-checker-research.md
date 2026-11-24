# Diff Checker Engine Architecture Research

## 1. Engine Contract & Interfaces
- **ID**: `diff-checker`
- **Name**: `Text Diff & Unified Patch Engine`
- **Description**: `Dual-stream LCS text diff engine with intra-line token diffing and unified patch generation`
- **Input**:
  - `textA`: string (original text)
  - `textB`: string (modified text)
  - `options`: `{ ignoreWhitespace?: boolean; ignoreCase?: boolean }`
- **Output Data**:
  - `lines`: `DiffLine[]` (LCS line pairs with insert/delete/modify/equal tags and inline tokens)
  - `stats`: `DiffStats` (additions, deletions, modifications, unchanged, similarity percentage)
  - `unifiedPatchText`: string (standard unified diff header + chunks)
- **Synchronous Execution**: `executeSync(input, options)` for instant reactivity without UI flicker.

## 2. Universal State Hook
- `useDiffCheckerState(optionsOrIsFr)`
- Preserves undo history stack (`history: Array<{ a: string; b: string }>`), swap, clear, sample loaders, file uploaders.
- Retains vertical resize handle, change jump navigation (`scrollToChange`), and download helpers.
- Strictly < 300 LOC (SRP).
