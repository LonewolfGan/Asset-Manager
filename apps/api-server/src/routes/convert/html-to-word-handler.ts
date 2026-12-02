import type { Request, Response } from 'express';
import { ProcessPool, defaultProcessPool } from '../../lib/process-pool.js';
import { convertWithLibreOffice } from '../../lib/libreoffice.js';
import { sanitizeHtmlForPdf } from '../../lib/html-sanitize.js';
import { buildContentDisposition } from './convert-image.js';

export const MAX_HTML_SIZE = 50 * 1024 * 1024; // 50 MB

export interface HtmlToWordResult {
  buffer: Buffer;
  filename: string;
  originalSize: number;
  convertedSize: number;
}

export interface HtmlValidationResult {
  isValid: boolean;
  code?: 'MISSING_FILE' | 'INVALID_FORMAT' | 'FILE_TOO_LARGE' | 'INVALID_BUFFER';
  error?: string;
}

/**
 * Build a safe DOCX filename from original HTML filename.
 */
export function buildWordFilename(originalname?: string): string {
  if (!originalname || typeof originalname !== 'string') {
    return 'document.docx';
  }

  // Strip directory paths and unsafe characters
  const baseOnly = originalname.replace(/^.*[/\\]/, '').replace(/[/\\?%*:|"<>]/g, '');
  // Strip .html or .htm extension
  const withoutExt = baseOnly.replace(/\.(html?|docx)$/i, '');
  // Sanitize leading dots
  const sanitized = withoutExt.replace(/^\.+/, '').trim();

  return `${sanitized || 'document'}.docx`;
}

/**
 * Validate incoming HTML file payload.
 */
export function validateHtmlPayload(
  file?: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    size: number;
  },
  isFr = false
): HtmlValidationResult {
  if (!file || !file.buffer) {
    return {
      isValid: false,
      code: 'MISSING_FILE',
      error: isFr
        ? 'Aucun fichier HTML fourni pour la conversion.'
        : 'No HTML file provided for conversion.',
    };
  }

  if (file.size > MAX_HTML_SIZE || file.buffer.length > MAX_HTML_SIZE) {
    return {
      isValid: false,
      code: 'FILE_TOO_LARGE',
      error: isFr
        ? 'Le fichier HTML dépasse la taille maximale autorisée de 50 Mo.'
        : 'The HTML file exceeds the maximum allowed size of 50 MB.',
    };
  }

  if (file.buffer.length < 10) {
    return {
      isValid: false,
      code: 'INVALID_BUFFER',
      error: isFr
        ? 'Le fichier HTML est vide ou corrompu (taille inférieure à 10 octets).'
        : 'The HTML file is empty or corrupted (size under 10 bytes).',
    };
  }

  const nameLower = (file.originalname || '').toLowerCase();
  const isHtmlExt = nameLower.endsWith('.html') || nameLower.endsWith('.htm');
  const isHtmlMime =
    file.mimetype === 'text/html' ||
    file.mimetype === 'application/xhtml+xml' ||
    file.mimetype === 'application/xml';

  // Check for HTML structure in head of buffer
  const sample = file.buffer.subarray(0, 2048).toString('utf-8').toLowerCase();
  const hasHtmlTag = /<\s*(html|!doctype|body|head|div|p|table|span|h[1-6])[\s>]/i.test(sample);

  if (!isHtmlExt && !isHtmlMime && !hasHtmlTag) {
    return {
      isValid: false,
      code: 'INVALID_FORMAT',
      error: isFr
        ? 'Format non supporté. Veuillez fournir un fichier avec extension .html/.htm ou contenu HTML valide.'
        : 'Unsupported format. Please provide a file with .html/.htm extension or valid HTML content.',
    };
  }

  return { isValid: true };
}

/**
 * Convert HTML buffer to DOCX buffer via LibreOffice headless (MS Word 2007 XML export filter).
 */
export async function convertHtmlToWord(
  htmlBuffer: Buffer,
  originalname?: string,
  pool: ProcessPool = defaultProcessPool
): Promise<HtmlToWordResult> {
  const docxFilename = buildWordFilename(originalname);
  const { styles, body } = sanitizeHtmlForPdf(htmlBuffer.toString('utf-8'));
  const sanitizedHtml = `<!DOCTYPE html><html><head><meta charset="utf-8">${styles}</head><body>${body}</body></html>`;
  const sanitizedBuffer = Buffer.from(sanitizedHtml, 'utf-8');

  const docxBuffer = await pool.run(async () => {
    return await convertWithLibreOffice(sanitizedBuffer, 'html', 'docx');
  });

  return {
    buffer: docxBuffer,
    filename: docxFilename,
    originalSize: htmlBuffer.length,
    convertedSize: docxBuffer.length,
  };
}

/**
 * Express Route Handler: POST /convert/html-to-word & POST /convert/html-to-docx
 */
export async function handleHtmlToWord(req: Request, res: Response): Promise<void> {
  const isFr =
    (req.headers?.['accept-language'] || '').toLowerCase().startsWith('fr') ||
    req.body?.locale === 'fr';

  if (!req.file) {
    res.status(400).json({
      error: isFr
        ? 'Fichier HTML manquant dans la requête multipart (clé: file).'
        : 'Missing HTML file in multipart request (field: file).',
    });
    return;
  }

  const validation = validateHtmlPayload(
    {
      buffer: req.file.buffer,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    },
    isFr
  );

  if (!validation.isValid) {
    let status = 400;
    if (validation.code === 'FILE_TOO_LARGE') status = 413;
    if (validation.code === 'INVALID_FORMAT') status = 415;

    res.status(status).json({
      code: validation.code,
      error: validation.error,
    });
    return;
  }

  try {
    const result = await convertHtmlToWord(req.file.buffer, req.file.originalname);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader(
      'Content-Disposition',
      buildContentDisposition(result.filename, 'docx')
    );
    res.setHeader('X-Original-Size', String(result.originalSize));
    res.setHeader('X-Converted-Size', String(result.convertedSize));
    res.setHeader('X-Conversion-Engine', 'libreoffice-writer-web');

    res.status(200).send(result.buffer);
  } catch (err: any) {
    const rawError = err?.message || String(err);
    // Sanitize any internal paths, temp directories, or CLI flags
    const sanitizedError = rawError
      .replace(/(\/[\w.-]+)+/g, '[path]')
      .replace(/--\w+(-\w+)*/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    res.status(500).json({
      code: 'CONVERSION_FAILED',
      error: isFr
        ? `Échec de la conversion du document HTML en Word: ${sanitizedError || 'erreur interne'}`
        : `Failed to convert HTML document to Word: ${sanitizedError || 'internal error'}`,
    });
  }
}
