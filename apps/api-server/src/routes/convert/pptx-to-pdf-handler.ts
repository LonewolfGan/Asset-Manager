import { Request, Response } from 'express';
import path from 'node:path';
import fs from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { defaultProcessPool } from '../../lib/process-pool.js';
import { BIN, getPythonScriptPath } from '../../lib/binaries.js';
import { buildContentDisposition } from './convert-image.js';

const execFileAsync = promisify(execFile);

export const MAX_PPTX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
export const MIN_PPTX_FILE_SIZE = 50; // 50 bytes

export interface PptxToPdfResult {
  buffer: Buffer;
  filename: string;
  originalSize: number;
  convertedSize: number;
  slideCount: number;
  title: string;
}

export function buildPdfFilename(originalName?: string): string {
  if (!originalName || typeof originalName !== 'string') {
    return 'presentation.pdf';
  }
  const baseOnly = path.basename(originalName);
  const clean = baseOnly.replace(/[/\\?%*:|"<>]/g, '').trim();
  const baseName = clean.replace(/\.(pptx|ppt)$/i, '').replace(/^\.+/, '').trim();
  const safeBase = baseName || 'presentation';
  return `${safeBase}.pdf`;
}

export function validatePptxPayload(
  buffer: Buffer,
  originalname?: string,
  mimetype?: string
): { isValid: boolean; code?: string; error?: string } {
  const name = (originalname || '').toLowerCase();
  const isPptxExt = name.endsWith('.pptx') || name.endsWith('.ppt');

  const validMimes = [
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-powerpoint',
    'application/zip',
    'application/x-zip-compressed',
    'application/octet-stream',
  ];
  const isMimeOk = !mimetype || validMimes.includes(mimetype);

  if (!isPptxExt && !isMimeOk) {
    return {
      isValid: false,
      code: 'INVALID_FORMAT',
      error: 'Uploaded file is not a supported PowerPoint presentation (.pptx or .ppt)',
    };
  }

  if (!buffer || buffer.length < MIN_PPTX_FILE_SIZE) {
    return {
      isValid: false,
      code: 'CORRUPT_PAYLOAD',
      error: 'File payload is empty or too small to be a valid presentation',
    };
  }

  if (buffer.length > MAX_PPTX_FILE_SIZE) {
    return {
      isValid: false,
      code: 'PAYLOAD_TOO_LARGE',
      error: 'File size exceeds maximum allowed limit of 50 MB',
    };
  }

  // Signature check: ZIP (PK\x03\x04) for .pptx or OLE Compound File (\xd0\xcf\x11\xe0) for .ppt
  const isZip = buffer[0] === 0x50 && buffer[1] === 0x4b;
  const isOle = buffer[0] === 0xd0 && buffer[1] === 0xcf;

  if (!isZip && !isOle) {
    return {
      isValid: false,
      code: 'INVALID_SIGNATURE',
      error: 'File signature does not match PowerPoint presentation specifications',
    };
  }

  return { isValid: true };
}

export async function convertPptxToPdf(
  inputBuffer: Buffer,
  filename: string
): Promise<PptxToPdfResult> {
  const resultFilename = buildPdfFilename(filename);

  return defaultProcessPool.run(async (ctx) => {
    const workspaceDir = ctx.workspaceDir;
    const isPpt = filename.toLowerCase().endsWith('.ppt');
    const inputExt = isPpt ? '.ppt' : '.pptx';
    const inputPath = path.join(workspaceDir, `input${inputExt}`);
    const outputPath = path.join(workspaceDir, 'output.pdf');

    await fs.writeFile(inputPath, inputBuffer);

    const scriptPath = getPythonScriptPath('pptx_to_pdf.py');

    const { stdout } = await execFileAsync(
      BIN.python3,
      [scriptPath, inputPath, outputPath],
      {
        cwd: workspaceDir,
        timeout: 60000,
        signal: ctx.signal,
        maxBuffer: 50 * 1024 * 1024,
        env: {
          ...process.env,
          PYTHONIOENCODING: 'utf-8',
          http_proxy: '',
          https_proxy: '',
          all_proxy: '',
        },
      }
    );

    let metadata: { slideCount?: number; title?: string } = {};
    try {
      metadata = JSON.parse(stdout.trim());
    } catch {
      metadata = {};
    }

    const pdfBuffer = await fs.readFile(outputPath);

    return {
      buffer: pdfBuffer,
      filename: resultFilename,
      originalSize: inputBuffer.length,
      convertedSize: pdfBuffer.length,
      slideCount: metadata.slideCount || 1,
      title: (metadata.title || '').slice(0, 200),
    };
  });
}

export async function handlePptxToPdf(req: Request, res: Response): Promise<void> {
  const isFr = (req.headers?.['accept-language'] || '').toLowerCase().includes('fr');

  if (!req.file || !req.file.buffer) {
    res.status(400).json({
      code: 'NO_FILE',
      error: isFr
        ? 'Aucun fichier de présentation PowerPoint fourni'
        : 'No PowerPoint presentation file provided',
    });
    return;
  }

  const validation = validatePptxPayload(
    req.file.buffer,
    req.file.originalname,
    req.file.mimetype
  );

  if (!validation.isValid) {
    const statusCode =
      validation.code === 'PAYLOAD_TOO_LARGE'
        ? 413
        : validation.code === 'INVALID_FORMAT' || validation.code === 'INVALID_SIGNATURE'
        ? 415
        : 400;

    res.status(statusCode).json({
      code: validation.code || 'VALIDATION_FAILED',
      error: isFr
        ? `Échec de validation du fichier : ${validation.error}`
        : validation.error,
    });
    return;
  }

  try {
    const result = await convertPptxToPdf(
      req.file.buffer,
      req.file.originalname || 'presentation.pptx'
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      buildContentDisposition(result.filename, 'pdf')
    );
    res.setHeader('X-Original-Size', String(result.originalSize));
    res.setHeader('X-Converted-Size', String(result.convertedSize));
    res.setHeader('X-Conversion-Engine', 'vector-presentation-pdf-engine');
    res.setHeader('X-Slide-Count', String(result.slideCount));
    if (result.title) {
      res.setHeader('X-Presentation-Title', encodeURIComponent(result.title));
    }

    res.status(200).send(result.buffer);
  } catch (err: any) {
    const rawError = err?.message || String(err);
    const sanitizedError = rawError
      .replace(/(\/[\w.-]+)+/g, '[path]')
      .replace(/--\w+(-\w+)*/g, '')
      .replace(/\b(libreoffice|soffice|impress|python|processpool|docker|oracle|vm)\b/gi, 'engine')
      .replace(/\s+/g, ' ')
      .trim();

    res.status(500).json({
      code: 'CONVERSION_FAILED',
      error: isFr
        ? `Échec de la conversion de la présentation PowerPoint en PDF : ${sanitizedError || 'erreur interne'}`
        : `Failed to convert PowerPoint presentation to PDF: ${sanitizedError || 'internal error'}`,
    });
  }
}
