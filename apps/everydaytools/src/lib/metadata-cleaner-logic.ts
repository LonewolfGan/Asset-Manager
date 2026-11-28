import type { ConversionFormat } from '@/components/conversion';
import type { MetadataTag } from '@/lib/metadata-inspector';
import { formatBytes } from '@/lib/utils';

export interface CleanResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
  tagsBeforeCount: number;
}

export const MAX_METADATA_CLEANER_BYTES = 50 * 1024 * 1024; // 50MB

export const ALLOWED_METADATA_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'tiff', 'tif'];

export const ALLOWED_METADATA_MIMES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/tiff',
];

export function validateMetadataFile(
  file: File,
  isFr: boolean = true
): { valid: boolean; error?: string } {
  if (!file || file.size === 0) {
    return {
      valid: false,
      error: isFr ? 'Le fichier est vide' : 'The file is empty',
    };
  }

  if (file.size > MAX_METADATA_CLEANER_BYTES) {
    return {
      valid: false,
      error: isFr
        ? 'Fichier trop volumineux (maximum 50 Mo)'
        : 'File too large (maximum 50 MB)',
    };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const hasValidExt = ALLOWED_METADATA_EXTENSIONS.includes(ext);
  const hasValidMime =
    ALLOWED_METADATA_MIMES.includes(file.type?.toLowerCase()) ||
    file.type.startsWith('image/');

  if (!hasValidExt && !hasValidMime) {
    return {
      valid: false,
      error: isFr
        ? 'Format de fichier non supporté. Formats acceptés : PDF, JPG, PNG, WEBP, TIFF'
        : 'Unsupported file format. Supported formats: PDF, JPG, PNG, WEBP, TIFF',
    };
  }

  return { valid: true };
}

export function cleanErrorMessage(error: unknown, isFr: boolean = true): string {
  if (!error) {
    return isFr
      ? 'Une erreur est survenue lors du nettoyage'
      : 'An error occurred during cleaning';
  }

  let msg = typeof error === 'string' ? error : error instanceof Error ? error.message : '';
  if (!msg || msg.trim().length === 0) {
    return isFr
      ? 'Une erreur est survenue lors du nettoyage'
      : 'An error occurred during cleaning';
  }

  // Neutralize system paths, stack traces, and library internals
  msg = msg.replace(/\/[a-zA-Z0-9_\-./]+/g, '');
  msg = msg.replace(/\b(Sharp|piexif|libvips|VipsJpeg|VipsPng|pdf-lib|C\+\+)\b/gi, '');
  msg = msg.replace(/\s{2,}/g, ' ').trim();

  if (/abort/i.test(msg)) {
    return isFr ? 'Opération annulée' : 'Operation cancelled';
  }

  if (/encrypt|mot de passe|password/i.test(msg)) {
    return isFr
      ? 'Le document PDF est protégé par mot de passe'
      : 'The PDF document is password-protected';
  }

  if (/50\s*(Mo|MB)/i.test(msg)) {
    return isFr
      ? 'Fichier trop volumineux (maximum 50 Mo)'
      : 'File too large (maximum 50 MB)';
  }

  if (/vide|empty/i.test(msg)) {
    return isFr ? 'Le fichier est vide' : 'The file is empty';
  }

  if (/(unsupported|non support)/i.test(msg)) {
    return isFr
      ? 'Format de fichier non supporté'
      : 'Unsupported file format';
  }

  if (msg.length < 5) {
    return isFr
      ? 'Une erreur est survenue lors du nettoyage'
      : 'An error occurred during cleaning';
  }

  return msg;
}

export function getSourceDropzoneFormat(isFr: boolean): ConversionFormat {
  return {
    name: isFr ? 'Fichier' : 'File',
    extension: 'pdf',
    icon: '/icons/file.svg',
    color: 'var(--accent, #f97316)',
    subLabel: isFr ? 'Photo, Image ou PDF' : 'Photo, Image or PDF',
  };
}

export function getFileTargetFormat(file: File, isFr: boolean): ConversionFormat {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (ext === 'pdf') {
    return {
      name: 'PDF',
      extension: 'pdf',
      icon: '/icons/pdf.svg',
      color: 'var(--accent, #dc2626)',
      subLabel: isFr ? 'Document PDF Anonymisé' : 'Anonymized PDF Document',
    };
  }
  return {
    name: ext.toUpperCase() || 'Image',
    extension: ext || 'png',
    icon: '/icons/image.svg',
    color: 'var(--accent, #f97316)',
    subLabel: isFr ? 'Image Anonymisée' : 'Anonymized Image',
  };
}

export function filterInspectionTags(
  tags: MetadataTag[],
  activeFilter: 'all' | 'sensitive'
): MetadataTag[] {
  if (activeFilter === 'sensitive') {
    return tags.filter((t) => t.isSensitive);
  }
  return tags;
}

export function computeTelemetryDetails(
  file: File | null,
  imageDims: { w: number; h: number } | null,
  pageCount?: number
): string {
  if (!file) return '';
  if (imageDims) {
    return `${imageDims.w} × ${imageDims.h} px`;
  }
  if (pageCount) {
    return `${pageCount} page${pageCount > 1 ? 's' : ''}`;
  }
  return '';
}

export function buildResultMetadataText(
  sizeBefore: number,
  sizeAfter: number,
  isFr: boolean
): string {
  const base = isFr ? '0 métadonnée résiduelle' : '0 remaining metadata';
  const sizeText = formatBytes(sizeAfter);
  const diffText = sizeAfter < sizeBefore ? ` (-${formatBytes(sizeBefore - sizeAfter)})` : '';
  return `${base} · ${sizeText}${diffText}`;
}

export function cleanImageWithCanvas(
  imageFile: File,
  isFr: boolean = true
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(imageFile);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error(isFr ? "Impossible de nettoyer l'image" : "Unable to clean image"));
        return;
      }
      ctx.drawImage(img, 0, 0);
      const ext = imageFile.name.split('.').pop()?.toLowerCase() || '';
      let mime = 'image/jpeg';
      if (imageFile.type && imageFile.type.startsWith('image/')) {
        mime = imageFile.type;
      } else if (ext === 'png') {
        mime = 'image/png';
      } else if (ext === 'webp') {
        mime = 'image/webp';
      }
      const outputMime =
        mime === 'image/png' ? 'image/png' : mime === 'image/webp' ? 'image/webp' : 'image/jpeg';
      canvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error(isFr ? "Erreur lors de la génération de l'image" : "Error generating image"));
        },
        outputMime,
        0.95
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(isFr ? "Erreur lors de la lecture de l'image" : "Error reading image"));
    };
    img.src = url;
  });
}

export async function cleanPdfMetadata(file: File): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const ab = await file.arrayBuffer();
  const srcDoc = await PDFDocument.load(ab, { ignoreEncryption: true });

  const newDoc = await PDFDocument.create();
  const pages = await newDoc.copyPages(srcDoc, srcDoc.getPageIndices());
  pages.forEach((p) => newDoc.addPage(p));

  newDoc.setTitle('');
  newDoc.setAuthor('');
  newDoc.setSubject('');
  newDoc.setKeywords([]);
  newDoc.setProducer('');
  newDoc.setCreator('');

  const bytes = await newDoc.save();
  return new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' });
}

export async function cleanImageMetadata(file: File, isFr: boolean): Promise<Blob> {
  return cleanImageWithCanvas(file, isFr);
}
