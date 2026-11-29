import type { ConversionFormat } from '@/components/conversion';
import { formatTransformedFilename } from './output-naming';

export interface SupportedLanguage {
  code: string;
  label: string;
}

export interface OcrResult {
  text: string;
  filename: string;
  blob: Blob;
  sizeBefore: number;
  sizeAfter: number;
  wordCount: number;
  charCount: number;
}

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export const getSupportedLanguages = (isFr: boolean): SupportedLanguage[] => [
  { code: 'ara+fra+eng', label: isFr ? 'Français, Arabe & Anglais (Auto)' : 'French, Arabic & English (Auto)' },
  { code: 'fra+eng', label: isFr ? 'Français & Anglais (Auto)' : 'French & English (Auto)' },
  { code: 'ara', label: isFr ? 'Arabe' : 'Arabic' },
  { code: 'fra', label: isFr ? 'Français' : 'French' },
  { code: 'eng', label: isFr ? 'Anglais' : 'English' },
  { code: 'spa', label: isFr ? 'Espagnol' : 'Spanish' },
  { code: 'deu', label: isFr ? 'Allemand' : 'German' },
  { code: 'ita', label: isFr ? 'Italien' : 'Italian' },
  { code: 'por', label: isFr ? 'Portugais' : 'Portuguese' },
];

export const getSourceFormat = (isFr: boolean): ConversionFormat => ({
  name: isFr ? 'Image' : 'Image',
  extension: 'png, jpg, webp',
  icon: '/icons/image.svg',
  color: '#10B981',
  subLabel: 'JPG, PNG, WEBP, TIFF, BMP, GIF',
});

export const getTargetFormat = (isFr: boolean): ConversionFormat => ({
  name: isFr ? 'Texte' : 'Text',
  extension: 'txt',
  icon: '/icons/txt.svg',
  color: '#4B5563',
  subLabel: isFr ? 'Texte brut extrait (UTF-8)' : 'Extracted raw text (UTF-8)',
});

export function validateImageFile(selectedFile: File, isFr = false): FileValidationResult {
  const isImage =
    selectedFile.type.startsWith('image/') ||
    /\.(jpe?g|png|webp|bmp|tiff?|gif)$/i.test(selectedFile.name);

  if (!isImage) {
    return {
      isValid: false,
      error: isFr
        ? 'Veuillez sélectionner un fichier image valide (JPG, PNG, WEBP, TIFF, BMP, GIF).'
        : 'Please select a valid image file (JPG, PNG, WEBP, TIFF, BMP, GIF).',
    };
  }

  if (selectedFile.size > 20 * 1024 * 1024) {
    return {
      isValid: false,
      error: isFr
        ? "L'image dépasse la taille maximale autorisée de 20 Mo."
        : 'Image exceeds maximum allowed size of 20 MB.',
    };
  }

  return { isValid: true };
}

export function buildOcrFilename(originalName: string, _isFr = false): string {
  return formatTransformedFilename(originalName || 'ocr', 'ocr', { extension: 'txt' });
}

export function calculateOcrStats(text: string): { wordCount: number; charCount: number } {
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const charCount = text.length;
  return { wordCount, charCount };
}
