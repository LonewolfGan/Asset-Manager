import { describe, it, expect } from 'vitest';
import {
  validateResizeDimensions,
  cleanErrorMessage,
  generateResizedFilename,
  MAX_IMAGE_RESIZE_BYTES,
  MAX_RESIZE_DIMENSION,
  MIN_RESIZE_DIMENSION,
} from '@/lib/image-resize-logic';

describe('image-resize-logic (TDD Phase RED)', () => {
  describe('constants', () => {
    it('defines strict size and dimension ceilings', () => {
      expect(MAX_IMAGE_RESIZE_BYTES).toBe(50 * 1024 * 1024);
      expect(MAX_RESIZE_DIMENSION).toBe(10000);
      expect(MIN_RESIZE_DIMENSION).toBe(1);
    });
  });

  describe('validateResizeDimensions', () => {
    it('validates legitimate dimensions', () => {
      expect(validateResizeDimensions(1920, 1080)).toEqual({ valid: true });
      expect(validateResizeDimensions(1, 1)).toEqual({ valid: true });
      expect(validateResizeDimensions(10000, 10000)).toEqual({ valid: true });
    });

    it('rejects zero or negative dimensions', () => {
      expect(validateResizeDimensions(0, 100)).toEqual({
        valid: false,
        error: 'zero_or_negative',
      });
      expect(validateResizeDimensions(500, -5)).toEqual({
        valid: false,
        error: 'zero_or_negative',
      });
      expect(validateResizeDimensions(NaN, 500)).toEqual({
        valid: false,
        error: 'zero_or_negative',
      });
      expect(validateResizeDimensions(500, Infinity)).toEqual({
        valid: false,
        error: 'dimension_too_large',
      });
    });

    it('rejects dimensions exceeding 10,000 px', () => {
      expect(validateResizeDimensions(10001, 800)).toEqual({
        valid: false,
        error: 'dimension_too_large',
      });
      expect(validateResizeDimensions(800, 25000)).toEqual({
        valid: false,
        error: 'dimension_too_large',
      });
    });
  });

  describe('generateResizedFilename', () => {
    it('generates filename with resized prefix or suffix', () => {
      expect(generateResizedFilename('photo.jpg', 800, 600)).toBe('resized_photo.jpg');
      expect(generateResizedFilename('image.png')).toBe('resized_image.png');
    });

    it('handles files without extensions', () => {
      expect(generateResizedFilename('avatar')).toBe('resized_avatar');
    });
  });

  describe('cleanErrorMessage', () => {
    it('strips sharp, libvips, and file paths cleanly', () => {
      const dirty = 'Error at /usr/local/lib/node_modules/sharp/libvips: Image dimensions invalid';
      const cleaned = cleanErrorMessage(dirty, false);
      expect(cleaned).not.toContain('/usr/');
      expect(cleaned).not.toContain('sharp');
      expect(cleaned).not.toContain('libvips');
      expect(cleaned).toBe('Image dimensions invalid');
    });

    it('provides bilingual fallbacks', () => {
      expect(cleanErrorMessage('', true)).toBe('Échec du redimensionnement.');
      expect(cleanErrorMessage('', false)).toBe('Resize failed.');
    });
  });
});
