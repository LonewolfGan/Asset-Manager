import { apiUrl } from '@/lib/apiBase';
import { downloadBlob } from '@/lib/download';
import type { ConversionFormat } from '@/components/conversion';

export const HTML_MIME_TYPE = 'text/html; charset=utf-8';

export interface PdfToHtmlExecuteOptions {
  isFr?: boolean;
  signal?: AbortSignal;
  onProgress?: (progress: { percent: number; stage?: string; message?: string }) => void;
}

export interface PdfToHtmlMetadata {
  pageCount?: number;
  originalSize: number;
  resultSize: number;
}

export interface PdfToHtmlConversionResult {
  data: Blob;
  filename: string;
  originalSize: number;
  resultSize: number;
  mimeType: string;
  metadata: PdfToHtmlMetadata;
}

export const getSourceFormat = (isFr: boolean): ConversionFormat => ({
  name: 'PDF',
  extension: 'pdf',
  icon: '/icons/pdf.svg',
  color: '#EC1C24',
  subLabel: isFr ? 'Document Adobe Acrobat' : 'Adobe Acrobat Document',
});

export const getTargetFormat = (isFr: boolean): ConversionFormat => ({
  name: 'HTML',
  extension: 'html',
  icon: '/icons/html.svg',
  color: '#E34F26',
  subLabel: isFr ? 'Page web HTML5' : 'HTML5 Webpage',
});

export function buildHtmlFilename(originalName: string): string {
  if (!originalName || !originalName.trim()) {
    return 'document.html';
  }

  const base = originalName
    .replace(/[/\\]/g, '')
    .replace(/[:*?"<>|]/g, '')
    .replace(/\.(pdf|html)$/i, '')
    .trim();

  return `${base || 'document'}.html`;
}

export function validatePdfFile(
  file: File,
  isFr: boolean
): { isValid: boolean; errorDesc?: string } {
  if (!file) {
    return {
      isValid: false,
      errorDesc: isFr ? 'Aucun fichier sélectionné.' : 'No file selected.',
    };
  }

  if (file.size === 0) {
    return {
      isValid: false,
      errorDesc: isFr
        ? 'Le fichier PDF sélectionné est vide.'
        : 'The selected PDF file is empty.',
    };
  }

  const MAX_SIZE = 50 * 1024 * 1024;
  if (file.size > MAX_SIZE) {
    return {
      isValid: false,
      errorDesc: isFr
        ? 'Le fichier PDF dépasse la limite maximale autorisée de 50 Mo.'
        : 'The PDF file exceeds the maximum allowed limit of 50 MB.',
    };
  }

  const isPdfExtension = /\.pdf$/i.test(file.name);
  const isPdfMime = file.type === 'application/pdf' || file.type === '';

  if (!isPdfExtension && !isPdfMime) {
    return {
      isValid: false,
      errorDesc: isFr
        ? 'Veuillez sélectionner un document PDF valide (.pdf).'
        : 'Please select a valid PDF document (.pdf).',
    };
  }

  return { isValid: true };
}

export function cleanErrorMessage(err: unknown, isFr: boolean): string {
  const rawMsg = err instanceof Error ? err.message : String(err || '');

  // Strip path and framework leaks
  const sanitized = rawMsg
    .replace(/(\/[\w.-]+)+/g, '')
    .replace(/\b(libreoffice|soffice|impress|pymupdf|pdf2docx|fitz|python|processpool|docker|oracle|vm)\b/gi, 'engine')
    .trim();

  if (/invalid|corrupt/i.test(sanitized)) {
    return isFr
      ? 'Le document PDF est corrompu ou illisible.'
      : 'The PDF document is invalid or corrupted.';
  }

  if (/encrypted|password/i.test(sanitized)) {
    return isFr
      ? 'Le document PDF est protégé par un mot de passe.'
      : 'The PDF document is password-protected.';
  }

  if (/limit|payload|too large/i.test(sanitized)) {
    return isFr
      ? 'Le fichier dépasse la taille maximale autorisée (50 Mo).'
      : 'The file exceeds the maximum allowed limit (50 MB).';
  }

  if (
    sanitized.toLowerCase().includes('engine') ||
    sanitized.toLowerCase().includes('internal') ||
    sanitized.toLowerCase().includes('failed') ||
    sanitized.toLowerCase().includes('crash')
  ) {
    return isFr
      ? 'La conversion du document PDF en page web HTML5 a échoué. Veuillez vérifier le fichier et réessayer.'
      : 'PDF to HTML conversion failed. Please verify the document and try again.';
  }

  return isFr
    ? sanitized || 'La conversion du document PDF en page web HTML5 a échoué. Veuillez vérifier le fichier et réessayer.'
    : sanitized || 'PDF to HTML conversion failed. Please verify the document and try again.';
}

export async function convertPdfToHtml(
  file: File,
  options?: PdfToHtmlExecuteOptions,
  baseUrl?: string
): Promise<PdfToHtmlConversionResult> {
  const isFr = options?.isFr ?? false;
  const validation = validatePdfFile(file, isFr);
  if (!validation.isValid) {
    throw new Error(validation.errorDesc);
  }

  const formData = new FormData();
  formData.append('file', file);

  const endpoint = baseUrl ? `${baseUrl}/convert/pdf-to-html` : apiUrl('/convert/pdf-to-html');

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      body: formData,
      signal: options?.signal,
    });

    if (!res.ok) {
      let serverErr = '';
      try {
        const json = await res.clone().json();
        serverErr = json.message || json.error || '';
      } catch {
        serverErr = await res.text().catch(() => '');
      }
      throw new Error(cleanErrorMessage(serverErr || `HTTP ${res.status}`, isFr));
    }

    const blob = await res.blob();
    const filename = buildHtmlFilename(file.name);

    const pageCountHeader = res.headers.get('X-Page-Count');

    return {
      data: blob,
      filename,
      originalSize: file.size,
      resultSize: blob.size,
      mimeType: HTML_MIME_TYPE,
      metadata: {
        pageCount: pageCountHeader ? Number(pageCountHeader) : undefined,
        originalSize: file.size,
        resultSize: blob.size,
      },
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new Error(cleanErrorMessage(err, isFr));
  }
}

export function downloadPdfToHtmlResult(
  result: { data: Blob; filename: string } | Blob,
  filenameOrAfterDownload?: string | (() => void),
  onAfterDownload?: () => void
): void {
  if (result instanceof Blob) {
    const filename = typeof filenameOrAfterDownload === 'string' ? filenameOrAfterDownload : 'document.html';
    downloadBlob(result, filename);
    if (typeof onAfterDownload === 'function') onAfterDownload();
    return;
  }
  downloadBlob(result.data, result.filename);
  if (typeof filenameOrAfterDownload === 'function') {
    filenameOrAfterDownload();
  } else if (typeof onAfterDownload === 'function') {
    onAfterDownload();
  }
}

export const triggerDownload = (blob: Blob, filename: string): void => {
  downloadBlob(blob, filename);
};
