import { apiUrl, formatFetchError } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';

export interface EpubToWordResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
}

export interface EpubFileValidationResult {
  isValid: boolean;
  errorTitle?: string;
  errorDesc?: string;
}

export interface EpubToWordOptions {
  isFr?: boolean;
}

export const getSourceFormat = (_isFr: boolean): ConversionFormat => ({
  name: 'EPUB',
  extension: 'epub',
  icon: '/icons/epub.svg',
  color: 'var(--accent, #8b5cf6)',
  subLabel: 'Digital E-Book (.epub)',
});

export const getTargetFormat = (_isFr: boolean): ConversionFormat => ({
  name: 'Word',
  extension: 'docx',
  icon: '/icons/word.svg',
  color: 'var(--accent, #2563eb)',
  subLabel: 'Microsoft Word (.docx)',
});

const MAX_EPUB_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'Ko', 'Mo', 'Go'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const val = parseFloat((bytes / Math.pow(k, i)).toFixed(2));
  return `${val} ${sizes[i]}`;
}

export function buildWordFilename(filename: string): string {
  if (!filename || typeof filename !== 'string') return 'document.docx';
  const baseOnly = filename.replace(/^.*[/\\]/, '');
  const clean = baseOnly.replace(/[/\\?%*:|"<>]/g, '').trim();
  const baseName = clean.replace(/\.(epub|docx)$/i, '').replace(/^\.+/, '').trim();
  const safeBase = baseName || 'document';
  return `${safeBase}.docx`;
}

export function validateEpubFile(
  selectedFile: File,
  isFr: boolean
): EpubFileValidationResult {
  const name = selectedFile.name.toLowerCase();
  const isEpubExt = name.endsWith('.epub');
  const isEpubMime =
    selectedFile.type === 'application/epub+zip' ||
    selectedFile.type === 'application/zip' ||
    selectedFile.type === 'application/x-zip-compressed';

  const isEpub = isEpubExt || isEpubMime;

  if (!isEpub) {
    return {
      isValid: false,
      errorTitle: isFr ? 'Format non supporté' : 'Unsupported format',
      errorDesc: isFr
        ? 'Veuillez sélectionner un fichier e-book EPUB (.epub) valide.'
        : 'Please select a valid EPUB e-book (.epub) file.',
    };
  }

  if (selectedFile.size > MAX_EPUB_FILE_SIZE) {
    return {
      isValid: false,
      errorTitle: isFr ? 'Fichier trop volumineux' : 'File too large',
      errorDesc: isFr
        ? 'Le fichier dépasse la taille maximale autorisée de 50 Mo.'
        : 'File exceeds maximum allowed size of 50 MB.',
    };
  }

  return { isValid: true };
}

export async function convertEpubToWord(
  file: File,
  options: {
    isFr?: boolean;
    errorFallback?: string;
    signal?: AbortSignal;
  } = {}
): Promise<EpubToWordResult> {
  const { isFr = false, errorFallback, signal } = options;

  if (signal?.aborted) {
    throw new DOMException('Operation aborted', 'AbortError');
  }

  const fd = new FormData();
  fd.append('file', file);

  const endpoint = apiUrl('/api/convert/epub-to-word');
  const fallbackEndpoint = apiUrl('/convert/epub-to-word');
  const legacyEndpoint = apiUrl('/api/tools/document-convert');

  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      body: fd,
      signal,
    });
    if (!res.ok && res.status === 404) {
      res = await fetch(fallbackEndpoint, {
        method: 'POST',
        body: fd,
        signal,
      });
      if (!res.ok && res.status === 404) {
        fd.append('targetFormat', 'docx');
        res = await fetch(legacyEndpoint, {
          method: 'POST',
          body: fd,
          signal,
        });
      }
    }
  } catch (err) {
    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }
    throw new Error(formatFetchError(err, isFr));
  }

  if (!res.ok) {
    const errJson = (await res.json().catch(() => ({}))) as {
      error?: string;
      message?: string;
    };
    throw new Error(
      errJson.message ??
        errJson.error ??
        errorFallback ??
        (isFr
          ? 'Échec de la conversion du livre EPUB en Word. Veuillez vérifier votre fichier.'
          : 'Failed to convert EPUB e-book to Word. Please check your file.')
    );
  }

  const blob = await res.blob();
  const filename = buildWordFilename(file.name);

  return {
    blob,
    filename,
    sizeAfter: blob.size,
    sizeBefore: file.size,
  };
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export function openPreview(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener,noreferrer');
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
