import { describe, it, expect } from 'vitest';
import {
  MAX_SCRUBBER_TEXT_CHARS,
  MAX_SCRUBBER_FILE_BYTES,
  ALLOWED_SCRUBBER_EXTENSIONS,
  validateScrubberInput,
  cleanErrorMessage,
} from '@/lib/ai-scrubber-logic';

describe('ai-text-scrubber-logic validation & sanitization', () => {
  it('defines valid size and character limits', () => {
    expect(MAX_SCRUBBER_TEXT_CHARS).toBe(100_000);
    expect(MAX_SCRUBBER_FILE_BYTES).toBe(5 * 1024 * 1024);
    expect(ALLOWED_SCRUBBER_EXTENSIONS).toContain('.txt');
    expect(ALLOWED_SCRUBBER_EXTENSIONS).toContain('.md');
  });

  describe('validateScrubberInput', () => {
    it('validates standard string input', () => {
      const res = validateScrubberInput('Hello world', false);
      expect(res.isValid).toBe(true);
      expect(res.error).toBeUndefined();
    });

    it('rejects empty or whitespace-only string', () => {
      const resFr = validateScrubberInput('   ', true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.error).toContain('vide');

      const resEn = validateScrubberInput('', false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.error).toContain('empty');
    });

    it('rejects text exceeding maximum character count', () => {
      const overLimit = 'a'.repeat(MAX_SCRUBBER_TEXT_CHARS + 1);
      const resFr = validateScrubberInput(overLimit, true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.error).toContain('100');

      const resEn = validateScrubberInput(overLimit, false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.error).toContain('100,000');
    });

    it('validates text File within size limit', () => {
      const file = new File(['Some content'], 'doc.txt', { type: 'text/plain' });
      const res = validateScrubberInput(file, false);
      expect(res.isValid).toBe(true);
    });

    it('rejects File exceeding 5MB limit', () => {
      const bigFile = new File([''], 'big.txt', { type: 'text/plain' });
      Object.defineProperty(bigFile, 'size', { value: 6 * 1024 * 1024 });

      const resFr = validateScrubberInput(bigFile, true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.error).toContain('5 Mo');

      const resEn = validateScrubberInput(bigFile, false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.error).toContain('5MB');
    });

    it('rejects unsupported binary file extensions', () => {
      const exeFile = new File(['binary'], 'app.exe', { type: 'application/octet-stream' });
      const resFr = validateScrubberInput(exeFile, true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.error).toContain('Format de fichier non pris en charge');
    });
  });

  describe('cleanErrorMessage', () => {
    it('neutralizes system paths and stacks', () => {
      const rawError = new Error('ENOENT: /home/lonewolf/apps/api-server/src/text.ts: file not found');
      const sanitizedFr = cleanErrorMessage(rawError, true);
      expect(sanitizedFr).not.toContain('/home/');
      expect(sanitizedFr).not.toContain('api-server');
      expect(sanitizedFr).toContain('nettoyage');

      const sanitizedEn = cleanErrorMessage(rawError, false);
      expect(sanitizedEn).not.toContain('/home/');
      expect(sanitizedEn).toContain('scrubbing');
    });

    it('translates payload size errors cleanly', () => {
      const sizeErr = new Error('PAYLOAD_TOO_LARGE: Text exceeds maximum limit of 100,000 characters');
      const msgFr = cleanErrorMessage(sizeErr, true);
      expect(msgFr).toContain('100 000');

      const msgEn = cleanErrorMessage(sizeErr, false);
      expect(msgEn).toContain('100,000');
    });

    it('handles aborted requests cleanly', () => {
      const abortErr = new DOMException('The user aborted a request.', 'AbortError');
      const msgFr = cleanErrorMessage(abortErr, true);
      expect(msgFr).toContain('annulée');

      const msgEn = cleanErrorMessage(abortErr, false);
      expect(msgEn).toContain('cancelled');
    });

    it('handles non-Error objects safely', () => {
      const msg = cleanErrorMessage('network glitch', true);
      expect(msg).toBe('Erreur de nettoyage du texte : network glitch');
    });
  });
});
