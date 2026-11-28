import { apiUrl, formatFetchError } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';

export interface PdfToOdtResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
}

export interface PdfFileValidationResult {
  isValid: boolean;
  errorTitle?: string;
  errorDesc?: string;
}

export interface PdfToOdtOptions {
  locale?: string;
}

export const getSourceFormat = (_isFr: boolean): ConversionFormat => ({
  name: 'PDF',
  extension: 'pdf',
  icon: '/icons/pdf.svg',
  color: 'var(--accent, #dc2626)',
  subLabel: 'Adobe Acrobat',
});

export const getTargetFormat = (_isFr: boolean): ConversionFormat => ({
  name: 'ODT',
  extension: 'odt',
  icon: '/icons/odt.svg',
  color: 'var(--accent, #0d9488)',
  subLabel: 'OpenDocument Text',
});

const MAX_PDF_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export function buildOdtFilename(filename: string): string {
  const clean = filename.replace(/[/\\?%*:|"<>]/g, '').trim();
  const baseName = clean.replace(/\.pdf$/i, '').replace(/^\.+/, '').trim();
  const safeBase = baseName || 'document';
  return `${safeBase}.odt`;
}

export function validatePdfFile(
  selectedFile: File,
  isFr: boolean
): PdfFileValidationResult {
  const name = selectedFile.name.toLowerCase();
  const isPdfExt = name.endsWith('.pdf');
  const isPdfMime =
    selectedFile.type === 'application/pdf' ||
    selectedFile.type === 'application/x-pdf';

  const isPdf = isPdfExt || isPdfMime;

  if (!isPdf) {
    return {
      isValid: false,
      errorTitle: isFr ? 'Format non supporté' : 'Unsupported format',
      errorDesc: isFr
        ? 'Veuillez sélectionner un document PDF (.pdf) valide.'
        : 'Please select a valid PDF (.pdf) file.',
    };
  }

  if (selectedFile.size > MAX_PDF_FILE_SIZE) {
    return {
      isValid: false,
      errorTitle: isFr ? 'Fichier trop volumineux' : 'File too large',
      errorDesc: isFr
        ? 'Le fichier dépasse la taille maximale autorisée de 50 Mo.'
        : 'File exceeds the maximum allowed size of 50 MB.',
    };
  }

  return { isValid: true };
}

export async function convertPdfToOdt(
  file: File,
  options: {
    isFr?: boolean;
    errorFallback?: string;
    skipDelay?: boolean;
    signal?: AbortSignal;
  } = {}
): Promise<PdfToOdtResult> {
  const { isFr = false, errorFallback, signal } = options;

  if (signal?.aborted) {
    throw new DOMException('Operation aborted', 'AbortError');
  }

  const fd = new FormData();
  fd.append('file', file);

  const endpoint = apiUrl('/api/convert/pdf-to-odt');
  const fallbackEndpoint = apiUrl('/convert/pdf-to-odt');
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
        fd.append('targetFormat', 'odt');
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
          ? 'Échec de la conversion du document PDF en ODT. Veuillez vérifier votre fichier.'
          : 'Failed to convert PDF document to ODT. Please check your file.')
    );
  }

  const blob = await res.blob();
  const filename = buildOdtFilename(file.name);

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

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'Ko', 'Mo', 'Go'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}
