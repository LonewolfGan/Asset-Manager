import type { Request, Response } from 'express';
import { marked } from 'marked';
import { isGotenbergHealthy, convertHtmlWithGotenberg } from '../../lib/gotenberg.js';
import { htmlToPdfBuffer } from '../../lib/html-to-pdf.js';
import { sanitizeMarkdownHtml } from '../../lib/html-sanitize.js';
import { logger } from '../../lib/logger.js';
import { apiError } from '../../lib/errors.js';
import { buildContentDisposition } from './convert-image.js';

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

export interface MarkdownStats {
  words: number;
  characters: number;
  lines: number;
  headings: number;
  tables: number;
}

export function buildPdfFilename(originalFilename?: string): string {
  if (!originalFilename || !originalFilename.trim()) return 'document.pdf';
  const clean = originalFilename.split(/[/\\]/).pop() ?? 'document.md';
  const base = clean.replace(/\.(md|markdown|txt)$/i, '');
  return `${base || 'document'}.pdf`;
}

export function computeMarkdownStats(markdown: string): MarkdownStats {
  const lines = markdown.split(/\r?\n/);
  const words = (markdown.match(/\b\w+\b/g) ?? []).length;
  const headings = (markdown.match(/^#{1,6}\s+.+$/gm) ?? []).length;
  const tables = (markdown.match(/^\|.+\|$/gm) ?? []).length > 1 ? 1 : 0;

  return {
    words,
    characters: markdown.length,
    lines: lines.length,
    headings,
    tables,
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const MARGIN_MAP: Record<MarginSize, string> = {
  normal: '20mm 15mm',
  compact: '10mm 10mm',
  wide: '25mm 25mm',
};

const THEME_FONTS: Record<MarkdownTheme, string> = {
  github: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  academic: 'Georgia, Cambria, "Times New Roman", Times, serif',
  minimalist: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

export function buildMarkdownHtmlDocument(rawHtml: string, options?: MarkdownToPdfOptions): string {
  const paper = options?.paperSize ?? 'A4';
  const orient = options?.orientation ?? 'portrait';
  const margin = MARGIN_MAP[options?.margin ?? 'normal'] ?? MARGIN_MAP.normal;
  const theme = options?.theme ?? 'github';
  const fontFamily = THEME_FONTS[theme] ?? THEME_FONTS.github;
  const docTitle = escapeHtml(options?.title?.trim() || 'Document');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${docTitle}</title>
  <style>
    @page { size: ${paper} ${orient}; margin: ${margin}; }
    *, *::before, *::after { box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      font-size: 11pt;
      line-height: 1.6;
      color: #24292f;
      background: #ffffff;
      margin: 0;
      padding: 0;
    }
    h1, h2, h3, h4, h5, h6 {
      margin-top: 1.4em;
      margin-bottom: 0.5em;
      font-weight: 600;
      color: #1f2328;
      page-break-after: avoid;
    }
    h1 { font-size: 2em; border-bottom: 1px solid #d0d7de; padding-bottom: 0.3em; }
    h2 { font-size: 1.4em; border-bottom: 1px solid #d0d7de; padding-bottom: 0.3em; }
    h3 { font-size: 1.2em; }
    p, ul, ol, dl, table, blockquote, pre { margin-top: 0; margin-bottom: 14px; }
    a { color: #0969da; text-decoration: none; }
    code {
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
      font-size: 85%;
      background-color: #f6f8fa;
      padding: 0.2em 0.4em;
      border-radius: 6px;
    }
    pre {
      background-color: #f6f8fa;
      border-radius: 6px;
      padding: 14px;
      overflow: auto;
      font-size: 85%;
      line-height: 1.45;
      page-break-inside: avoid;
    }
    pre code { background: transparent; padding: 0; border-radius: 0; }
    blockquote {
      margin: 0 0 16px;
      padding: 0 1em;
      color: #57606a;
      border-left: 0.25em solid #d0d7de;
      page-break-inside: avoid;
    }
    table {
      border-spacing: 0;
      border-collapse: collapse;
      width: 100%;
      margin-bottom: 16px;
      page-break-inside: avoid;
    }
    table th, table td { padding: 6px 12px; border: 1px solid #d0d7de; }
    table th { font-weight: 600; background-color: #f6f8fa; }
    table tr:nth-child(2n) { background-color: #f6f8fa; }
    img { max-width: 100%; height: auto; page-break-inside: avoid; }
    hr { height: 0.2em; margin: 20px 0; background-color: #d0d7de; border: 0; }
  </style>
</head>
<body>
${rawHtml}
</body>
</html>`;
}

export async function convertMarkdownToPdfBuffer(
  markdownText: string,
  options?: MarkdownToPdfOptions
): Promise<Buffer> {
  const trimmed = markdownText?.trim() ?? '';
  if (!trimmed) {
    throw new Error('Le contenu Markdown est vide / Markdown content is empty');
  }

  const rawHtml = await marked(trimmed);
  const sanitized = sanitizeMarkdownHtml(String(rawHtml));
  const fullHtml = buildMarkdownHtmlDocument(sanitized, options);

  if (await isGotenbergHealthy()) {
    try {
      return await convertHtmlWithGotenberg(fullHtml);
    } catch (err) {
      logger.warn({ err }, 'Gotenberg Chromium markdown rendering failed, falling back to PDFKit');
      return await htmlToPdfBuffer(fullHtml);
    }
  }

  return await htmlToPdfBuffer(fullHtml);
}

export async function handleMarkdownToPdf(req: Request, res: Response): Promise<void> {
  let markdown = '';
  let filename = 'document.pdf';

  if (req.file) {
    const orig = req.file.originalname ?? '';
    const isMd = /\.(md|markdown|txt)$/i.test(orig) || req.file.mimetype.includes('markdown') || req.file.mimetype.includes('text/plain');
    if (!isMd) {
      apiError(res, 415, 'UNSUPPORTED_TYPE', 'Veuillez téléverser un fichier Markdown (.md, .markdown, .txt)');
      return;
    }
    markdown = req.file.buffer.toString('utf-8');
    filename = buildPdfFilename(orig);
  } else if (req.body?.markdown) {
    markdown = String(req.body.markdown);
    if (req.body.filename) {
      filename = buildPdfFilename(String(req.body.filename));
    }
  } else {
    apiError(res, 400, 'MISSING_FILE', 'Veuillez fournir un fichier ou le texte Markdown');
    return;
  }

  if (markdown.length > 2_000_000) {
    apiError(res, 413, 'FILE_TOO_LARGE', 'Le document Markdown dépasse la limite autorisée de 2 Mo');
    return;
  }

  try {
    const options: MarkdownToPdfOptions = {
      paperSize: req.body?.paperSize,
      orientation: req.body?.orientation,
      margin: req.body?.margin,
      theme: req.body?.theme,
      title: filename.replace(/\.pdf$/i, ''),
    };

    const stats = computeMarkdownStats(markdown);
    const pdfBuffer = await convertMarkdownToPdfBuffer(markdown, options);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': buildContentDisposition(filename, 'pdf'),
      'Cache-Control': 'no-store',
      'X-Words-Count': String(stats.words),
      'X-Characters-Count': String(stats.characters),
      'X-Lines-Count': String(stats.lines),
      'X-Headings-Count': String(stats.headings),
      'X-Tables-Count': String(stats.tables),
    });

    res.send(pdfBuffer);
  } catch (err) {
    logger.error({ err }, 'Markdown to PDF conversion failed');
    apiError(res, 500, 'CONVERSION_FAILED', err instanceof Error ? err.message : 'Échec de la conversion');
  }
}
