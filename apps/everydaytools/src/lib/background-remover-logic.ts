import type React from 'react';
import type { ConversionFormat } from '@/components/conversion';

export const MAX_BACKGROUND_IMAGE_BYTES = 20 * 1024 * 1024; // 20 MB

export const ALLOWED_BACKGROUND_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

export function validateBackgroundFile(
  file: File,
  isFr: boolean = true
): { valid: boolean; error?: string } {
  if (!file || typeof file !== 'object') {
    return {
      valid: false,
      error: isFr
        ? 'Aucun fichier fourni pour le détourage.'
        : 'No file provided for background removal.',
    };
  }

  if (file.size > MAX_BACKGROUND_IMAGE_BYTES) {
    return {
      valid: false,
      error: isFr
        ? `L'image dépasse la limite maximale autorisée de 20 Mo (${(file.size / (1024 * 1024)).toFixed(1)} Mo).`
        : `Image exceeds the 20 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  const mime = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  const hasValidExt = /\.(jpe?g|png|webp)$/i.test(name);
  const hasValidMime = ALLOWED_BACKGROUND_MIMES.includes(mime);

  if (!hasValidMime && !hasValidExt) {
    return {
      valid: false,
      error: isFr
        ? 'Format non supporté. Formats acceptés : PNG, JPEG, WebP.'
        : 'Unsupported format. Accepted formats: PNG, JPEG, WebP.',
    };
  }

  return { valid: true };
}

export function cleanErrorMessage(error: unknown, isFr: boolean = true): string {
  if (!error) {
    return isFr
      ? "Une erreur est survenue lors du détourage de l'image. Veuillez vérifier le fichier et réessayer."
      : 'An error occurred during background removal. Please check the file and try again.';
  }
  const rawMsg = typeof error === 'string' ? error : error instanceof Error ? error.message : String(error);
  const lower = rawMsg.toLowerCase();
  const hasInfrastructureLeak =
    lower.includes('rembg') ||
    lower.includes('onnx') ||
    lower.includes('u2net') ||
    lower.includes('isnet') ||
    lower.includes('python') ||
    lower.includes('traceback') ||
    lower.includes('/tmp/') ||
    lower.includes('/home/') ||
    lower.includes('/var/') ||
    lower.includes('c++') ||
    lower.includes('execfile');

  if (hasInfrastructureLeak) {
    return isFr
      ? "Une erreur est survenue lors du détourage de l'image. Veuillez réessayer avec une autre image."
      : 'An error occurred during background removal. Please try again with another image.';
  }
  return rawMsg;
}

export interface ColorPreset {
  id: string;
  name: string;
  value: string;
  type: 'color' | 'gradient';
  gradientCss?: string;
  category: 'neutral' | 'pastel' | 'vibrant';
}

export const COLOR_PRESETS: ColorPreset[] = [
  { id: 'white', name: 'Blanc E-commerce', value: '#ffffff', type: 'color', category: 'neutral' },
  { id: 'black', name: 'Noir Studio', value: '#0f172a', type: 'color', category: 'neutral' },
  { id: 'gray-light', name: 'Gris Clair', value: '#f1f5f9', type: 'color', category: 'neutral' },
  { id: 'gray-warm', name: 'Gris Chaud', value: '#e2e8f0', type: 'color', category: 'neutral' },
  { id: 'blue-soft', name: 'Bleu Doux', value: '#dbeafe', type: 'color', category: 'pastel' },
  { id: 'emerald-soft', name: 'Menthe Pastelle', value: '#d1fae5', type: 'color', category: 'pastel' },
  { id: 'amber-soft', name: 'Sable Chaud', value: '#fef3c7', type: 'color', category: 'pastel' },
  { id: 'rose-soft', name: 'Rose Poudré', value: '#ffe4e6', type: 'color', category: 'pastel' },
  {
    id: 'grad-sunset',
    name: 'Coucher de Soleil',
    value: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)',
    type: 'gradient',
    gradientCss: 'linear-gradient(135deg, #f97316 0%, #ec4899 100%)',
    category: 'vibrant',
  },
  {
    id: 'grad-ocean',
    name: 'Océan Pacifique',
    value: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)',
    type: 'gradient',
    gradientCss: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)',
    category: 'vibrant',
  },
  {
    id: 'grad-violet',
    name: 'Aurore Violette',
    value: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
    type: 'gradient',
    gradientCss: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
    category: 'vibrant',
  },
];

export type BackgroundMode = 'transparent' | 'color' | 'image' | 'gradient' | 'blur';

export interface ExportSettings {
  mode: BackgroundMode;
  color?: string;
  gradientId?: string;
}

export type CompositeBackground =
  | string
  | { type: 'color'; color: string }
  | { type: 'image'; source: Blob | string }
  | ExportSettings;

import { formatTransformedFilename } from './output-naming';

export function getOutputFilename(originalName: string, mode: BackgroundMode | string): string {
  if (mode === 'transparent') {
    return formatTransformedFilename(originalName, 'no-bg', { extension: 'png' });
  }
  const suffix = mode === 'image' ? 'custom' : mode;
  return formatTransformedFilename(originalName, 'no-bg', { extension: 'png', suffix });
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Erreur de chargement d’image'));
    img.src = src;
  });
}

async function decodeSource(source: Blob | string): Promise<{ img: ImageBitmap | HTMLImageElement; w: number; h: number }> {
  if (typeof source !== 'string' && typeof createImageBitmap === 'function') {
    const img = await createImageBitmap(source);
    return { img, w: img.width, h: img.height };
  }
  const src = typeof source === 'string' ? source : URL.createObjectURL(source);
  try {
    const img = await loadImage(src);
    return { img, w: img.naturalWidth || img.width, h: img.naturalHeight || img.height };
  } finally {
    if (typeof source !== 'string') {
      URL.revokeObjectURL(src);
    }
  }
}

export async function compositeImage(
  cutoutSource: Blob | string,
  bg: CompositeBackground
): Promise<Blob> {
  const cutout = await decodeSource(cutoutSource);
  let bgDecoded: { img: ImageBitmap | HTMLImageElement; w: number; h: number } | null = null;

  try {
    const w = cutout.w;
    const h = cutout.h;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Impossible d’initialiser le contexte Canvas');

    // 1. Draw Background
    if (typeof bg === 'object' && 'type' in bg && bg.type === 'image') {
      bgDecoded = await decodeSource(bg.source);
      const scale = Math.max(w / bgDecoded.w, h / bgDecoded.h);
      const drawW = bgDecoded.w * scale;
      const drawH = bgDecoded.h * scale;
      const drawX = (w - drawW) / 2;
      const drawY = (h - drawH) / 2;
      ctx.drawImage(bgDecoded.img, drawX, drawY, drawW, drawH);
    } else {
      const color = typeof bg === 'string' ? bg : (bg.color || '#ffffff');
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Draw Cutout Subject on top
    ctx.drawImage(cutout.img, 0, 0, w, h);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Erreur lors de la génération de l’image'));
      }, 'image/png');
    });
  } finally {
    if ('close' in cutout.img && typeof (cutout.img as any).close === 'function') {
      (cutout.img as any).close();
    }
    if (bgDecoded && 'close' in bgDecoded.img && typeof (bgDecoded.img as any).close === 'function') {
      (bgDecoded.img as any).close();
    }
  }
}

export const IMAGE_FORMAT: ConversionFormat = {
  name: 'Image',
  extension: 'png',
  icon: '/icons/image.svg',
  color: '#FF6B35',
  subLabel: 'PNG, JPEG, WebP',
};

export type BackgroundRemovalMode = 'auto' | 'logo' | 'photo';

export type ItemStatus = 'pending' | 'processing' | 'done' | 'error';

export interface QueueItem {
  id: string;
  file: File;
  status: ItemStatus;
  mode?: BackgroundRemovalMode;
  previewUrl: string;
  resultUrl?: string;
  resultBlob?: Blob;
  dims?: { w: number; h: number };
  error?: string;
}

export type ViewMode = 'split' | 'cutout' | 'original';

export type BackdropType = 'transparent' | 'white' | 'dark' | 'neutral' | 'custom' | 'image';

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function getStageBackgroundStyle(
  viewMode: ViewMode,
  backdropType: BackdropType,
  customColor: string,
  customBgUrl: string | null
): React.CSSProperties {
  if (viewMode === 'original') {
    return { backgroundColor: '#f8f9fa' };
  }
  if (backdropType === 'white') return { backgroundColor: '#ffffff' };
  if (backdropType === 'dark') return { backgroundColor: '#18181b' };
  if (backdropType === 'neutral') return { backgroundColor: '#f4f4f5' };
  if (backdropType === 'custom') return { backgroundColor: customColor };
  if (backdropType === 'image' && customBgUrl) {
    return {
      backgroundImage: `url(${customBgUrl})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    };
  }
  return {
    backgroundImage:
      'repeating-conic-gradient(rgba(0,0,0,0.06) 0% 25%, transparent 0% 50%)',
    backgroundSize: '18px 18px',
    backgroundPosition: '0 0, 9px 9px',
  };
}
