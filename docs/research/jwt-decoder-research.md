# State of the Art: JWT Decoder & HMAC Verification Engine (2026)

## 1. Specifications & Standards
- **RFC 7519 (JSON Web Token)**: Compact, URL-safe representation of claims transferred between two parties. Standard structure: `<header>.<payload>.<signature>`.
- **RFC 7515 (JSON Web Signature)**: Defines cryptographic signature structure. For JWS Compact Serialization, components are base64url-encoded UTF-8 strings.
- **Base64URL Encoding**: Standard Base64 with `+` replaced by `-`, `/` replaced by `_`, and trailing padding `=` stripped. Decoding requires reconstructing `=` padding to a multiple of 4 and decoding via `TextDecoder('utf-8')` to properly support emoji and international UTF-8 characters.

## 2. In-Browser Cryptographic Verification
- **Web Crypto API (`window.crypto.subtle`)**:
  - Direct hardware acceleration for HMAC verification with SHA-256 (HS256), SHA-384 (HS384), and SHA-512 (HS512).
  - Key Import: `crypto.subtle.importKey('raw', secretBytes, { name: 'HMAC', hash: { name: hashAlgo } }, false, ['verify'])`.
  - Signature Matching: `crypto.subtle.verify('HMAC', key, signatureBytes, headerAndPayloadBytes)`.
  - Secret format options: UTF-8 plain text string or Base64/Base64URL encoded secret.
- **Asymmetric Signatures (RS256, ES256, EdDSA)**:
  - Require corresponding public keys (JWK, PEM/SPKI). Flagged gracefully as `unsupported` (asymmetric key required) when using symmetric secret verification.

## 3. Claim Expiration & Timeline Mechanics
- Standard claims:
  - `exp` (Expiration Time): Numeric timestamp (seconds since Unix epoch). Checked against `Date.now() / 1000`.
  - `nbf` (Not Before): Token cannot be accepted before this timestamp.
  - `iat` (Issued At): Token creation timestamp.
- Formatted relative human durations (French & English) provide immediate real-time UX feedback.

## 4. Engine Architecture (`ToolEngineContract`)
- Clean separation between pure execution engine (`jwt-decoder-engine.ts`) and reactive state hook (`use-jwt-decoder-state.ts`).
- Full support for `AbortSignal`, input validation (`validateJwtDecoderInput`), error sanitization (`cleanErrorMessage`), and undo history.
