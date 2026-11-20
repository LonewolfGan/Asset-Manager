import type { Request, Response } from 'express';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { defaultProcessPool } from '../../lib/process-pool.js';
import { BIN, getPythonScriptPath } from '../../lib/binaries.js';
import { buildContentDisposition } from './convert-image.js';

const execFileAsync = promisify(execFile);

export const MAX_EPUB_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
export const MIN_EPUB_FILE_SIZE = 50; // Minimum valid ZIP/OCF header

export interface ConvertEpubToWordResult {
  buffer: Buffer;
  filename: string;
  originalSize: number;
  convertedSize: number;
  title: string;
  author: string;
}

export function buildWordFilename(originalName?: string): string {
  if (!originalName || typeof originalName !== 'string') {
    return 'document.docx';
  }

  const baseOnly = originalName.replace(/^.*[/\\]/, '').replace(/[/\\?%*:|"<>]/g, '');
  const withoutExt = baseOnly.replace(/\.(epub|docx)$/i, '');
  const sanitized = withoutExt.replace(/^\.+/, '').trim();

  return `${sanitized || 'document'}.docx`;
}

export function validateEpubPayload(
  file?: {
    buffer: Buffer;
    originalname?: string;
    mimetype?: string;
    size?: number;
  },
  isFr = false
): { isValid: boolean; code?: string; error?: string } {
  if (!file || !file.buffer) {
    return {
      isValid: false,
      code: 'NO_FILE',
      error: isFr
        ? 'Aucun fichier transmis. Veuillez sélectionner un livre EPUB.'
        : 'No file uploaded. Please select an EPUB e-book.',
    };
  }

  const size = file.size ?? file.buffer.length;
  if (size > MAX_EPUB_FILE_SIZE) {
    return {
      isValid: false,
      code: 'FILE_TOO_LARGE',
      error: isFr
        ? 'Le fichier dépasse la taille maximale autorisée de 50 Mo.'
        : 'File exceeds maximum allowed size of 50 MB.',
    };
  }

  const nameLower = (file.originalname || '').toLowerCase();
  const isEpubExt = nameLower.endsWith('.epub');
  const isEpubMime =
    file.mimetype === 'application/epub+zip' ||
    file.mimetype === 'application/zip' ||
    file.mimetype === 'application/x-zip-compressed';

  if (!isEpubExt && !isEpubMime) {
    return {
      isValid: false,
      code: 'INVALID_FORMAT',
      error: isFr
        ? 'Format non supporté. Veuillez fournir un fichier avec extension .epub valide.'
        : 'Unsupported format. Please provide a valid .epub file.',
    };
  }

  if (size < MIN_EPUB_FILE_SIZE) {
    return {
      isValid: false,
      code: 'CORRUPT_PAYLOAD',
      error: isFr
        ? 'Le fichier est vide ou corrompu (taille inférieure au minimum requis).'
        : 'File is empty or corrupt (size below minimum threshold).',
    };
  }

  // EPUB OCF container must be a valid ZIP starting with PK\x03\x04
  const hasZipSignature =
    file.buffer[0] === 0x50 &&
    file.buffer[1] === 0x4b &&
    file.buffer[2] === 0x03 &&
    file.buffer[3] === 0x04;

  if (!hasZipSignature) {
    return {
      isValid: false,
      code: 'INVALID_FORMAT',
      error: isFr
        ? 'Signature binaire EPUB invalide : le fichier ne correspond pas à un conteneur OCF/ZIP valide.'
        : 'Invalid EPUB binary signature: file does not match a valid OCF/ZIP container.',
    };
  }

  return { isValid: true };
}

export async function convertEpubBufferToWord(
  inputBuffer: Buffer,
  originalName?: string,
  options?: { isFr?: boolean; timeoutMs?: number; signal?: AbortSignal }
): Promise<ConvertEpubToWordResult> {
  const timeoutMs = options?.timeoutMs ?? 120_000;
  const scriptPath = getPythonScriptPath('epub_to_word.py');

  return defaultProcessPool.run(
    async (ctx) => {
      const inputPath = join(ctx.workspaceDir, 'input.epub');
      const outputPath = join(ctx.workspaceDir, 'output.docx');

      await writeFile(inputPath, inputBuffer);

      const args = ['--input', inputPath, '--output', outputPath];

      let stdout = '';
      try {
        const proc = await execFileAsync(BIN.python3, [scriptPath, ...args], {
          signal: options?.signal ?? ctx.signal,
          timeout: timeoutMs,
          maxBuffer: 50 * 1024 * 1024,
          env: {
            ...process.env,
            http_proxy: '',
            https_proxy: '',
            all_proxy: '',
            HTTP_PROXY: '',
            HTTPS_PROXY: '',
            ALL_PROXY: '',
          },
        });
        stdout = proc.stdout || '';
      } catch (err: unknown) {
        const stderr = (err as { stderr?: string })?.stderr || '';
        const msg = err instanceof Error ? err.message : String(err);
        const cleanMsg = (stderr || msg)
          .replace(/(\/[\w.-]+)+/g, '[path]')
          .replace(/--\w+(-\w+)*/g, '')
          .replace(/\b(libreoffice|soffice|python|processpool)\b/gi, 'engine')
          .replace(/\s+/g, ' ')
          .trim();
        throw new Error(`EPUB to Word conversion failed: ${cleanMsg}`);
      }

      let bookTitle = 'Document';
      let bookAuthor = '';
      try {
        const meta = JSON.parse(stdout);
        if (meta.title) bookTitle = meta.title;
        if (meta.author) bookAuthor = meta.author;
      } catch {
        // Fallback default title
      }

      const outputBuffer = await readFile(outputPath);
      const filename = buildWordFilename(originalName);

      return {
        buffer: outputBuffer,
        filename,
        originalSize: inputBuffer.length,
        convertedSize: outputBuffer.length,
        title: bookTitle,
        author: bookAuthor,
      };
    },
    { timeoutMs }
  );
}

export async function handleEpubToWord(req: Request, res: Response): Promise<void> {
  const isFr = req.query?.isFr === 'true' || Boolean(req.headers?.['accept-language']?.includes('fr'));

  const validation = validateEpubPayload(req.file, isFr);
  if (!validation.isValid) {
    let status = 400;
    if (validation.code === 'FILE_TOO_LARGE') {
      status = 413;
    } else if (validation.code === 'INVALID_FORMAT') {
      status = 415;
    }
    res.status(status).json({
      code: validation.code,
      error: validation.error,
    });
    return;
  }

  try {
    const result = await convertEpubBufferToWord(req.file!.buffer, req.file!.originalname, {
      isFr,
    });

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
    res.setHeader('X-Conversion-Engine', 'document-engine-epub-spine');
    const safeTitle = (result.title || '').slice(0, 200);
    res.setHeader('X-Book-Title', encodeURIComponent(safeTitle));

    res.status(200).send(result.buffer);
  } catch (err: any) {
    const rawError = err?.message || String(err);
    const sanitizedError = rawError
      .replace(/(\/[\w.-]+)+/g, '[path]')
      .replace(/--\w+(-\w+)*/g, '')
      .replace(/\b(libreoffice|soffice|python|processpool)\b/gi, 'engine')
      .replace(/\s+/g, ' ')
      .trim();

    res.status(500).json({
      code: 'CONVERSION_FAILED',
      error: isFr
        ? `Échec de la conversion du livre EPUB en Word: ${sanitizedError || 'erreur interne'}`
        : `Failed to convert EPUB e-book to Word: ${sanitizedError || 'internal error'}`,
    });
  }
}
