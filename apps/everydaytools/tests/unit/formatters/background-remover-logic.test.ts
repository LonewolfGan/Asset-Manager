import { describe, it, expect } from 'vitest';
import {
  MAX_BACKGROUND_IMAGE_BYTES,
  ALLOWED_BACKGROUND_MIMES,
  validateBackgroundFile,
  cleanErrorMessage,
  getOutputFilename,
  COLOR_PRESETS,
} from '@/lib/background-remover-logic';

describe('background-remover-logic TDD', () => {
  describe('Constants and limits', () => {
    it('enforces a 20 MB ceiling for background removal', () => {
      expect(MAX_BACKGROUND_IMAGE_BYTES).toBe(20 * 1024 * 1024);
    });

    it('allows JPEG, PNG, and WebP mimes', () => {
      expect(ALLOWED_BACKGROUND_MIMES).toContain('image/jpeg');
      expect(ALLOWED_BACKGROUND_MIMES).toContain('image/png');
      expect(ALLOWED_BACKGROUND_MIMES).toContain('image/webp');
    });
  });

  describe('validateBackgroundFile', () => {
    it('accepts a valid PNG file under 20MB', () => {
      const file = new File(['mock image content'], 'photo.png', { type: 'image/png' });
      const result = validateBackgroundFile(file, true);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('accepts a valid JPEG file under 20MB', () => {
      const file = new File(['mock image content'], 'portrait.jpg', { type: 'image/jpeg' });
      const result = validateBackgroundFile(file, false);
      expect(result.valid).toBe(true);
    });

    it('rejects null or undefined file', () => {
      const result = validateBackgroundFile(null as any, true);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Aucun fichier');
    });

    it('rejects unsupported mime type (e.g. text/plain or image/gif)', () => {
      const file = new File(['not an image'], 'doc.txt', { type: 'text/plain' });
      const result = validateBackgroundFile(file, true);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Format non supporté');
    });

    it('rejects files exceeding 20 MB', () => {
      const largeFile = new File(['x'], 'giant.png', { type: 'image/png' });
      Object.defineProperty(largeFile, 'size', { value: 25 * 1024 * 1024 });
      const resultFr = validateBackgroundFile(largeFile, true);
      expect(resultFr.valid).toBe(false);
      expect(resultFr.error).toContain('20 Mo');

      const resultEn = validateBackgroundFile(largeFile, false);
      expect(resultEn.valid).toBe(false);
      expect(resultEn.error).toContain('20 MB');
    });
  });

  describe('cleanErrorMessage (Anti-leak security)', () => {
    it('scrubs system paths and rembg/onnx internal details', () => {
      const raw = 'Error in /tmp/rembg-123456/process.py: onnxruntime failed to load u2net model at /home/user/.u2net';
      const cleaned = cleanErrorMessage(raw, true);
      expect(cleaned).not.toContain('/tmp/');
      expect(cleaned).not.toContain('/home/');
      expect(cleaned).not.toContain('onnxruntime');
      expect(cleaned).not.toContain('u2net');
      expect(cleaned).toContain('détourage');
    });

    it('returns a clean bilingual fallback message on empty or generic error', () => {
      expect(cleanErrorMessage('', true)).toContain('détourage');
      expect(cleanErrorMessage('', false)).toContain('background removal');
    });

    it('preserves clean user-friendly messages', () => {
      const msg = 'Image trop volumineuse pour être traitée';
      expect(cleanErrorMessage(msg, true)).toBe(msg);
    });
  });

  describe('Output filenames and presets', () => {
    it('generates accurate filename per mode', () => {
      expect(getOutputFilename('test.jpg', 'transparent')).toBe('test-no-bg.png');
      expect(getOutputFilename('test.png', 'color')).toBe('test-no-bg-color.png');
      expect(getOutputFilename('test.webp', 'image')).toBe('test-no-bg-custom.png');
    });

    it('contains essential color presets', () => {
      expect(COLOR_PRESETS.length).toBeGreaterThanOrEqual(5);
    });
  });
});
