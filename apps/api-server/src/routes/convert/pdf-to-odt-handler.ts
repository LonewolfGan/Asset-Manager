import type { Request, Response } from 'express';
import { ProcessPool, defaultProcessPool } from '../../lib/process-pool.js';
import { convertWithLibreOffice } from '../../lib/libreoffice.js';
import { buildContentDisposition } from './convert-image.js';

export const MAX_PDF_SIZE = 50 * 1024 * 1024; // 50 MB

export interface PdfToOdtResult {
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
 * Build a safe ODT filename from the original PDF filename.
 */
export function buildOdtFilename(originalname?: string): string {
  if (!originalname || typeof originalname !== 'string') {
    return 'document.odt';
  }

  // Strip directory paths and unsafe characters
  const baseOnly = originalname.replace(/^.*[/\\]/, '').replace(/[/\\?%*:|"<>]/g, '');
  // Strip .pdf extension
  const withoutExt = baseOnly.replace(/\.pdf$/i, '');
  // Sanitize leading dots
  const sanitized = withoutExt.replace(/^\.+/, '').trim();

  return `${sanitized || 'document'}.odt`;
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
    file.buffer[4] === 0x2d;

  if (!isPdfSignature) {
    return {
      isValid: false,
      code: 'INVALID_FORMAT',
      error: isFr
        ? 'Signature binaire PDF invalide. Le fichier ne commence pas par %PDF-.'
        : 'Invalid PDF binary signature. File does not start with %PDF-.',
    };
  }

  return { isValid: true };
}

/**
 * Core conversion logic for PDF to ODT via LibreOffice Writer Import.
 */
export async function convertPdfToOdt(
  pdfBuffer: Buffer,
  originalname?: string,
  pool: ProcessPool = defaultProcessPool
): Promise<PdfToOdtResult> {
  const outputFilename = buildOdtFilename(originalname);

  const convertedBuffer = await pool.run(async () => {
    return await convertWithLibreOffice(pdfBuffer, 'pdf', 'odt');
  });

  return {
    buffer: convertedBuffer,
    filename: outputFilename,
    originalSize: pdfBuffer.length,
    convertedSize: convertedBuffer.length,
  };
}

/**
 * Express handler for POST /convert/pdf-to-odt.
 */
export async function handlePdfToOdt(req: Request, res: Response): Promise<void> {
  const isFr =
    req.headers?.['accept-language']?.includes('fr') ||
    req.body?.locale === 'fr' ||
    false;

  if (!req.file) {
    res.status(400).json({
      error: isFr
        ? 'Fichier PDF manquant dans le champ multipart "file".'
        : 'Missing PDF file in multipart field "file".',
    });
    return;
  }

  const validation = validatePdfPayload(req.file, isFr);
  if (!validation.isValid) {
    const status =
      validation.code === 'FILE_TOO_LARGE'
        ? 413
        : validation.code === 'INVALID_FORMAT'
          ? 415
          : 400;

    res.status(status).json({
      code: validation.code,
      error: validation.error,
    });
    return;
  }

  try {
    const result = await convertPdfToOdt(req.file.buffer, req.file.originalname);

    res.setHeader('Content-Type', 'application/vnd.oasis.opendocument.text');
    res.setHeader(
      'Content-Disposition',
      buildContentDisposition(result.filename, 'odt')
    );
    res.setHeader('X-Original-Size', String(result.originalSize));
    res.setHeader('X-Converted-Size', String(result.convertedSize));
    res.setHeader('X-Conversion-Engine', 'libreoffice-writer-import');

    res.status(200).send(result.buffer);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      error: isFr
        ? 'Échec de la conversion du document PDF en ODT.'
        : 'Failed to convert PDF document to ODT.',
      details: message,
    });
  }
}
