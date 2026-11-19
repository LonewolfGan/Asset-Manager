import { apiUrl, formatFetchError } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';

export interface OdtToPdfResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
}

export interface OdtFileValidationResult {
  isValid: boolean;
  errorTitle?: string;
  errorDesc?: string;
}

export interface OdtToPdfOptions {
  pdfa?: boolean;
}

export const getSourceFormat = (_isFr: boolean): ConversionFormat => ({
  name: 'ODT',
  extension: 'odt',
  icon: '/icons/odt.svg',
  color: 'var(--accent, #0d9488)',
  subLabel: 'OpenDocument Text',
});

export const getTargetFormat = (_isFr: boolean): ConversionFormat => ({
  name: 'PDF',
  extension: 'pdf',
  icon: '/icons/pdf.svg',
  color: 'var(--accent, #dc2626)',
  subLabel: 'Adobe Acrobat',
});

const MAX_ODT_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export function buildPdfFilename(filename: string): string {
  const clean = filename.replace(/[/\\?%*:|"<>]/g, '').trim();
  const baseName = clean.replace(/\.(odt|fodt)$/i, '').replace(/^\.+/, '').trim();
  const safeBase = baseName || 'document';
  return `${safeBase}.pdf`;
}

export function validateOdtFile(
  selectedFile: File,
  isFr: boolean
): OdtFileValidationResult {
  const name = selectedFile.name.toLowerCase();
  const isOdtExt = name.endsWith('.odt') || name.endsWith('.fodt');
  const isOdtMime =
    selectedFile.type === 'application/vnd.oasis.opendocument.text' ||
    selectedFile.type === 'application/vnd.oasis.opendocument.text-flat-xml';

  const isOdt = isOdtExt || isOdtMime;

  if (!isOdt) {
    return {
      isValid: false,
      errorTitle: isFr ? 'Format non supporté' : 'Unsupported format',
      errorDesc: isFr
        ? 'Veuillez sélectionner un fichier OpenDocument Text (.odt, .fodt) valide.'
        : 'Please select a valid OpenDocument Text (.odt, .fodt) file.',
    };
  }

  if (selectedFile.size > MAX_ODT_FILE_SIZE) {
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

export async function convertOdtToPdf(
  file: File,
  options: {
    isFr?: boolean;
    errorFallback?: string;
    skipDelay?: boolean;
    pdfa?: boolean;
    signal?: AbortSignal;
  } = {}
): Promise<OdtToPdfResult> {
  const { isFr = false, errorFallback, pdfa = false, signal } = options;
  const fd = new FormData();
  fd.append('file', file);
  if (pdfa) {
    fd.append('pdfa', 'true');
  }

  const endpoint = apiUrl('/api/convert/odt-to-pdf');
  const fallbackEndpoint = apiUrl('/convert/odt-to-pdf');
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
        fd.append('targetFormat', 'pdf');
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
          ? 'Échec de la conversion du document ODT en PDF. Veuillez vérifier votre fichier.'
          : 'Failed to convert ODT document to PDF. Please check your file.')
    );
  }

  const blob = await res.blob();
  const filename = buildPdfFilename(file.name);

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
  }, 10000);
}
