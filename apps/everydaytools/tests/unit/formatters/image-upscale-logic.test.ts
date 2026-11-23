import { describe, it, expect } from 'vitest';
import {
  calculateUpscaleDimensions,
  formatBytes,
  calculateMegapixels,
  calculatePixelGainPercent,
  getUpscaleOutputFilename,
  validateImageUpscaleFile,
  cleanErrorMessage,
  MAX_IMAGE_UPSCALE_BYTES,
  ACCEPTED_IMAGE_UPSCALE_MIMES,
} from '@/lib/image-upscale-logic';

describe('image-upscale-logic (TDD Unit Tests)', () => {
  describe('Constants & Configuration', () => {
    it('définit un plafond de 50 Mo', () => {
      expect(MAX_IMAGE_UPSCALE_BYTES).toBe(50 * 1024 * 1024);
    });

    it('inclut tous les types MIME et extensions image courants', () => {
      expect(ACCEPTED_IMAGE_UPSCALE_MIMES).toContain('image/png');
      expect(ACCEPTED_IMAGE_UPSCALE_MIMES).toContain('image/jpeg');
      expect(ACCEPTED_IMAGE_UPSCALE_MIMES).toContain('image/webp');
      expect(ACCEPTED_IMAGE_UPSCALE_MIMES).toContain('image/avif');
      expect(ACCEPTED_IMAGE_UPSCALE_MIMES).toContain('image/tiff');
    });
  });

  describe('validateImageUpscaleFile()', () => {
    it('rejette les entrées nulles ou invalides', () => {
      expect(validateImageUpscaleFile(null as any, true).valid).toBe(false);
      expect(validateImageUpscaleFile(undefined as any, false).valid).toBe(false);
      expect(validateImageUpscaleFile({} as any, true).valid).toBe(false);
    });

    it('rejette les fichiers dépassant 50 Mo', () => {
      const file = new File(['a'], 'giant.png', { type: 'image/png' });
      Object.defineProperty(file, 'size', { value: 55 * 1024 * 1024 });

      const resFr = validateImageUpscaleFile(file, true);
      expect(resFr.valid).toBe(false);
      expect(resFr.error).toMatch(/50 Mo/);

      const resEn = validateImageUpscaleFile(file, false);
      expect(resEn.valid).toBe(false);
      expect(resEn.error).toMatch(/50 MB/);
    });

    it('rejette les types MIME non image', () => {
      const pdf = new File(['%PDF'], 'sample.pdf', { type: 'application/pdf' });
      const res = validateImageUpscaleFile(pdf, true);
      expect(res.valid).toBe(false);
      expect(res.error).toMatch(/format non pris en charge/i);
    });

    it('accepte les formats images valides', () => {
      const png = new File(['fake-png'], 'test.png', { type: 'image/png' });
      expect(validateImageUpscaleFile(png, true).valid).toBe(true);

      const jpg = new File(['fake-jpg'], 'test.jpg', { type: 'image/jpeg' });
      expect(validateImageUpscaleFile(jpg, true).valid).toBe(true);

      const webp = new File(['fake-webp'], 'test.webp', { type: 'image/webp' });
      expect(validateImageUpscaleFile(webp, true).valid).toBe(true);
    });
  });

  describe('cleanErrorMessage()', () => {
    it('neutralise les fuites Sharp et libvips', () => {
      const err = new Error('sharp: vips_vips2png: error processing image');
      const sanitized = cleanErrorMessage(err, true);
      expect(sanitized).not.toMatch(/sharp/i);
      expect(sanitized).not.toMatch(/libvips/i);
      expect(sanitized).toMatch(/impossible d'agrandir/i);
    });

    it('neutralise les chemins absolus Unix et Windows', () => {
      const err = new Error('Failed to open /tmp/everydaytools/uuid-1234/source.png');
      const sanitized = cleanErrorMessage(err, false);
      expect(sanitized).not.toMatch(/\/tmp\//);
      expect(sanitized).toMatch(/unable to upscale/i);
    });

    it('gère les entrées non-Error', () => {
      expect(cleanErrorMessage('raw string', true)).toBe('raw string');
      expect(cleanErrorMessage(null, false)).toMatch(/unable to upscale/i);
    });
  });

  describe('calculateUpscaleDimensions()', () => {
    it('calcule exactement les dimensions 2x et 4x', () => {
      const d2x = calculateUpscaleDimensions(800, 600, 2);
      expect(d2x.targetW).toBe(1600);
      expect(d2x.targetH).toBe(1200);
      expect(d2x.scale).toBe(2);

      const d4x = calculateUpscaleDimensions(1024, 768, 4);
      expect(d4x.targetW).toBe(4096);
      expect(d4x.targetH).toBe(3072);
      expect(d4x.scale).toBe(4);
    });

    it('plafonne à maxDimension (8000px) en préservant le ratio d aspect', () => {
      const clamped = calculateUpscaleDimensions(4000, 3000, 4, 8000);
      expect(clamped.targetW).toBe(8000);
      expect(clamped.targetH).toBe(6000);
      expect(clamped.origW).toBe(4000);
      expect(clamped.origH).toBe(3000);
    });

    it('gère les images en format portrait avec plafonnement sur la hauteur', () => {
      const portrait = calculateUpscaleDimensions(2000, 5000, 2, 8000);
      expect(portrait.targetH).toBe(8000);
      expect(portrait.targetW).toBe(3200);
    });
  });

  describe('Formatting & Helpers', () => {
    it('calcule le gain de pixels en pourcentage', () => {
      expect(calculatePixelGainPercent(2)).toBe(300);
      expect(calculatePixelGainPercent(4)).toBe(1500);
    });

    it('calcule les mégapixels avec précision', () => {
      expect(calculateMegapixels(800, 600)).toBe('0.48 MP');
      expect(calculateMegapixels(4000, 3000)).toBe('12.0 MP');
      expect(calculateMegapixels(0, 0)).toBe('0 MP');
    });

    it('formate les octets lisibles', () => {
      expect(formatBytes(512)).toBe('512 B');
      expect(formatBytes(1024 * 50)).toBe('50.0 KB');
      expect(formatBytes(1024 * 1024 * 5.25)).toBe('5.25 MB');
    });

    it('génère un nom de fichier suffixé avec le facteur d échelle', () => {
      expect(getUpscaleOutputFilename('photo.jpg', 2)).toBe('photo_2x.jpg');
      expect(getUpscaleOutputFilename('artwork.png', 4)).toBe('artwork_4x.png');
      expect(getUpscaleOutputFilename('sans-extension', 2)).toBe('sans-extension_2x.png');
    });
  });
});
