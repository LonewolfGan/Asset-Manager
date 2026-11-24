# Tool #74 UUID / GUID Generator — Architecture & Cryptographic Research

## 1. Specifications & RFC Standards (RFC 4122 & RFC 9562)
- **RFC 4122 (UUID v4)**:
  - 128-bit universally unique identifier, 122 bits of pseudo-random entropy.
  - Structure: `xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx` where `y` is in `[8, 9, a, b]`.
  - In-browser generation via CSPRNG `crypto.randomUUID()` or `crypto.getRandomValues()`.
- **RFC 9562 (UUID v7)**:
  - Time-ordered 128-bit identifier designed for database locality and indexing performance (replaces UUID v1).
  - 48 bits: Unix Epoch timestamp in milliseconds.
  - 4 bits: Version 7 nibble (`0x7`).
  - 12 bits: Sub-millisecond sequence / random entropy.
  - 2 bits: Variant `10xx` (RFC 4122 / Leach-Salz).
  - 62 bits: Cryptographic pseudo-random entropy.
- **Nil UUID**: Special 128-bit identifier with all 128 bits set to zero (`00000000-0000-0000-0000-000000000000`).

## 2. Structural Inspection & Metadata Extraction
- **Version Decoding**: Extracted from nibble 12 (13th hex character).
  - v1: Time & MAC, v4: Random, v7: Unix Epoch Timestamped, Nil: All zeros.
- **Variant Decoding**: Extracted from bits in byte 8 (hex indices 16-17).
  - RFC 4122 / Leach-Salz (`10xx`), Microsoft GUID (`110x`), NCS backwards (`0xxx`).
- **Timestamp Reconstruction for v7**:
  - First 48 bits (12 hex chars) convert directly to `Date` (`parseInt(hex.slice(0, 12), 16)`).

## 3. Formatting, Performance & Batch Generation
- **Formatting Options**:
  - Hyphens: standard 8-4-4-4-12 or compact 32-char hex.
  - Case: lowercase (canonical) or uppercase.
  - Enclosure: none, curly braces (`{...}`), or JSON double quotes (`"..."`).
- **Batch Processing**:
  - Synchronous batch up to 500 items in UI, expandable up to 10,000 in background engine.
  - Deterministic export formats: plaintext newline-separated (.txt), CSV with index header (.csv), clipboard JSON array (.json).

## 4. Universal Engine Contract Alignment
- Conforms strictly to `ToolEngineContract<UuidGeneratorEngineInput, UuidGeneratorExecuteOptions, UuidGeneratorResultData>`.
- Non-blocking progress reporting (10% init, 50% generating, 100% complete).
- Native `AbortSignal` cooperative cancellation support.
- Localized error messages via `cleanErrorMessage`.
