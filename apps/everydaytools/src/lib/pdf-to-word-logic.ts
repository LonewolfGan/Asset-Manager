import { apiUrl, getResponseError, formatFetchError } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';

export interface PdfToWordExecuteOptions {
  isFr?: boolean;
}

export interface PdfToWordResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
  pageCount?: number;
}

export interface PdfFileValidationResult {
  isValid: boolean;
  errorTitle?: string;
  errorDesc?: string;
}

export const getSourceFormat = (isFr: boolean): ConversionFormat => ({
  name: 'PDF',
  extension: 'pdf',
  icon: '/icons/pdf.svg',
  color: '#EC1C24',
  subLabel: isFr ? 'Document Adobe Acrobat' : 'Adobe Acrobat Document',
});

export const getTargetFormat = (isFr: boolean): ConversionFormat => ({
  name: 'DOCX',
  extension: 'docx',
  icon: '/icons/word.svg',
  color: '#185ABD',
  subLabel: isFr ? 'Document Word (.docx)' : 'Word Document (.docx)',
});

const MAX_PDF_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'Ko', 'Mo', 'Go'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const val = parseFloat((bytes / Math.pow(k, i)).toFixed(2));
  return `${val} ${sizes[i]}`;
}

export function buildDocxFilename(filename?: string): string {
  if (!filename || typeof filename !== 'string') {
    return 'document.docx';
  }
  const baseOnly = filename.replace(/^.*[/\\]/, '');
  const clean = baseOnly.replace(/[/\\?%*:|"<>]/g, '').trim();
  const baseName = clean.replace(/\.(pdf|docx|doc)$/i, '').replace(/^\.+/, '').trim();
  const safeBase = baseName || 'document';
  return `${safeBase}.docx`;
}

export function validatePdfFile(
  selectedFile: File,
  isFr: boolean
): PdfFileValidationResult {
  const name = selectedFile.name.toLowerCase();
  const isPdfExt = name.endsWith('.pdf');
  const isPdfMime = selectedFile.type === 'application/pdf';

  if (!isPdfExt && !isPdfMime) {
    return {
      isValid: false,
      errorTitle: isFr ? 'Format non supporté' : 'Unsupported format',
      errorDesc: isFr
        ? 'Veuillez sélectionner un document PDF (.pdf) valide.'
        : 'Please select a valid PDF (.pdf) document.',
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

function sanitizeErrorMessage(msg: string, isFr: boolean): string {
  const sanitized = msg
    .replace(/\b(libreoffice|soffice|impress|pymupdf|pdf2docx|fitz|python|processpool|docker|oracle|vm)\b/gi, 'engine')
    .trim();

  if (
    sanitized.toLowerCase().includes('engine') ||
    sanitized.toLowerCase().includes('internal') ||
    sanitized.toLowerCase().includes('failed')
  ) {
    return isFr
      ? 'La conversion du document PDF en document Word a échoué. Veuillez vérifier le fichier et réessayer.'
      : 'PDF to Word document conversion failed. Please verify the file and try again.';
  }
  return sanitized;
}

export async function convertPdfToWord(
  file: File,
  _options: PdfToWordExecuteOptions = {},
  isFr: boolean = false,
  signal?: AbortSignal
): Promise<PdfToWordResult> {
  const formData = new FormData();
  formData.append('file', file);

  const endpoint = apiUrl('/convert/pdf-to-word');

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      body: formData,
      signal,
      headers: {
        'Accept-Language': isFr ? 'fr' : 'en',
      },
    });

    if (!res.ok) {
      const errorMsg = await getResponseError(
        res,
        isFr ? 'Échec de la conversion' : 'Conversion failed'
      );
      throw new Error(sanitizeErrorMessage(errorMsg, isFr));
    }

    const blob = await res.blob();
    const disposition = res.headers.get('content-disposition');
    let filename = buildDocxFilename(file.name);

    if (disposition) {
      const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
      if (utf8Match && utf8Match[1]) {
        filename = decodeURIComponent(utf8Match[1]);
      } else {
        const asciiMatch = disposition.match(/filename="?([^";]+)"?/i);
        if (asciiMatch && asciiMatch[1]) {
          filename = asciiMatch[1];
        }
      }
    }

    const pageCount = res.headers.get('x-page-count')
      ? Number(res.headers.get('x-page-count'))
      : undefined;

    return {
      blob,
      filename,
      sizeBefore: file.size,
      sizeAfter: blob.size,
      pageCount,
    };
  } catch (err: unknown) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const formatted = formatFetchError(err, isFr);
    throw new Error(sanitizeErrorMessage(formatted, isFr));
  }
}
