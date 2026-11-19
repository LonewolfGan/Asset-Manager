import type { Request, Response } from 'express';
import { ProcessPool, defaultProcessPool } from '../../lib/process-pool.js';
import { convertWithLibreOffice } from '../../lib/libreoffice.js';
import { buildContentDisposition } from './convert-image.js';

export const MAX_RTF_SIZE = 50 * 1024 * 1024; // 50 MB

export interface RtfToPdfOptions {
  pdfa?: 'PDF/A-1b' | 'PDF/A-2b' | 'PDF/A-3b';
}

export interface RtfToPdfResult {
  buffer: Buffer;
  filename: string;
  originalSize: number;
  convertedSize: number;
}

export interface RtfValidationResult {
  isValid: boolean;
  code?: 'MISSING_FILE' | 'INVALID_FORMAT' | 'FILE_TOO_LARGE' | 'INVALID_BUFFER';
  error?: string;
}

/**
 * Build a safe PDF filename from the original RTF filename.
 */
export function buildPdfFilename(originalname?: string): string {
  if (!originalname || typeof originalname !== 'string') {
    return 'document.pdf';
  }

  // Strip directory paths and unsafe characters
  const baseOnly = originalname.replace(/^.*[/\\]/, '').replace(/[/\\?%*:|"<>]/g, '');
  // Strip .rtf extension
  const withoutExt = baseOnly.replace(/\.rtf$/i, '');
  // Sanitize leading dots
  const sanitized = withoutExt.replace(/^\.+/, '').trim();

  return `${sanitized || 'document'}.pdf`;
}

/**
 * Validate incoming RTF file payload.
 */
export function validateRtfPayload(
  file?: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    size: number;
  },
  isFr = false
): RtfValidationResult {
  if (!file || !file.buffer) {
    return {
      isValid: false,
      code: 'MISSING_FILE',
      error: isFr
        ? 'Aucun fichier RTF fourni pour la conversion.'
        : 'No RTF file provided for conversion.',
    };
  }

  if (file.size > MAX_RTF_SIZE || file.buffer.length > MAX_RTF_SIZE) {
    return {
      isValid: false,
      code: 'FILE_TOO_LARGE',
      error: isFr
        ? 'Le fichier RTF dépasse la taille maximale autorisée de 50 Mo.'
        : 'The RTF file exceeds the maximum allowed size of 50 MB.',
    };
  }

  if (file.buffer.length < 10) {
    return {
      isValid: false,
      code: 'INVALID_BUFFER',
      error: isFr
        ? 'Le fichier RTF est vide ou corrompu (taille inférieure à 10 octets).'
        : 'The RTF file is empty or corrupted (size under 10 bytes).',
    };
  }

  const nameLower = (file.originalname || '').toLowerCase();
  const isRtfExt = nameLower.endsWith('.rtf');
  const isRtfMime =
    file.mimetype === 'application/rtf' ||
    file.mimetype === 'text/rtf' ||
    file.mimetype === 'application/x-rtf';

  if (!isRtfExt && !isRtfMime) {
    return {
      isValid: false,
      code: 'INVALID_FORMAT',
      error: isFr
        ? 'Format non supporté. Veuillez fournir un fichier avec extension .rtf ou type application/rtf.'
        : 'Unsupported format. Please provide a file with .rtf extension or application/rtf MIME type.',
    };
  }

  // Check RTF magic header: {\rtf (0x7B, 0x5C, 0x72, 0x74, 0x66)
  const isRtfSignature =
    file.buffer[0] === 0x7b &&
    file.buffer[1] === 0x5c &&
    file.buffer[2] === 0x72 &&
    file.buffer[3] === 0x74 &&
    file.buffer[4] === 0x66;

  if (!isRtfSignature) {
    return {
      isValid: false,
      code: 'INVALID_FORMAT',
      error: isFr
        ? 'Signature binaire RTF invalide. Le fichier ne commence pas par {\\rtf.'
        : 'Invalid RTF binary signature. File does not start with {\\rtf.',
    };
  }

  return { isValid: true };
}

/**
 * Core conversion logic for RTF to PDF via Gotenberg / LibreOffice ProcessPool.
 */
export async function convertRtfToPdf(
  rtfBuffer: Buffer,
  originalname?: string,
  options?: RtfToPdfOptions,
  pool: ProcessPool = defaultProcessPool
): Promise<RtfToPdfResult> {
  const outputFilename = buildPdfFilename(originalname);

  const convertedBuffer = await pool.run(async () => {
    return await convertWithLibreOffice(rtfBuffer, 'rtf', 'pdf', {
      pdfa: options?.pdfa,
    });
  });

  return {
    buffer: convertedBuffer,
    filename: outputFilename,
    originalSize: rtfBuffer.length,
    convertedSize: convertedBuffer.length,
  };
}

/**
 * Express handler for POST /convert/rtf-to-pdf.
 */
export async function handleRtfToPdf(req: Request, res: Response): Promise<void> {
  const isFr =
    req.headers?.['accept-language']?.includes('fr') ||
    req.body?.locale === 'fr' ||
    false;

  if (!req.file) {
    res.status(400).json({
      error: isFr
        ? 'Fichier RTF manquant dans le champ multipart "file".'
        : 'Missing RTF file in multipart field "file".',
    });
    return;
  }

  const validation = validateRtfPayload(req.file, isFr);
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
    const rawPdfa = req.body?.pdfa;
    const pdfaOption =
      rawPdfa === 'PDF/A-1b' || rawPdfa === 'PDF/A-2b' || rawPdfa === 'PDF/A-3b'
        ? rawPdfa
        : rawPdfa === 'true' || rawPdfa === true
          ? 'PDF/A-2b'
          : undefined;

    const result = await convertRtfToPdf(req.file.buffer, req.file.originalname, {
      pdfa: pdfaOption,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      buildContentDisposition(result.filename, 'pdf')
    );
    res.setHeader('X-Original-Size', String(result.originalSize));
    res.setHeader('X-Converted-Size', String(result.convertedSize));
    res.setHeader('X-Conversion-Engine', 'libreoffice-gotenberg');

    res.status(200).send(result.buffer);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      error: isFr
        ? 'Échec de la conversion du document RTF en PDF.'
        : 'Failed to convert RTF document to PDF.',
      details: message,
    });
  }
}
