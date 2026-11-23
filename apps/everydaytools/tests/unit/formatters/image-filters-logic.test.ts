import { describe, it, expect } from 'vitest';
import {
  DEFAULT_FILTER_SETTINGS,
  isDefaultFilterSettings,
  buildCssFilterString,
  getFilteredFilename,
  MAX_IMAGE_FILTERS_BYTES,
  ACCEPTED_IMAGE_FILTERS_MIMES,
  cleanErrorMessage,
  AESTHETIC_PRESETS,
  type FilterSettings,
} from '@/lib/image-filters-logic';
import { interpolatePresetSettings } from '@/lib/image-filters-export';

describe('image-filters-logic (TDD Unit Tests)', () => {
  it('définit les valeurs par défaut neutres et constantes de sécurité', () => {
    expect(DEFAULT_FILTER_SETTINGS.brightness).toBe(100);
    expect(DEFAULT_FILTER_SETTINGS.contrast).toBe(100);
    expect(DEFAULT_FILTER_SETTINGS.saturation).toBe(100);
    expect(DEFAULT_FILTER_SETTINGS.sepia).toBe(0);
    expect(DEFAULT_FILTER_SETTINGS.grayscale).toBe(0);
    expect(DEFAULT_FILTER_SETTINGS.invert).toBe(0);
    expect(DEFAULT_FILTER_SETTINGS.hueRotate).toBe(0);
    expect(DEFAULT_FILTER_SETTINGS.blur).toBe(0);

    expect(MAX_IMAGE_FILTERS_BYTES).toBe(50 * 1024 * 1024);
    expect(ACCEPTED_IMAGE_FILTERS_MIMES).toContain('image/jpeg');
    expect(ACCEPTED_IMAGE_FILTERS_MIMES).toContain('image/png');
    expect(ACCEPTED_IMAGE_FILTERS_MIMES).toContain('image/webp');
    expect(ACCEPTED_IMAGE_FILTERS_MIMES).toContain('image/avif');
  });

  it('détecte si les paramètres sont aux valeurs par défaut', () => {
    expect(isDefaultFilterSettings(DEFAULT_FILTER_SETTINGS)).toBe(true);

    const modified: FilterSettings = { ...DEFAULT_FILTER_SETTINGS, brightness: 120 };
    expect(isDefaultFilterSettings(modified)).toBe(false);

    const withBlur: FilterSettings = { ...DEFAULT_FILTER_SETTINGS, blur: 2 };
    expect(isDefaultFilterSettings(withBlur)).toBe(false);
  });

  it('construit la chaîne CSS filter optimisée', () => {
    expect(buildCssFilterString(DEFAULT_FILTER_SETTINGS)).toBe('none');

    const custom: FilterSettings = {
      ...DEFAULT_FILTER_SETTINGS,
      brightness: 110,
      contrast: 125,
      saturation: 90,
      sepia: 15,
      grayscale: 50,
      invert: 10,
      hueRotate: 45,
      blur: 3,
    };
    const css = buildCssFilterString(custom);
    expect(css).toContain('brightness(110%)');
    expect(css).toContain('contrast(125%)');
    expect(css).toContain('saturate(90%)');
    expect(css).toContain('sepia(15%)');
    expect(css).toContain('grayscale(50%)');
    expect(css).toContain('invert(10%)');
    expect(css).toContain('hue-rotate(45deg)');
    expect(css).toContain('blur(3px)');
  });

  it('génère un nom de fichier cohérent selon le preset', () => {
    expect(getFilteredFilename('photo.jpg', 'portra-400', 'png')).toBe('photo_portra-400.png');
    expect(getFilteredFilename('nature.png', 'original', 'webp')).toBe('nature_filtered.webp');
    expect(getFilteredFilename('vacances.jpeg', null, 'jpg')).toBe('vacances_filtered.jpg');
  });

  it('interpole correctement l intensité d un preset', () => {
    const portra = AESTHETIC_PRESETS.find((p) => p.id === 'portra-400')!;
    expect(portra).toBeDefined();

    const at50 = interpolatePresetSettings(portra, 50);
    expect(at50.brightness).toBe(102); // 100 + (104 - 100) * 0.5
    expect(at50.contrast).toBe(104);   // 100 + (108 - 100) * 0.5
    expect(at50.saturation).toBe(98);  // 100 + (95 - 100) * 0.5 -> 97.5 arrondi à 98

    const atZero = interpolatePresetSettings(portra, 0);
    expect(atZero.brightness).toBe(100);
    expect(atZero.contrast).toBe(100);
    expect(atZero.saturation).toBe(100);
    expect(atZero.sepia).toBe(0);
  });

  describe('cleanErrorMessage', () => {
    it('assainit les fuites de chemins système et mentions sharp/libvips', () => {
      const internalErr = new Error('sharp: /var/app/internal/tmp/libvips.so failed with code 139');
      const sanitizedFr = cleanErrorMessage(internalErr, true);
      expect(sanitizedFr).not.toContain('/var/app');
      expect(sanitizedFr).not.toContain('libvips');
      expect(sanitizedFr).not.toContain('sharp');
      expect(sanitizedFr).toMatch(/erreur lors de l'application des filtres/i);

      const sanitizedEn = cleanErrorMessage(internalErr, false);
      expect(sanitizedEn).not.toContain('/var/app');
      expect(sanitizedEn).toMatch(/error applying image filters/i);
    });

    it('préserve les messages d erreur applicatifs sûrs', () => {
      const safeErr = new Error('Le fichier dépasse la taille maximale autorisée (50 Mo).');
      expect(cleanErrorMessage(safeErr, true)).toBe('Le fichier dépasse la taille maximale autorisée (50 Mo).');
    });
  });
});
