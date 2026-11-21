import { apiUrl } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';

export const EXCEL_MIME_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export interface PdfToExcelExecuteOptions {
  isFr?: boolean;
  signal?: AbortSignal;
  onProgress?: (progress: { percent: number; stage?: string; message?: string }) => void;
}

export interface PdfToExcelMetadata {
  pageCount?: number;
  tableCount?: number;
  originalSize: number;
  resultSize: number;
}

export interface PdfToExcelConversionResult {
  data: Blob;
  filename: string;
  originalSize: number;
  resultSize: number;
  mimeType: string;
  metadata: PdfToExcelMetadata;
}

export const getSourceFormat = (isFr: boolean): ConversionFormat => ({
  name: 'PDF',
  extension: 'pdf',
  icon: '/icons/pdf.svg',
  color: '#EC1C24',
  subLabel: isFr ? 'Document Adobe Acrobat' : 'Adobe Acrobat Document',
});

export const getTargetFormat = (isFr: boolean): ConversionFormat => ({
  name: 'XLSX',
  extension: 'xlsx',
  icon: '/icons/excel.svg',
  color: '#107C41',
  subLabel: isFr ? 'Classeur Excel (.xlsx)' : 'Excel Workbook (.xlsx)',
});

export function buildXlsxFilename(originalName: string): string {
  if (!originalName || !originalName.trim()) {
    return 'document.xlsx';
  }

  const base = originalName
    .replace(/[/\\]/g, '')
    .replace(/[:*?"<>|]/g, '')
    .replace(/\.(pdf|xlsx)$/i, '')
    .trim();

  return `${base || 'document'}.xlsx`;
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
    .replace(/\b(libreoffice|soffice|openpyxl|pymupdf|pdfplumber|python|processpool|docker|oracle|vm)\b/gi, 'engine')
    .trim();

  if (/invalid|corrupt/i.test(sanitized)) {
    return isFr
      ? 'Le document PDF est corrompu ou illisible.'
      : 'The PDF document is invalid or corrupted.';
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
      ? 'La conversion du PDF vers Excel a échoué. Veuillez vérifier le fichier et réessayer.'
      : 'PDF to Excel conversion failed. Please verify the document and try again.';
  }

  return isFr
    ? sanitized || 'La conversion du PDF vers Excel a échoué. Veuillez vérifier le fichier et réessayer.'
    : sanitized || 'PDF to Excel conversion failed. Please verify the document and try again.';
}

export async function convertPdfToExcel(
  file: File,
  options?: PdfToExcelExecuteOptions,
  baseUrl?: string
): Promise<PdfToExcelConversionResult> {
  const isFr = options?.isFr ?? false;
  const validation = validatePdfFile(file, isFr);
  if (!validation.isValid) {
    throw new Error(validation.errorDesc);
  }

  const formData = new FormData();
  formData.append('file', file);

  const endpoint = baseUrl ? `${baseUrl}/convert/pdf-to-excel` : apiUrl('/convert/pdf-to-excel');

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
    const filename = buildXlsxFilename(file.name);

    const pageCountHeader = res.headers.get('X-Page-Count');
    const tableCountHeader = res.headers.get('X-Table-Count');

    return {
      data: blob,
      filename,
      originalSize: file.size,
      resultSize: blob.size,
      mimeType: EXCEL_MIME_TYPE,
      metadata: {
        pageCount: pageCountHeader ? Number(pageCountHeader) : undefined,
        tableCount: tableCountHeader ? Number(tableCountHeader) : undefined,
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
