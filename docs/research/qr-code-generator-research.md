# QR Code Generator Engine Architecture Research

## 1. Engine Contract & Interfaces
- **ID**: `qr-code-generator`
- **Name**: `Universal Vector & Matrix QR Code Engine`
- **Description**: `High-resolution QR code generator supporting URL, Text, Wi-Fi, vCard payloads with custom styling, dot patterns, eye styles, logo embedding, and SVG/PNG vector generation`
- **Input**:
  - `mode`: `'url' | 'text' | 'wifi' | 'vcard'`
  - Payload parameters: `url`, `rawText`, `wifiSsid`, `wifiPass`, `wifiEnc`, `vcardName`, `vcardOrg`, `vcardEmail`, `vcardPhone`, `vcardUrl`, or direct `payload` string.
  - Customization options: `dotStyle` (`'square' | 'dots' | 'rounded'`), `eyeStyle` (`'square' | 'circle' | 'rounded'`), `fgColor`, `bgColor`, `logoUrl`, `logoScale`, `errLevel` (`'L' | 'M' | 'Q' | 'H'`), `size`, `margin`.
- **Output Data**:
  - `payload`: string
  - `isEmpty`: boolean
  - `svgString`: string (generated standalone SVG with shapes, badges, and logo)
  - `contrastRatio`: number
  - `contrastAssessment`: `{ label: string; color: string }`
- **Synchronous Execution**: `executeSync(input, options)` for immediate reactive rendering during slider adjustments and text keystrokes without async UI tearing.

## 2. Universal State Hook
- `useQrCodeGeneratorState`
- Connects `qrCodeGeneratorEngine.executeSync(...)` with canvas rendering, undo/redo history, icon picker modal, logo uploads, and multi-format exports.
- Strictly < 300 LOC (SRP).
