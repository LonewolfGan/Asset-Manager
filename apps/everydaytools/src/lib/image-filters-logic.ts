export * from './image-filters-types';
export * from './image-filters-presets';

import { type FilterSettings, DEFAULT_FILTER_SETTINGS } from './image-filters-types';

export const MAX_IMAGE_FILTERS_BYTES = 50 * 1024 * 1024; // 50 MB

export const ACCEPTED_IMAGE_FILTERS_MIMES = [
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

export function isDefaultFilterSettings(s: FilterSettings): boolean {
  return (
    s.brightness === DEFAULT_FILTER_SETTINGS.brightness &&
    s.contrast === DEFAULT_FILTER_SETTINGS.contrast &&
    s.saturation === DEFAULT_FILTER_SETTINGS.saturation &&
    s.sepia === DEFAULT_FILTER_SETTINGS.sepia &&
    s.grayscale === DEFAULT_FILTER_SETTINGS.grayscale &&
    s.invert === DEFAULT_FILTER_SETTINGS.invert &&
    s.hueRotate === DEFAULT_FILTER_SETTINGS.hueRotate &&
    s.blur === DEFAULT_FILTER_SETTINGS.blur
  );
}

export function buildCssFilterString(s: FilterSettings): string {
  const parts: string[] = [];
  if (s.brightness !== 100) parts.push(`brightness(${s.brightness}%)`);
  if (s.contrast !== 100) parts.push(`contrast(${s.contrast}%)`);
  if (s.saturation !== 100) parts.push(`saturate(${s.saturation}%)`);
  if (s.sepia > 0) parts.push(`sepia(${s.sepia}%)`);
  if (s.grayscale > 0) parts.push(`grayscale(${s.grayscale}%)`);
  if (s.invert > 0) parts.push(`invert(${s.invert}%)`);
  if (s.hueRotate > 0) parts.push(`hue-rotate(${s.hueRotate}deg)`);
  if (s.blur > 0) parts.push(`blur(${s.blur}px)`);

  return parts.length > 0 ? parts.join(' ') : 'none';
}

export function getFilteredFilename(
  originalName: string,
  presetId: string | null,
  formatExt: string
): string {
  const base = originalName.replace(/\.[^.]+$/, '');
  const suffix = presetId && presetId !== 'original' ? `_${presetId}` : '_filtered';
  return `${base}${suffix}.${formatExt}`;
}

export function cleanErrorMessage(error: unknown, isFr: boolean = true): string {
  if (!error) {
    return isFr
      ? "Une erreur est survenue lors de l'application des filtres."
      : 'An error occurred while applying image filters.';
  }

  const rawMessage = error instanceof Error ? error.message : String(error);

  // Masquer les chemins de fichiers Unix/Windows
  const hasSystemPath = /(?:\/|[A-Za-z]:\\)[\w.-]+(?:\/[\w.-]+|\\)/.test(rawMessage);
  // Masquer les termes d'infrastructure internes
  const hasLowLevelDetail = /(?:sharp|libvips|segmentation|sigsegv|c\+\+|buffer|memory|glibc|heap|stack|spawn|fork)/i.test(
    rawMessage
  );

  if (hasSystemPath || hasLowLevelDetail) {
    return isFr
      ? "Erreur lors de l'application des filtres. Veuillez vérifier le fichier source."
      : 'Error applying image filters. Please verify the source file.';
  }

  return rawMessage;
}

export interface RenderFilteredResult {
  blob: Blob;
  width: number;
  height: number;
}

export async function renderFilteredBlob(
  file: File,
  settings: FilterSettings,
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp',
  quality: number = 0.95
): Promise<RenderFilteredResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas 2D context non disponible'));
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.filter = buildCssFilterString(settings);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Échec de la génération du blob image'));
            return;
          }
          resolve({ blob, width, height });
        },
        mimeType,
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Impossible de charger l'image source"));
    };
    img.src = url;
  });
}
