export const MAX_FLIP_ROTATE_BYTES = 50 * 1024 * 1024; // 50 MB

export const ACCEPTED_FLIP_ROTATE_MIMES = [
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

export function normalizeRotation(angle: number): number {
  const mod = angle % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function getTransformCss(rotation: number, flipH: boolean, flipV: boolean): string {
  const parts: string[] = [];
  if (rotation !== 0) {
    parts.push(`rotate(${rotation}deg)`);
  }
  const scaleX = flipH ? -1 : 1;
  const scaleY = flipV ? -1 : 1;
  if (scaleX !== 1 || scaleY !== 1) {
    parts.push(`scale(${scaleX}, ${scaleY})`);
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

export interface TransformState {
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  format: 'image/png' | 'image/jpeg' | 'image/webp';
}

export const INITIAL_TRANSFORM_STATE: TransformState = {
  rotation: 0,
  flipH: false,
  flipV: false,
  format: 'image/png',
};

export function validateFlipRotateOptions(options?: unknown): { valid: boolean; reason?: string } {
  if (!options || typeof options !== 'object') {
    return { valid: true };
  }
  const opts = options as Record<string, unknown>;
  if (opts.rotation !== undefined && !Number.isFinite(Number(opts.rotation))) {
    return { valid: false, reason: 'non_finite_rotation' };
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
      ? 'Une erreur interne est survenue lors de la transformation.'
      : 'An internal error occurred during image transformation.';
  }
  if (/context|canvas|blob/i.test(rawMsg)) {
    return isFr
      ? "Impossible de traiter l'image dans ce navigateur."
      : 'Unable to process image in this browser.';
  }
  if (/rotation|invalid|format/i.test(rawMsg)) {
    return isFr
      ? 'Paramètres de rotation ou format invalides.'
      : 'Invalid rotation parameters or image format.';
  }
  return msg || (isFr ? 'Erreur lors de la transformation.' : 'Error during transformation.');
}

export function getSwappedDimensions(
  w: number,
  h: number,
  rotation: number
): { w: number; h: number; isSwapped: boolean } {
  const norm = normalizeRotation(rotation);
  if (norm === 0 || norm === 180) {
    return { w, h, isSwapped: false };
  }
  if (norm === 90 || norm === 270) {
    return { w: h, h: w, isSwapped: true };
  }
  const rad = (norm * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  const newW = Math.round(w * cos + h * sin);
  const newH = Math.round(w * sin + h * cos);
  return { w: newW, h: newH, isSwapped: false };
}

import { formatTransformedFilename } from './output-naming';

export function getOutputFilename(originalName: string, ext: string): string {
  return formatTransformedFilename(originalName, 'rotated', { extension: ext });
}

export async function flipRotateImageInBrowser(
  file: File,
  rotation: number,
  flipH: boolean,
  flipV: boolean,
  mimeType: string = 'image/png',
  quality: number = 0.92
): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context not available');
    }

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to load image in browser'));
      image.src = file.name && !url.includes(file.name) ? `${url}#${file.name}` : url;
    });

    const norm = normalizeRotation(rotation);
    const { w: newW, h: newH } = getSwappedDimensions(img.naturalWidth, img.naturalHeight, norm);

    canvas.width = newW;
    canvas.height = newH;

    if (mimeType === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect?.(0, 0, newW, newH);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.translate(newW / 2, newH / 2);
    ctx.rotate((norm * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) {
            resolve(b);
          } else {
            reject(new Error('Canvas export to blob failed'));
          }
        },
        mimeType || 'image/png',
        quality
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
