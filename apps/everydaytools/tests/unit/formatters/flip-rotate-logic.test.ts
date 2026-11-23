import { describe, it, expect } from 'vitest';
import {
  normalizeRotation,
  getTransformCss,
  validateFlipRotateOptions,
  cleanErrorMessage,
  getSwappedDimensions,
  getOutputFilename,
  MAX_FLIP_ROTATE_BYTES,
  ACCEPTED_FLIP_ROTATE_MIMES,
} from '@/lib/flip-rotate-logic';

describe('flip-rotate-logic', () => {
  describe('constants & limits', () => {
    it('defines maximum file size and accepted MIME types', () => {
      expect(MAX_FLIP_ROTATE_BYTES).toBe(50 * 1024 * 1024);
      expect(ACCEPTED_FLIP_ROTATE_MIMES).toContain('image/jpeg');
      expect(ACCEPTED_FLIP_ROTATE_MIMES).toContain('image/png');
      expect(ACCEPTED_FLIP_ROTATE_MIMES).toContain('image/webp');
      expect(ACCEPTED_FLIP_ROTATE_MIMES).toContain('image/avif');
    });
  });

  describe('normalizeRotation', () => {
    it('normalizes angles within 0 to 359 degrees', () => {
      expect(normalizeRotation(0)).toBe(0);
      expect(normalizeRotation(90)).toBe(90);
      expect(normalizeRotation(360)).toBe(0);
      expect(normalizeRotation(450)).toBe(90);
      expect(normalizeRotation(-90)).toBe(270);
      expect(normalizeRotation(-180)).toBe(180);
    });
  });

  describe('getTransformCss', () => {
    it('returns "none" when no transform is active', () => {
      expect(getTransformCss(0, false, false)).toBe('none');
    });

    it('generates rotate transform string', () => {
      expect(getTransformCss(90, false, false)).toBe('rotate(90deg)');
    });

    it('generates scale transform string for flips', () => {
      expect(getTransformCss(0, true, false)).toBe('scale(-1, 1)');
      expect(getTransformCss(0, false, true)).toBe('scale(1, -1)');
      expect(getTransformCss(0, true, true)).toBe('scale(-1, -1)');
    });

    it('combines rotate and scale transforms', () => {
      expect(getTransformCss(45, true, false)).toBe('rotate(45deg) scale(-1, 1)');
    });
  });

  describe('validateFlipRotateOptions', () => {
    it('validates conforming options', () => {
      expect(validateFlipRotateOptions({ rotation: 90, flipH: true }).valid).toBe(true);
      expect(validateFlipRotateOptions(undefined).valid).toBe(true);
    });

    it('rejects non-finite rotation', () => {
      expect(validateFlipRotateOptions({ rotation: NaN }).valid).toBe(false);
      expect(validateFlipRotateOptions({ rotation: Infinity }).valid).toBe(false);
    });
  });

  describe('cleanErrorMessage', () => {
    it('masks Sharp, libvips, and C++ memory references', () => {
      const err = new Error('sharp: vips_affine: out of memory C++ core dump');
      expect(cleanErrorMessage(err, true)).toBe('Une erreur interne est survenue lors de la transformation.');
      expect(cleanErrorMessage(err, false)).toBe('An internal error occurred during image transformation.');
    });

    it('strips internal filesystem paths from error messages', () => {
      const err = new Error('Failed at /tmp/everydaytools/images/tmp_123.jpg: corrupted header');
      const cleaned = cleanErrorMessage(err, true);
      expect(cleaned).not.toContain('/tmp/everydaytools');
      expect(cleaned).toContain('corrupted header');
    });

    it('masks Canvas context failures', () => {
      const err = new Error('Canvas 2D context not available');
      expect(cleanErrorMessage(err, true)).toBe("Impossible de traiter l'image dans ce navigateur.");
      expect(cleanErrorMessage(err, false)).toBe('Unable to process image in this browser.');
    });

    it('falls back cleanly to localized message', () => {
      expect(cleanErrorMessage('', true)).toBe('Erreur lors de la transformation.');
      expect(cleanErrorMessage('', false)).toBe('Error during transformation.');
    });
  });

  describe('getSwappedDimensions', () => {
    it('preserves dimensions for 0 and 180 degrees', () => {
      expect(getSwappedDimensions(800, 600, 0)).toEqual({ w: 800, h: 600, isSwapped: false });
      expect(getSwappedDimensions(800, 600, 180)).toEqual({ w: 800, h: 600, isSwapped: false });
    });

    it('swaps width and height for 90 and 270 degrees', () => {
      expect(getSwappedDimensions(800, 600, 90)).toEqual({ w: 600, h: 800, isSwapped: true });
      expect(getSwappedDimensions(800, 600, 270)).toEqual({ w: 600, h: 800, isSwapped: true });
    });

    it('computes expanded bounding box for arbitrary angle', () => {
      const res = getSwappedDimensions(100, 100, 45);
      // For 100x100 at 45 deg, side is 100 * sqrt(2) ≈ 141.42 -> 141
      expect(res.w).toBe(141);
      expect(res.h).toBe(141);
      expect(res.isSwapped).toBe(false);
    });
  });

  describe('getOutputFilename', () => {
    it('appends _oriented suffix and target extension', () => {
      expect(getOutputFilename('photo.jpg', 'png')).toBe('photo_oriented.png');
      expect(getOutputFilename('my.sample.image.png', 'webp')).toBe('my.sample.image_oriented.webp');
    });
  });
});
