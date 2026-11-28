import { apiUrl } from '@/lib/apiBase';
import type { ConversionFormat } from '@/components/conversion';
import { formatConvertedFilename } from './output-naming';

export type MarkdownToPdfMode = 'upload' | 'paste';

export type PaperSize = 'A4' | 'Letter';
export type Orientation = 'portrait' | 'landscape';
export type MarginSize = 'normal' | 'compact' | 'wide';
export type MarkdownTheme = 'github' | 'academic' | 'minimalist';

export interface MarkdownToPdfOptions {
  paperSize?: PaperSize;
  orientation?: Orientation;
  margin?: MarginSize;
  theme?: MarkdownTheme;
  title?: string;
}

export interface MarkdownToPdfResult {
  blob: Blob;
  filename: string;
  sizeBefore?: number;
  sizeAfter: number;
}

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export const getSourceFormat = (isFr = false): ConversionFormat => ({
  name: 'Markdown',
  extension: 'md',
  icon: '/icons/markdown.svg',
  color: 'var(--accent, #0284c7)',
  subLabel: isFr ? 'Syntaxe Markdown' : 'Markdown Syntax',
});

export const getTargetFormat = (): ConversionFormat => ({
  name: 'PDF',
  extension: 'pdf',
  icon: '/icons/pdf.svg',
  color: 'var(--accent, #dc2626)',
  subLabel: 'Adobe Acrobat',
});

export const MARKDOWN_SAMPLE_FR = `# Rapport de Synthèse Annuelle

## 1. Introduction
Ce document présente les résultats clés obtenus au cours du dernier exercice.

### Points saillants
- Croissance de l'activité : **+24%**
- Taux de satisfaction client : **98.2%**
- Nouveaux utilisateurs actifs : **12 500**

> Note : Toutes les métriques sont conformes aux standards internationaux.

| Trimestre | Revenus | Marge |
| :--- | :--- | :--- |
| T1 | 120 k€ | 32% |
| T2 | 145 k€ | 35% |
| T3 | 160 k€ | 38% |
| T4 | 195 k€ | 41% |
`;

export const MARKDOWN_SAMPLE_EN = `# Annual Summary Report

## 1. Introduction
This document outlines the key outcomes achieved during the fiscal year.

### Highlights
- Business growth: **+24%**
- Customer satisfaction rate: **98.2%**
- New active users: **12,500**

> Note: All metrics conform to international reporting standards.

| Quarter | Revenue | Margin |
| :--- | :--- | :--- |
| Q1 | $120k | 32% |
| Q2 | $145k | 35% |
| Q3 | $160k | 38% |
| Q4 | $195k | 41% |
`;

export function validateMarkdownFile(selectedFile: File, isFr = false): FileValidationResult {
  const hasValidExt = /\.(md|markdown|txt)$/i.test(selectedFile.name || '');
  const isMd =
    hasValidExt ||
    selectedFile.type === 'text/markdown' ||
    selectedFile.type === 'text/plain';

  if (!isMd) {
    return {
      isValid: false,
      error: isFr
        ? 'Veuillez sélectionner un fichier Markdown (.md, .markdown) valide.'
        : 'Please select a valid Markdown (.md, .markdown) file.',
    };
  }

  if (selectedFile.size > 2 * 1024 * 1024) {
    return {
      isValid: false,
      error: isFr
        ? 'Le fichier dépasse la taille maximale autorisée de 2 Mo.'
        : 'The file exceeds the maximum allowed size of 2 MB.',
    };
  }

  return { isValid: true };
}

export function buildPdfFilename(
  mode: MarkdownToPdfMode,
  file?: File | null,
  _isFr = false
): string {
  if (mode === 'upload' && file) {
    return formatConvertedFilename(file.name, 'pdf');
  }
  return 'document-markdown.pdf';
}

/**
 * Converts Markdown content or file to PDF via the backend Gotenberg Chromium engine.
 * Guarantees zero artificial delays or fake progress timers.
 */
export async function convertMarkdownToPdf(options: {
  mode: MarkdownToPdfMode;
  file?: File | null;
  markdownInput?: string;
  pdfOptions?: MarkdownToPdfOptions;
  errorFallback?: string;
  signal?: AbortSignal;
}): Promise<MarkdownToPdfResult> {
  const { mode, file, markdownInput = '', pdfOptions, errorFallback, signal } = options;

  let res: Response;
  const filename = buildPdfFilename(mode, file);
  let sizeBefore = 0;
  const endpoint = apiUrl('/api/convert/markdown-to-pdf');
  const fallbackEndpoint = apiUrl('/api/tools/markdown-to-pdf');

  const executePost = async (url: string) => {
    if (mode === 'upload' && file) {
      const fd = new FormData();
      fd.append('file', file);
      if (pdfOptions?.paperSize) fd.append('paperSize', pdfOptions.paperSize);
      if (pdfOptions?.orientation) fd.append('orientation', pdfOptions.orientation);
      if (pdfOptions?.margin) fd.append('margin', pdfOptions.margin);
      if (pdfOptions?.theme) fd.append('theme', pdfOptions.theme);
      sizeBefore = file.size;

      return fetch(url, {
        method: 'POST',
        body: fd,
        signal,
      });
    }

    const bodyContent = {
      markdown: markdownInput,
      filename,
      paperSize: pdfOptions?.paperSize,
      orientation: pdfOptions?.orientation,
      margin: pdfOptions?.margin,
      theme: pdfOptions?.theme,
    };
    sizeBefore = new Blob([markdownInput]).size;

    return fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bodyContent),
      signal,
    });
  };

  try {
    res = await executePost(endpoint);
    if (res.status === 404) {
      res = await executePost(fallbackEndpoint);
    }
  } catch (err: any) {
    if (signal?.aborted) throw err;
    res = await executePost(fallbackEndpoint);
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
        'Failed to convert to PDF document. Please try again.'
    );
  }

  const blob = await res.blob();

  return {
    blob,
    filename,
    sizeAfter: blob.size,
    sizeBefore,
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

export function openPdfPreview(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener,noreferrer');
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 10000);
}
