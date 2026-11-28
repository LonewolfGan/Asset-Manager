export * from './watermark-fonts';
export * from './watermark-render';

import type { WatermarkConfig, NinePointPosition } from './watermark-render';

export const MAX_WATERMARK_IMAGE_BYTES = 50 * 1024 * 1024; // 50 MB

export const ACCEPTED_WATERMARK_IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/tiff',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.gif',
  '.tiff',
];

export const DEFAULT_WATERMARK_CONFIG: WatermarkConfig = {
  text: '© EverydayTools',
  fontSize: 48,
  color: '#ffffff',
  opacity: 75,
  mode: 'points',
  positions: ['bottom-right'],
  rotation: 0,
  fontId: 'inter',
  hasShadow: true,
};

export const WATERMARK_TEXT_PRESETS = [
  '© EverydayTools',
  '© Copyright',
  'CONFIDENTIEL',
  'ÉCHANTILLON',
  'BROUILLON',
  'NE PAS DIFFUSER',
  'SOUS EMBARGO',
];

export const COLOR_SWATCHES = [
  { hex: '#ffffff', label: 'Blanc Pur' },
  { hex: '#18181b', label: 'Noir Mat' },
  { hex: '#FF6B35', label: 'Signature Orange' },
  { hex: '#3b82f6', label: 'Bleu Cyan' },
  { hex: '#f59e0b', label: 'Or Subtil' },
  { hex: '#ef4444', label: 'Rouge Tampon' },
];

export const NINE_POINT_GRID: Array<{ id: NinePointPosition; label: string; shortcut: string }> = [
  { id: 'top-left', label: 'Haut Gauche', shortcut: '7' },
  { id: 'top-center', label: 'Haut Centre', shortcut: '8' },
  { id: 'top-right', label: 'Haut Droite', shortcut: '9' },
  { id: 'center-left', label: 'Milieu Gauche', shortcut: '4' },
  { id: 'center', label: 'Plein Centre', shortcut: '5' },
  { id: 'center-right', label: 'Milieu Droite', shortcut: '6' },
  { id: 'bottom-left', label: 'Bas Gauche', shortcut: '1' },
  { id: 'bottom-center', label: 'Bas Centre', shortcut: '2' },
  { id: 'bottom-right', label: 'Bas Droite', shortcut: '3' },
];

export function validateWatermarkOptions(options?: unknown): { valid: boolean; reason?: string } {
  if (!options || typeof options !== 'object') {
    return { valid: true };
  }
  const opts = options as Record<string, unknown>;
  if (opts.opacity !== undefined) {
    const op = Number(opts.opacity);
    if (!Number.isFinite(op) || op < 0 || op > 100) {
      return { valid: false, reason: 'invalid_opacity' };
    }
  }
  if (opts.fontSize !== undefined) {
    const fs = Number(opts.fontSize);
    if (!Number.isFinite(fs) || fs <= 0) {
      return { valid: false, reason: 'invalid_font_size' };
    }
  }
  return { valid: true };
}

export function cleanErrorMessage(rawError: unknown, isFr: boolean = true): string {
  const rawMsg = rawError instanceof Error ? rawError.message : String(rawError || '');
  const msg = rawMsg
    .replace(/([a-zA-Z]:)?[\\/]([a-zA-Z0-9_.-]+[\\/])+[a-zA-Z0-9_.-]*/g, '')
    .replace(/^[:\s-]+/, '')
    .trim();

  if (/sharp|vips|libvips|buffer|memory|c\+\+|segmentation/i.test(rawMsg)) {
    return isFr
      ? 'Une erreur interne est survenue lors de l’application du filigrane.'
      : 'An internal error occurred during watermark rendering.';
  }
  if (/context|canvas|blob/i.test(rawMsg)) {
    return isFr
      ? "Impossible de traiter l'image dans ce navigateur."
      : 'Unable to process image in this browser.';
  }
  return msg || (isFr ? 'Erreur lors du filigrane' : 'Watermark failed');
}
