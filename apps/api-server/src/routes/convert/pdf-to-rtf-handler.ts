import type { Request, Response } from 'express';
import { ProcessPool, defaultProcessPool } from '../../lib/process-pool.js';
import { convertWithLibreOffice } from '../../lib/libreoffice.js';
import { buildContentDisposition } from './convert-image.js';

export const MAX_PDF_SIZE = 50 * 1024 * 1024; // 50 MB

export interface PdfToRtfResult {
  buffer: Buffer;
  filename: string;
  originalSize: number;
  convertedSize: number;
}

export interface PdfValidationResult {
  isValid: boolean;
  code?: 'MISSING_FILE' | 'INVALID_FORMAT' | 'FILE_TOO_LARGE' | 'INVALID_BUFFER';
  error?: string;
}

/**
 * Build a safe RTF filename from the original PDF filename.
 */
export function buildRtfFilename(originalname?: string): string {
  if (!originalname || typeof originalname !== 'string') {
    return 'document.rtf';
  }

  // Strip directory paths and unsafe characters
  const baseOnly = originalname.replace(/^.*[/\\]/, '').replace(/[/\\?%*:|"<>]/g, '');
  // Strip .pdf extension
  const withoutExt = baseOnly.replace(/\.pdf$/i, '');
  // Sanitize leading dots
  const sanitized = withoutExt.replace(/^\.+/, '').trim();

  return `${sanitized || 'document'}.rtf`;
}

/**
 * Validate incoming PDF file payload.
 */
export function validatePdfPayload(
  file?: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    size: number;
  },
  isFr = false
): PdfValidationResult {
  if (!file || !file.buffer) {
    return {
      isValid: false,
      code: 'MISSING_FILE',
      error: isFr
        ? 'Aucun fichier PDF fourni pour la conversion.'
        : 'No PDF file provided for conversion.',
    };
  }

  if (file.size > MAX_PDF_SIZE || file.buffer.length > MAX_PDF_SIZE) {
    return {
      isValid: false,
      code: 'FILE_TOO_LARGE',
      error: isFr
        ? 'Le fichier PDF dépasse la taille maximale autorisée de 50 Mo.'
        : 'The PDF file exceeds the maximum allowed size of 50 MB.',
    };
  }

  if (file.buffer.length < 16) {
    return {
      isValid: false,
      code: 'INVALID_BUFFER',
      error: isFr
        ? 'Le fichier PDF est vide ou corrompu (taille inférieure à 16 octets).'
        : 'The PDF file is empty or corrupted (size under 16 bytes).',
    };
  }

  const nameLower = (file.originalname || '').toLowerCase();
  const isPdfExt = nameLower.endsWith('.pdf');
  const isPdfMime = file.mimetype === 'application/pdf' || file.mimetype === 'application/x-pdf';

  if (!isPdfExt && !isPdfMime) {
    return {
      isValid: false,
      code: 'INVALID_FORMAT',
      error: isFr
        ? 'Format non supporté. Veuillez fournir un fichier avec extension .pdf ou type application/pdf.'
        : 'Unsupported format. Please provide a file with .pdf extension or application/pdf MIME type.',
    };
  }

  // Check PDF signature: %PDF- (0x25, 0x50, 0x44, 0x46, 0x2D)
  const isPdfSignature =
    file.buffer[0] === 0x25 &&
    file.buffer[1] === 0x50 &&
    file.buffer[2] === 0x44 &&
    file.buffer[3] === 0x46 &&
    file.buffer[4] === 0x2D;

  if (!isPdfSignature) {
    return {
      isValid: false,
      code: 'INVALID_FORMAT',
      error: isFr
        ? 'En-tête PDF invalide (signature %PDF- absente).'
        : 'Invalid PDF header (%PDF- signature missing).',
    };
  }

  return { isValid: true };
}

/**
 * Convert PDF buffer to RTF buffer via LibreOffice headless (Writer PDF import filter).
 */
export async function convertPdfToRtf(
  pdfBuffer: Buffer,
  originalname?: string,
  pool: ProcessPool = defaultProcessPool
): Promise<PdfToRtfResult> {
  const rtfFilename = buildRtfFilename(originalname);

  const rtfBuffer = await pool.run(async () => {
    return await convertWithLibreOffice(pdfBuffer, 'pdf', 'rtf');
  });

  return {
    buffer: rtfBuffer,
    filename: rtfFilename,
    originalSize: pdfBuffer.length,
    convertedSize: rtfBuffer.length,
  };
}

/**
 * Express Route Handler: POST /convert/pdf-to-rtf
 */
export async function handlePdfToRtf(req: Request, res: Response): Promise<void> {
  const isFr =
    (req.headers?.['accept-language'] || '').toLowerCase().startsWith('fr') ||
    req.body?.locale === 'fr';

  if (!req.file) {
    res.status(400).json({
      error: isFr
        ? 'Fichier PDF manquant dans la requête multipart (clé: file).'
        : 'Missing PDF file in multipart request (field: file).',
    });
    return;
  }

  const validation = validatePdfPayload(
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
    const result = await convertPdfToRtf(req.file.buffer, req.file.originalname);

    res.setHeader('Content-Type', 'application/rtf');
    res.setHeader(
      'Content-Disposition',
      buildContentDisposition(result.filename, 'rtf')
    );
    res.setHeader('X-Original-Size', String(result.originalSize));
    res.setHeader('X-Converted-Size', String(result.convertedSize));
    res.setHeader('X-Conversion-Engine', 'libreoffice-writer-pdf-import');

    res.status(200).send(result.buffer);
  } catch (err: any) {
    const errorMessage = err?.message || String(err);
    res.status(500).json({
      code: 'CONVERSION_FAILED',
      error: isFr
        ? `Échec de la conversion du document PDF en RTF: ${errorMessage}`
        : `Failed to convert PDF document to RTF: ${errorMessage}`,
    });
  }
}
