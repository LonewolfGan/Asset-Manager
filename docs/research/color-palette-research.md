# Color Palette Engine Architecture Research

## 1. Engine Contract & Interfaces
- **ID**: `color-palette`
- **Name**: `Universal Chromatic Harmony & Palette Engine`
- **Description**: `Generative color harmony engine supporting trending, monochromatic, analogous, complementary, triadic, pastel, and dark-ui modes with lockable swatches and token exports`
- **Input**:
  - `mode`: `HarmonyMode` ('trending' | 'monochromatic' | 'analogous' | 'complementary' | 'triadic' | 'pastel' | 'dark-ui')
  - `current`: `PaletteColor[]` (optional existing swatches to preserve locked colors)
  - `count`: number (between 3 and 8 swatches, default: 5)
- **Output Data**:
  - `palette`: `PaletteColor[]`
  - `mode`: `HarmonyMode`
  - `count`: number
  - `lockedCount`: number
- **Synchronous Execution**: `executeSync(input, options)` for instant generation on `Space`, mode switch, count adjustment, or swatch locking.

## 2. Universal State Hook
- `useColorPaletteState(isFr)`
- Preserves undo/redo history stack (up to 30 snapshots), keyboard shortcuts (`Space`, `Ctrl+Z`, `Ctrl+Y`), handoff consumption, and multi-format export/copy.
- Re-exports `useColorPaletteWorkflow` alias for 100% backward compatibility.
- Strictly < 300 LOC (SRP).
