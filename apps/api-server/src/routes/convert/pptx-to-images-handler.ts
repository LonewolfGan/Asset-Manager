import type { Request, Response } from 'express';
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

export interface PptxToImagesResult {
  buffer: Buffer;
  filename: string;
  originalSize: number;
  convertedSize: number;
  slideCount: number;
  format: string;
  dpi: number;
}

export function buildZipFilename(originalName?: string): string {
  if (!originalName || typeof originalName !== 'string') {
    return 'presentation_slides.zip';
  }
  const baseOnly = path.basename(originalName);
  const clean = baseOnly.replace(/[/\\?%*:|"<>]/g, '').trim();
  const baseName = clean.replace(/\.(pptx|ppt|zip)$/i, '').replace(/^\.+/, '').trim();
  const safeBase = baseName || 'presentation';
  return `${safeBase}_slides.zip`;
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

export async function convertPptxToImages(
  inputBuffer: Buffer,
  filename: string,
  options?: { format?: string; dpi?: number }
): Promise<PptxToImagesResult> {
  const resultFilename = buildZipFilename(filename);
  const targetFormat = (options?.format || 'png').toLowerCase() === 'jpeg' || (options?.format || 'png').toLowerCase() === 'jpg' ? 'jpeg' : 'png';
  const targetDpi = options?.dpi && [72, 150, 300].includes(Number(options.dpi)) ? Number(options.dpi) : 150;

  return defaultProcessPool.run(async (ctx) => {
    const workspaceDir = ctx.workspaceDir;
    const isPpt = filename.toLowerCase().endsWith('.ppt');
    const inputExt = isPpt ? '.ppt' : '.pptx';
    const inputPath = path.join(workspaceDir, `input${inputExt}`);
    const outputZipPath = path.join(workspaceDir, 'output.zip');

    await fs.writeFile(inputPath, inputBuffer);

    const scriptPath = getPythonScriptPath('pptx_to_images.py');

    const { stdout } = await execFileAsync(
      BIN.python3,
      [
        scriptPath,
        inputPath,
        outputZipPath,
        '--format',
        targetFormat,
        '--dpi',
        String(targetDpi),
      ],
      {
        cwd: workspaceDir,
        timeout: 90000,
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

    let metadata: { slideCount?: number; format?: string; dpi?: number } = {};
    try {
      metadata = JSON.parse(stdout.trim());
    } catch {
      metadata = {};
    }

    const zipBuffer = await fs.readFile(outputZipPath);

    return {
      buffer: zipBuffer,
      filename: resultFilename,
      originalSize: inputBuffer.length,
      convertedSize: zipBuffer.length,
      slideCount: metadata.slideCount || 1,
      format: metadata.format || targetFormat,
      dpi: metadata.dpi || targetDpi,
    };
  });
}

export async function handlePptxToImages(req: Request, res: Response): Promise<void> {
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

  const formatParam = (req.query?.format || req.body?.format || 'png') as string;
  const dpiParam = Number(req.query?.dpi || req.body?.dpi || 150);

  try {
    const result = await convertPptxToImages(
      req.file.buffer,
      req.file.originalname || 'presentation.pptx',
      { format: formatParam, dpi: dpiParam }
    );

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      buildContentDisposition(result.filename, 'zip')
    );
    res.setHeader('X-Original-Size', String(result.originalSize));
    res.setHeader('X-Converted-Size', String(result.convertedSize));
    res.setHeader('X-Conversion-Engine', 'vector-presentation-images-engine');
    res.setHeader('X-Slide-Count', String(result.slideCount));
    res.setHeader('X-Output-Format', result.format);
    res.setHeader('X-Output-Dpi', String(result.dpi));

    res.status(200).send(result.buffer);
  } catch (err: any) {
    const rawError = err?.message || String(err);
    const sanitizedError = rawError
      .replace(/(\/[\w.-]+)+/g, '[path]')
      .replace(/--\w+(-\w+)*/g, '')
      .replace(/\b(libreoffice|soffice|impress|python|processpool|pymupdf|docker|oracle|vm)\b/gi, 'engine')
      .replace(/\s+/g, ' ')
      .trim();

    res.status(500).json({
      code: 'CONVERSION_FAILED',
      error: isFr
        ? `Échec de l'export des diapositives PowerPoint en images : ${sanitizedError || 'erreur interne'}`
        : `Failed to export PowerPoint slides to images: ${sanitizedError || 'internal error'}`,
    });
  }
}
