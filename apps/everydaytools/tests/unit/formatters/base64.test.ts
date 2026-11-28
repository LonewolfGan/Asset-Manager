import { describe, it, expect } from 'vitest';
import {
  encodeBase64,
  decodeBase64,
  base64ToBlob,
  applyLineBreaks,
  detectBase64Binary,
  validateBase64File,
  cleanErrorMessage,
  MAX_BASE64_FILE_BYTES,
  MAX_BASE64_TEXT_CHARS,
} from '@/lib/base64-logic';

describe('Base64 Encoder & Decoder Logic', () => {
  it('correctly encodes ASCII text to Base64', () => {
    expect(encodeBase64('Hello World')).toBe('SGVsbG8gV29ybGQ=');
  });

  it('correctly encodes and decodes UTF-8 international characters and emojis', () => {
    const text = 'Élégance française 🚀 & utf-8 testing 🌟';
    const encoded = encodeBase64(text);
    const decoded = decodeBase64(encoded);
    expect(decoded.error).toBeUndefined();
    expect(decoded.output).toBe(text);
  });

  it('supports URL-safe Base64 mode without standard plus and slash', () => {
    // String that produces + and /
    const text = '>>> ??? &&& *** +++ ///';
    const urlSafe = encodeBase64(text, { urlSafe: true, stripPadding: true });
    expect(urlSafe).not.toContain('+');
    expect(urlSafe).not.toContain('/');
    expect(urlSafe).not.toContain('=');

    const decoded = decodeBase64(urlSafe);
    expect(decoded.output).toBe(text);
  });

  it('detects and reports invalid Base64 input gracefully', () => {
    const invalid = 'Not_A_Valid_Base64_String!!!';
    const res = decodeBase64(invalid);
    expect(res.error).toBeDefined();
  });

  it('converts Base64 Data URL to Blob with correct MIME type', () => {
    const dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const blob = base64ToBlob(dataUrl);
    expect(blob.type).toBe('image/png');
    expect(blob.size).toBeGreaterThan(0);
  });
});

describe('Base64 Line Breaks & Binary Detection (Phase RED)', () => {
  it('applies chunk line breaks correctly', () => {
    const raw = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    expect(applyLineBreaks(raw, 0)).toBe(raw);
    expect(applyLineBreaks(raw, 10)).toBe('ABCDEFGHIJ\nKLMNOPQRST\nUVWXYZ');
  });

  it('detects PNG data URL and magic bytes', () => {
    const pngDataUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const detected = detectBase64Binary(pngDataUri);
    expect(detected).not.toBeNull();
    expect(detected?.isImage).toBe(true);
    expect(detected?.mimeType).toBe('image/png');
    expect(detected?.extension).toBe('png');
  });

  it('detects raw PNG base64 via magic bytes', () => {
    const rawPngB64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const detected = detectBase64Binary(rawPngB64);
    expect(detected).not.toBeNull();
    expect(detected?.isImage).toBe(true);
    expect(detected?.mimeType).toBe('image/png');
  });

  it('handles whitespace and multiline Base64 (PEM/MIME) gracefully in decodeBase64', () => {
    const chunked = 'SGVs\nbG8g\nV29y\nbGQ=';
    const decoded = decodeBase64(chunked);
    expect(decoded.output).toBe('Hello World');
    expect(decoded.error).toBeUndefined();
  });
});

describe('Base64 File Validation & Error Sanitization (TDD)', () => {
  it('validates a normal file within the 50MB ceiling', () => {
    const file = new File(['valid content'], 'doc.txt', { type: 'text/plain' });
    const res = validateBase64File(file, true);
    expect(res.isValid).toBe(true);
  });

  it('rejects empty 0-byte files with bilingual errors', () => {
    const emptyFile = new File([], 'empty.txt', { type: 'text/plain' });
    const resFr = validateBase64File(emptyFile, true);
    expect(resFr.isValid).toBe(false);
    expect(resFr.error).toContain('0 octet');

    const resEn = validateBase64File(emptyFile, false);
    expect(resEn.isValid).toBe(false);
    expect(resEn.error).toContain('0 bytes');
  });

  it('rejects files exceeding MAX_BASE64_FILE_BYTES (50MB)', () => {
    const hugeFile = {
      name: 'large.iso',
      size: MAX_BASE64_FILE_BYTES + 1,
      type: 'application/octet-stream',
    } as unknown as File;
    const res = validateBase64File(hugeFile, true);
    expect(res.isValid).toBe(false);
    expect(res.error).toContain('50 Mo');
  });

  it('sanitizes AbortError into clean localized message', () => {
    const abortErr = new DOMException('Operation was aborted', 'AbortError');
    expect(cleanErrorMessage(abortErr, true)).toBe('Opération Base64 annulée.');
    expect(cleanErrorMessage(abortErr, false)).toBe('Base64 operation cancelled.');
  });

  it('sanitizes memory allocation / RangeError errors', () => {
    const oomErr = new RangeError('ArrayBuffer allocation failed');
    expect(cleanErrorMessage(oomErr, true)).toContain('mémoire vive');
    expect(cleanErrorMessage(oomErr, false)).toContain('browser memory');
  });

  it('redacts OS paths and internal infrastructure names', () => {
    const leakedErr = new Error('Failed at /home/lonewolf/orca/workspaces/api-server/temp.bin');
    const cleaned = cleanErrorMessage(leakedErr, true);
    expect(cleaned).not.toContain('/home/');
    expect(cleaned).not.toContain('api-server');
    expect(cleaned.toLowerCase()).toContain('erreur');
  });
});
