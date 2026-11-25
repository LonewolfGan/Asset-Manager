import { apiUrl } from '@/lib/apiBase';
import { downloadBlob } from '@/lib/download';
import type { ConversionFormat } from '@/components/conversion';

export const MARKDOWN_MIME_TYPE = 'text/markdown; charset=utf-8';

export interface PdfToMarkdownExecuteOptions {
  isFr?: boolean;
  signal?: AbortSignal;
  onProgress?: (progress: { percent: number; stage?: string; message?: string }) => void;
}

export interface PdfToMarkdownMetadata {
  pageCount?: number;
  originalSize: number;
  resultSize: number;
}

export interface PdfToMarkdownResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
  textOutput: string;
  metadata?: PdfToMarkdownMetadata;
}

export const getSourceFormat = (isFr: boolean): ConversionFormat => ({
  name: 'PDF',
  extension: 'pdf',
  icon: '/icons/pdf.svg',
  color: '#EC1C24',
  subLabel: isFr ? 'Document Adobe Acrobat' : 'Adobe Acrobat Document',
});

export const getTargetFormat = (isFr: boolean): ConversionFormat => ({
  name: 'Markdown',
  extension: 'md',
  icon: '/icons/markdown.svg',
  color: '#0284C7',
  subLabel: isFr ? 'Format CommonMark / GFM' : 'CommonMark / GFM',
});

export function buildMarkdownFilename(originalName: string): string {
  if (!originalName || !originalName.trim()) {
    return 'document.md';
  }

  const base = originalName
    .replace(/[/\\]/g, '')
    .replace(/[:*?"<>|]/g, '')
    .replace(/\.(pdf|md)$/i, '')
    .trim();

  return `${base || 'document'}.md`;
}

export const MAX_PDF_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

export function validatePdfFile(
  file: File,
  isFr: boolean
): { isValid: boolean; error?: string; errorDesc?: string; errorTitle?: string } {
  if (!file) {
    const msg = isFr ? 'Aucun fichier sélectionné.' : 'No file selected.';
    return {
      isValid: false,
      error: msg,
      errorDesc: msg,
      errorTitle: isFr ? 'Fichier manquant' : 'Missing file',
    };
  }

  if (file.size === 0) {
    const msg = isFr
      ? 'Le fichier PDF sélectionné est vide.'
      : 'The selected PDF file is empty.';
    return {
      isValid: false,
      error: msg,
      errorDesc: msg,
      errorTitle: isFr ? 'Fichier vide' : 'Empty file',
    };
  }

  if (file.size > MAX_PDF_FILE_SIZE) {
    const msg = isFr
      ? 'Le fichier dépasse la taille maximale autorisée de 50 Mo.'
      : 'File exceeds maximum allowed size of 50 MB.';
    return {
      isValid: false,
      error: msg,
      errorDesc: msg,
      errorTitle: isFr ? 'Fichier trop volumineux' : 'File too large',
    };
  }

  const isPdfExtension = /\.pdf$/i.test(file.name);
  const isPdfMime = file.type === 'application/pdf' || file.type === '';

  if (!isPdfExtension && !isPdfMime) {
    const msg = isFr
      ? 'Veuillez sélectionner un document au format PDF valide.'
      : 'Please select a valid PDF document.';
    return {
      isValid: false,
      error: msg,
      errorDesc: msg,
      errorTitle: isFr ? 'Format non supporté' : 'Unsupported format',
    };
  }

  return { isValid: true };
}

export function cleanErrorMessage(err: unknown, isFr: boolean): string {
  const rawMsg = err instanceof Error ? err.message : String(err || '');

  // Strip path and framework leaks
  const sanitized = rawMsg
    .replace(/(\/[\w.-]+)+/g, '')
    .replace(
      /\b(libreoffice|soffice|impress|pymupdf|pymupdf4llm|pdf2docx|fitz|python|processpool|docker|oracle|vm)\b/gi,
      'engine'
    )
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
      ? 'La conversion du document PDF en Markdown a échoué. Veuillez vérifier le fichier et réessayer.'
      : 'PDF to Markdown conversion failed. Please verify the document and try again.';
  }

  return isFr
    ? sanitized || 'La conversion du document PDF en Markdown a échoué. Veuillez vérifier le fichier et réessayer.'
    : sanitized || 'PDF to Markdown conversion failed. Please verify the document and try again.';
}

export async function convertPdfToMarkdown(
  file: File,
  options?: {
    isFr?: boolean;
    errorFallback?: string;
    signal?: AbortSignal;
  },
  baseUrl?: string
): Promise<PdfToMarkdownResult> {
  const isFr = options?.isFr ?? false;
  const validation = validatePdfFile(file, isFr);
  if (!validation.isValid) {
    throw new Error(validation.error ?? validation.errorDesc);
  }

  const fd = new FormData();
  fd.append('file', file);

  const endpoint = baseUrl ? `${baseUrl}/convert/pdf-to-markdown` : apiUrl('/convert/pdf-to-markdown');

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      body: fd,
      signal: options?.signal,
      headers: {
        Accept: 'text/markdown, application/json',
      },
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

    let rawMarkdown = '';
    const contentType = res.headers.get('Content-Type') || '';
    if (contentType.includes('application/json')) {
      const data = (await res.json()) as { markdown?: string };
      rawMarkdown = data.markdown ?? '';
    } else {
      rawMarkdown = await res.text();
    }

    const blob = new Blob([rawMarkdown], { type: MARKDOWN_MIME_TYPE });
    const filename = buildMarkdownFilename(file.name);
    const pageCountHeader = res.headers.get('X-Page-Count');

    return {
      blob,
      filename,
      sizeBefore: file.size,
      sizeAfter: blob.size,
      textOutput: rawMarkdown,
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

export function downloadPdfToMarkdownResult(
  resultOrBlob: PdfToMarkdownResult | Blob,
  filenameOrAfterDownload?: string | (() => void),
  onAfterDownload?: () => void
): void {
  if (resultOrBlob instanceof Blob) {
    const filename = typeof filenameOrAfterDownload === 'string' ? filenameOrAfterDownload : 'document.md';
    downloadBlob(resultOrBlob, filename);
    if (typeof onAfterDownload === 'function') {
      onAfterDownload();
    }
    return;
  }

  downloadBlob(resultOrBlob.blob, resultOrBlob.filename);

  if (typeof filenameOrAfterDownload === 'function') {
    filenameOrAfterDownload();
  } else if (typeof onAfterDownload === 'function') {
    onAfterDownload();
  }
}

export const triggerDownload = downloadPdfToMarkdownResult;
