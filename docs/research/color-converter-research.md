# Color Converter Engine Architecture Research

## 1. Engine Contract & Interfaces
- **ID**: `color-converter`
- **Name**: `Universal Colorimetry & Color Conversion Engine`
- **Description**: `Bidirectional precision colorimetry engine for HEX, RGB, HSL, HSV, CMYK, with luminance analysis, contrast calculations, and harmonic tint/shade generation`
- **Input**:
  - `color`: string (e.g. `#1A6BFF`, `rgb(26, 107, 255)`, `hsl(219, 100%, 55%)`) or `RGB` object `{ r, g, b }`
  - `tintsCount`: number (default: 6)
- **Output Data**:
  - `rgb`: RGB
  - `hex`: string
  - `hsl`: HSL
  - `hsv`: HSV
  - `cmyk`: CMYK
  - `luminance`: number
  - `contrastTextColor`: string (`#000000` or `#ffffff`)
  - `contrastWithWhite`: number
  - `contrastWithBlack`: number
  - `tints`: string[]
  - `shades`: string[]
  - `spectrumStrip`: string[]
- **Synchronous Execution**: `executeSync(input, options)` for instant reactive re-computation during slider scrubbing and typing.

## 2. Universal State Hook
- `useColorConverterState(isFr)`
- Preserves full compatibility with `ColorConverterHeader`, `ColorVisualMonolith`, `ColorPrecisionSliders`, `ColorFormatsList`.
- Re-exports `useColorConverterWorkflow` alias to prevent breaking existing imports.
- Strictly < 300 LOC (SRP).
