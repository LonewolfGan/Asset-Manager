# Tool #75 Cryptographic Hash Generator — Architecture & Cryptographic Research

## 1. Specifications & Web Crypto API Standards
- **Hardware-Accelerated In-Browser Digest**:
  - Leverages standard W3C Web Cryptography API (`crypto.subtle.digest`) supported natively across modern browsers.
  - Algorithms supported via SubtleCrypto:
    - **SHA-256**: 256 bits (32 bytes), standard for blockchain, git, and checksums.
    - **SHA-512**: 512 bits (64 bytes), high-security 64-bit architecture digest.
    - **SHA-384**: 384 bits (truncated SHA-512).
    - **SHA-1**: 160 bits, legacy support for git commit IDs and legacy checksums.
- **Pure JavaScript MD5 (RFC 1321)**:
  - Web Crypto does not implement MD5 due to collision deprecation.
  - EverydayTools utilizes a self-contained, zero-dependency pure TypeScript implementation (`hash-md5-pure.ts`) supporting both UTF-8 strings and binary `Uint8Array` byte streams.
  - Memory boundary guard: files > 30MB omit synchronous MD5 calculation to guarantee UI thread responsiveness.

## 2. Keyed-Hash Message Authentication Code (HMAC)
- **RFC 2104 Specification**:
  - Cryptographic authentication mechanism coupling a secret key with a cryptographic hash function ($H(K \oplus \text{opad} \parallel H(K \oplus \text{ipad} \parallel M))$).
  - Executed via `crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: { name: algo } }, false, ['sign'])` and `crypto.subtle.sign('HMAC', key, data)`.
  - Supported algorithms: HMAC-SHA-256, HMAC-SHA-512, HMAC-SHA-384, HMAC-SHA-1.

## 3. Checksum Verification & Integrity Comparison
- **Constant-Time Verification**:
  - Normalizes expected hash inputs (trimming, case insensitivity).
  - Iterates against all computed matrix digests to identify algorithm origin and confirm bit-exact matching.
- **Deterministic Export Formats**:
  - Multi-hash checksum manifest (`checksums.txt`) standard format: `<HASH>  <FILENAME/LABEL>`.
  - Structured JSON export for developer tool pipelines and CI integrations.

## 4. Universal Engine Contract Alignment
- Conforms to `ToolEngineContract<HashGeneratorEngineInput, HashGeneratorExecuteOptions, HashGeneratorResultData>`.
- Supports cooperative cancellation via `AbortSignal`.
- Non-blocking progress events (10% init, 50% hashing, 100% complete).
- Bilingual localized error messaging (`cleanErrorMessage`).
