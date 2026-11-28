import { describe, it, expect, vi } from 'vitest';
import {
  validateCropRect,
  cleanErrorMessage,
  calculateGcd,
  getAspectRatioLabel,
  clampCropRect,
  getDefaultCropRect,
  adjustCropWithRatio,
  centerCropRect,
  maximizeCropRect,
  computeSwapOrientation,
  cropImageInBrowser,
  CROP_ASPECT_PRESETS,
  getAspectPresets,
  MAX_IMAGE_CROP_BYTES,
  ACCEPTED_CROP_MIMES,
} from '@/lib/image-crop-logic';

describe('image-crop-logic and presets', () => {
  describe('presets & constants', () => {
    it('defines standard limits and MIME types', () => {
      expect(MAX_IMAGE_CROP_BYTES).toBe(50 * 1024 * 1024);
      expect(ACCEPTED_CROP_MIMES).toContain('image/jpeg');
      expect(ACCEPTED_CROP_MIMES).toContain('image/png');
      expect(ACCEPTED_CROP_MIMES).toContain('image/webp');
      expect(ACCEPTED_CROP_MIMES).toContain('image/avif');
      expect(CROP_ASPECT_PRESETS.length).toBeGreaterThan(5);
    });

    it('returns localized aspect presets', () => {
      const frPresets = getAspectPresets(true);
      const enPresets = getAspectPresets(false);
      expect(frPresets.find((p) => p.id === 'free')?.name).toBe('Libre');
      expect(enPresets.find((p) => p.id === 'free')?.name).toBe('Free');
    });
  });

  describe('validateCropRect', () => {
    it('validates a valid crop rectangle', () => {
      const res = validateCropRect({ x: 10, y: 20, w: 200, h: 150 });
      expect(res.valid).toBe(true);
    });

    it('rejects null or non-object', () => {
      expect(validateCropRect(null).valid).toBe(false);
      expect(validateCropRect('invalid').valid).toBe(false);
    });

    it('rejects non-finite coordinates', () => {
      expect(validateCropRect({ x: NaN, y: 0, w: 100, h: 100 }).valid).toBe(false);
      expect(validateCropRect({ x: 0, y: Infinity, w: 100, h: 100 }).valid).toBe(false);
    });

    it('rejects zero or negative dimensions', () => {
      expect(validateCropRect({ x: 0, y: 0, w: 0, h: 100 }).valid).toBe(false);
      expect(validateCropRect({ x: 0, y: 0, w: 100, h: -10 }).valid).toBe(false);
    });

    it('rejects negative offsets', () => {
      expect(validateCropRect({ x: -5, y: 0, w: 100, h: 100 }).valid).toBe(false);
      expect(validateCropRect({ x: 0, y: -1, w: 100, h: 100 }).valid).toBe(false);
    });
  });

  describe('cleanErrorMessage', () => {
    it('masks Sharp, libvips, and C++ memory leaks', () => {
      const err = new Error('sharp: extract_area: out of bounds in libvips C++ memory');
      expect(cleanErrorMessage(err, true)).toBe('Une erreur interne est survenue lors du recadrage.');
      expect(cleanErrorMessage(err, false)).toBe('An internal error occurred while cropping the image.');
    });

    it('masks dimension or bounds errors', () => {
      const err = new Error('Invalid crop bounds or non_finite coordinates');
      expect(cleanErrorMessage(err, true)).toBe('Les dimensions de recadrage sont invalides ou hors limites.');
      expect(cleanErrorMessage(err, false)).toBe('Crop dimensions are invalid or out of bounds.');
    });

    it('masks Canvas context failures', () => {
      const err = new Error('Failed to acquire canvas 2d context for blob export');
      expect(cleanErrorMessage(err, true)).toBe('Impossible de traiter le recadrage graphique dans ce navigateur.');
      expect(cleanErrorMessage(err, false)).toBe('Unable to process image crop in this browser.');
    });

    it('strips internal filesystem paths from error messages', () => {
      const err = new Error('Failed to read /tmp/everydaytools/uploads/temp.png: corrupted stream');
      const res = cleanErrorMessage(err, true);
      expect(res).not.toContain('/tmp/everydaytools');
      expect(res).toContain('corrupted stream');
    });

    it('passes through safe generic messages or fallbacks', () => {
      expect(cleanErrorMessage('Custom user error', true)).toBe('Custom user error');
      expect(cleanErrorMessage('', true)).toBe('Erreur lors du recadrage.');
      expect(cleanErrorMessage('', false)).toBe('Error during cropping.');
    });
  });

  describe('calculateGcd & getAspectRatioLabel', () => {
    it('computes GCD correctly', () => {
      expect(calculateGcd(1920, 1080)).toBe(120);
      expect(calculateGcd(100, 100)).toBe(100);
      expect(calculateGcd(10, 0)).toBe(10);
    });

    it('formats common aspect ratio labels', () => {
      expect(getAspectRatioLabel(1920, 1080)).toBe('16:9');
      expect(getAspectRatioLabel(1080, 1920)).toBe('9:16');
      expect(getAspectRatioLabel(1000, 1000)).toBe('1:1');
      expect(getAspectRatioLabel(1200, 900)).toBe('4:3');
      expect(getAspectRatioLabel(1500, 1000)).toBe('3:2');
      expect(getAspectRatioLabel(1000, 1250)).toBe('4:5');
    });

    it('formats custom aspect ratios as decimal', () => {
      expect(getAspectRatioLabel(1234, 567)).toMatch(/^\d+\.\d+:1$/);
    });

    it('returns fallback dash for invalid dimensions', () => {
      expect(getAspectRatioLabel(0, 100)).toBe('—');
      expect(getAspectRatioLabel(100, 0)).toBe('—');
    });
  });

  describe('geometry helpers', () => {
    it('clamps crop rectangle within image boundaries', () => {
      const clamped = clampCropRect({ x: -10, y: -20, w: 2000, h: 2000 }, 800, 600);
      expect(clamped.x).toBe(0);
      expect(clamped.y).toBe(0);
      expect(clamped.w).toBe(800);
      expect(clamped.h).toBe(600);
    });

    it('computes default crop rectangle centered at 80%', () => {
      const def = getDefaultCropRect(1000, 500, null);
      expect(def.w).toBe(800);
      expect(def.h).toBe(400);
      expect(def.x).toBe(100);
      expect(def.y).toBe(50);
    });

    it('adjusts crop rectangle to fixed ratio', () => {
      const adjusted = adjustCropWithRatio({ x: 0, y: 0, w: 800, h: 600 }, 1, 1000, 1000);
      expect(adjusted.w).toBe(800);
      expect(adjusted.h).toBe(800);
    });

    it('centers crop rect within bounds', () => {
      const centered = centerCropRect({ x: 0, y: 0, w: 400, h: 300 }, 1000, 1000);
      expect(centered.x).toBe(300);
      expect(centered.y).toBe(350);
    });

    it('maximizes crop rect to full bounds', () => {
      const maxFree = maximizeCropRect(1200, 800, null);
      expect(maxFree.x).toBe(0);
      expect(maxFree.y).toBe(0);
      expect(maxFree.w).toBe(1200);
      expect(maxFree.h).toBe(800);
    });

    it('swaps orientation between landscape and portrait', () => {
      const swapped = computeSwapOrientation({ x: 0, y: 0, w: 800, h: 400 }, 2, 1000, 1000);
      expect(swapped).not.toBeNull();
      expect(swapped?.crop.w).toBe(400);
      expect(swapped?.crop.h).toBe(800);
      expect(swapped?.aspectRatio).toBe(0.5);
    });

    it('returns null when swapping 1:1 square crop', () => {
      const swapped = computeSwapOrientation({ x: 0, y: 0, w: 500, h: 500 }, 1, 1000, 1000);
      expect(swapped).toBeNull();
    });
  });

  describe('cropImageInBrowser', () => {
    it('throws when crop dimensions are zero or negative', async () => {
      const file = new File(['mock'], 'test.png', { type: 'image/png' });
      await expect(cropImageInBrowser(file, { x: 0, y: 0, w: 0, h: 100 })).rejects.toThrow(
        /strictly positive/i
      );
    });
  });
});
