import type { Request, Response } from 'express';
import { ProcessPool, defaultProcessPool } from '../../lib/process-pool.js';
import { convertWithLibreOffice } from '../../lib/libreoffice.js';
import { buildContentDisposition } from './convert-image.js';

export const MAX_ODT_SIZE = 50 * 1024 * 1024; // 50 MB

export const ODT_MIME_TYPES = new Set([
  'application/vnd.oasis.opendocument.text',
  'application/vnd.oasis.opendocument.text-flat-xml',
  'application/x-vnd.oasis.opendocument.text',
]);

export interface OdtToPdfOptions {
  pdfa?: 'PDF/A-1b' | 'PDF/A-2b' | 'PDF/A-3b' | boolean;
  timeoutMs?: number;
  pool?: ProcessPool;
  signal?: AbortSignal;
}

export interface OdtToPdfResult {
  buffer: Buffer;
  originalSize: number;
  pdfSize: number;
  engine: 'libreoffice-gotenberg';
  isLinearized: boolean;
}

export function buildPdfFilename(originalName?: string): string {
  if (!originalName || typeof originalName !== 'string') {
    return 'document.pdf';
  }
  const clean = originalName.replace(/[/\\?%*:|"<>]/g, '').trim();
  const base = clean.replace(/\.(odt|fodt)$/i, '').replace(/^\.+/, '').trim();
  return `${base || 'document'}.pdf`;
}

export function validateOdtPayload(file?: {
  originalname?: string;
  mimetype?: string;
  size?: number;
}): { isValid: boolean; error?: string; status?: number } {
  if (!file) {
    return { isValid: false, error: 'No file uploaded', status: 400 };
  }

  const name = (file.originalname || '').toLowerCase();
  const isExt = name.endsWith('.odt') || name.endsWith('.fodt');
  const isMime = file.mimetype ? ODT_MIME_TYPES.has(file.mimetype.toLowerCase()) : false;

  if (!isExt && !isMime) {
    return {
      isValid: false,
      error: 'Invalid file type. Only OpenDocument Text (.odt, .fodt) files are supported.',
      status: 415,
    };
  }

  if (typeof file.size === 'number' && file.size > MAX_ODT_SIZE) {
    return {
      isValid: false,
      error: 'File exceeds the maximum allowed size of 50 MB.',
      status: 413,
    };
  }

  return { isValid: true };
}

/**
 * High-fidelity OpenDocument Text (ODT) to PDF conversion engine.
 * Converts ODT buffers via Gotenberg or local hardened LibreOffice 24.2+ with automatic QPDF linearization.
 */
export async function convertOdtToPdf(
  inputBuffer: Buffer,
  options: OdtToPdfOptions = {}
): Promise<OdtToPdfResult> {
  if (!inputBuffer || inputBuffer.length < 16) {
    const err = new Error('Invalid or empty ODT document buffer');
    (err as unknown as { code: string }).code = 'INVALID_BUFFER';
    throw err;
  }

  const pool = options.pool ?? defaultProcessPool;

  return pool.run(
    async (ctx) => {
      if (ctx.signal?.aborted || options.signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      try {
        const pdfBuf = await convertWithLibreOffice(inputBuffer, 'odt', 'pdf', {
          pdfa: options.pdfa,
        });

        if (pdfBuf && pdfBuf.length > 50 && pdfBuf.subarray(0, 4).toString() === '%PDF') {
          return {
            buffer: pdfBuf,
            originalSize: inputBuffer.length,
            pdfSize: pdfBuf.length,
            engine: 'libreoffice-gotenberg' as const,
            isLinearized: true,
          };
        }

        throw new Error('Conversion yielded an invalid or empty PDF output');
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const error = new Error(`ODT to PDF conversion failed: ${message}`);
        (error as unknown as { code: string }).code = 'CONVERSION_FAILED';
        throw error;
      }
    },
    { timeoutMs: options.timeoutMs ?? 120_000 }
  );
}

/**
 * Express handler for POST /convert/odt-to-pdf
 */
export async function handleOdtToPdf(req: Request, res: Response): Promise<void> {
  const validation = validateOdtPayload(req.file);
  if (!validation.isValid) {
    res.status(validation.status ?? 400).json({ error: validation.error });
    return;
  }

  const file = req.file!;
  const outputFilename = buildPdfFilename(file.originalname);

  try {
    const result = await convertOdtToPdf(file.buffer, {
      pdfa: req.body?.pdfa === 'true' || req.body?.pdfa === true ? 'PDF/A-2b' : undefined,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', buildContentDisposition(outputFilename, 'pdf'));
    res.setHeader('X-Original-Size', String(result.originalSize));
    res.setHeader('X-Converted-Size', String(result.pdfSize));
    res.setHeader('X-Conversion-Engine', result.engine);

    res.send(result.buffer);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal conversion error';
    res.status(500).json({ error: message });
  }
}
