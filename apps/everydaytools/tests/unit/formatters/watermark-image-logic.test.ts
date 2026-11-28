import { describe, it, expect } from 'vitest';
import {
  DEFAULT_WATERMARK_CONFIG,
  MAX_WATERMARK_IMAGE_BYTES,
  ACCEPTED_WATERMARK_IMAGE_MIMES,
  validateWatermarkOptions,
  cleanErrorMessage,
  calculateWatermarkCoordinates,
  isColorLight,
  getWatermarkedFilename,
} from '@/lib/watermark-logic';

describe('watermark-image-logic', () => {
  it('fournit des constantes de taille et de types MIME cohérentes', () => {
    expect(MAX_WATERMARK_IMAGE_BYTES).toBe(50 * 1024 * 1024);
    expect(ACCEPTED_WATERMARK_IMAGE_MIMES).toContain('image/png');
    expect(ACCEPTED_WATERMARK_IMAGE_MIMES).toContain('image/jpeg');
    expect(ACCEPTED_WATERMARK_IMAGE_MIMES).toContain('image/webp');
    expect(ACCEPTED_WATERMARK_IMAGE_MIMES).toContain('.png');
  });

  it('valide la configuration par défaut du filigrane', () => {
    expect(DEFAULT_WATERMARK_CONFIG.text).toBe('© EverydayTools');
    expect(DEFAULT_WATERMARK_CONFIG.fontSize).toBe(48);
    expect(DEFAULT_WATERMARK_CONFIG.opacity).toBe(75);
    expect(DEFAULT_WATERMARK_CONFIG.mode).toBe('points');
    expect(DEFAULT_WATERMARK_CONFIG.positions).toContain('bottom-right');
    expect(DEFAULT_WATERMARK_CONFIG.hasShadow).toBe(true);
  });

  describe('validateWatermarkOptions', () => {
    it('accepte les options valides ou vides', () => {
      expect(validateWatermarkOptions(null).valid).toBe(true);
      expect(validateWatermarkOptions({}).valid).toBe(true);
      expect(validateWatermarkOptions({ opacity: 50, fontSize: 32 }).valid).toBe(true);
      expect(validateWatermarkOptions({ opacity: 0 }).valid).toBe(true);
      expect(validateWatermarkOptions({ opacity: 100 }).valid).toBe(true);
    });

    it('rejette une opacité hors bornes [0, 100]', () => {
      expect(validateWatermarkOptions({ opacity: -5 }).valid).toBe(false);
      expect(validateWatermarkOptions({ opacity: 105 }).valid).toBe(false);
      expect(validateWatermarkOptions({ opacity: NaN }).valid).toBe(false);
    });

    it('rejette une taille de police invalide ou négative', () => {
      expect(validateWatermarkOptions({ fontSize: 0 }).valid).toBe(false);
      expect(validateWatermarkOptions({ fontSize: -10 }).valid).toBe(false);
      expect(validateWatermarkOptions({ fontSize: NaN }).valid).toBe(false);
    });
  });

  describe('cleanErrorMessage', () => {
    it('neutralise les chemins absolus et délimiteurs de tête', () => {
      const err = new Error('/var/app/tmp/everydaytools/photo.png: Corrupted buffer');
      const cleanEn = cleanErrorMessage(err, false);
      expect(cleanEn).not.toContain('/var/app');
      expect(cleanEn).not.toMatch(/^[:\s-]+/);
    });

    it('masque les détails d infrastructure Sharp / libvips / C++', () => {
      const err = new Error('sharp: Error in libvips VipsJpeg: memory allocation failed');
      expect(cleanErrorMessage(err, true)).toContain('Une erreur interne');
      expect(cleanErrorMessage(err, false)).toContain('An internal error');
      expect(cleanErrorMessage(err, true)).not.toContain('sharp');
      expect(cleanErrorMessage(err, true)).not.toContain('libvips');
    });

    it('masque les erreurs de contexte canvas', () => {
      const err = new Error('Failed to get canvas 2d context or create blob');
      expect(cleanErrorMessage(err, true)).toContain("Impossible de traiter l'image dans ce navigateur");
      expect(cleanErrorMessage(err, false)).toContain('Unable to process image in this browser');
    });
  });

  describe('calculateWatermarkCoordinates', () => {
    it('calcule correctement les coordonnées pour les différentes ancres de la grille 9 points', () => {
      const W = 1000;
      const H = 800;
      const textW = 200;
      const textH = 40;
      const padding = 20;

      const tl = calculateWatermarkCoordinates(W, H, textW, textH, 'top-left', padding);
      expect(tl.x).toBe(20);
      expect(tl.y).toBe(60); // padding + textH

      const c = calculateWatermarkCoordinates(W, H, textW, textH, 'center', padding);
      expect(c.x).toBe(400); // (1000 - 200) / 2
      expect(c.y).toBe(420); // (800 + 40) / 2

      const br = calculateWatermarkCoordinates(W, H, textW, textH, 'bottom-right', padding);
      expect(br.x).toBe(780); // 1000 - 200 - 20
      expect(br.y).toBe(780); // 800 - 20
    });
  });

  describe('isColorLight', () => {
    it('détermine correctement si une couleur hexadécimale est claire ou sombre', () => {
      expect(isColorLight('#ffffff')).toBe(true);
      expect(isColorLight('#fff')).toBe(true);
      expect(isColorLight('#000000')).toBe(false);
      expect(isColorLight('#18181b')).toBe(false);
    });
  });

  describe('getWatermarkedFilename', () => {
    it('génère le bon suffixe et la bonne extension selon le format sélectionné', () => {
      expect(getWatermarkedFilename('vacances.png', 'png')).toBe('vacances-watermarked.png');
      expect(getWatermarkedFilename('portrait.jpeg', 'jpeg')).toBe('portrait-watermarked.jpg');
      expect(getWatermarkedFilename('banner.jpg', 'webp')).toBe('banner-watermarked.webp');
    });
  });
});
