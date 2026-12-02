import type { Request, Response } from 'express';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import mammoth from 'mammoth';
import { defaultProcessPool } from '../../lib/process-pool.js';
import { BIN } from '../../lib/binaries.js';
import {
  prepareHardenedProfile,
  getHardenedSofficeArgs,
  HARDENED_LO_ENV,
} from '../../lib/libreoffice.js';
import { apiError } from '../../lib/errors.js';
import { buildContentDisposition } from './convert-image.js';

const execFileAsync = promisify(execFile);

export interface WordToHtmlStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  headings: number;
  tables: number;
  images: number;
}

export interface WordToHtmlServerResult {
  buffer: Buffer;
  html: string;
  wordCount: number;
  charCount: number;
  charCountNoSpaces: number;
  lineCount: number;
  headingsCount: number;
  tablesCount: number;
  imagesCount: number;
}

export interface ConvertWordToHtmlOptions {
  filename?: string;
  standalone?: boolean;
  signal?: AbortSignal;
}

export function cleanBOM(str: string): string {
  return str.replace(/^\ufeff/, '');
}

function escapeTitle(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function wrapStandaloneHtml(bodyHtml: string, title?: string): string {
  const safeTitle = escapeTitle(title || 'Document');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${safeTitle}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; max-width: 800px; margin: 2rem auto; padding: 0 1rem; color: #1f2937; }
    table { border-collapse: collapse; width: 100%; margin: 1rem 0; }
    th, td { border: 1px solid #e5e7eb; padding: 0.5rem 0.75rem; text-align: left; }
    th { background-color: #f9fafb; font-weight: 600; }
    img { max-width: 100%; height: auto; }
    pre, code { background: #f3f4f6; border-radius: 4px; padding: 0.2rem 0.4rem; font-family: monospace; }
  </style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

export function computeStats(html: string): WordToHtmlStats {
  const textOnly = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = textOnly.length > 0 ? textOnly.split(/\s+/).length : 0;
  const characters = html.length;
  const charactersNoSpaces = html.replace(/\s+/g, '').length;
  const lines = html.length > 0 ? html.split(/\r\n|\r|\n/).length : 0;

  const headings = (html.match(/<h[1-6][^>]*>/gi) || []).length;
  const tables = (html.match(/<table[^>]*>/gi) || []).length;
  const images = (html.match(/<img[^>]*>/gi) || []).length;

  return { words, characters, charactersNoSpaces, lines, headings, tables, images };
}

/**
 * Converts a Word (.docx or .doc) buffer into clean HTML5.
 * Uses fast in-memory Mammoth for OOXML (.docx) with embedded image data URIs,
 * and LibreOffice headless fallback under ProcessPool for legacy .doc.
 */
export async function convertWordToHtml(
  inputBuffer: Buffer,
  options?: ConvertWordToHtmlOptions
): Promise<WordToHtmlServerResult> {
  if (!inputBuffer || inputBuffer.length === 0) {
    const err = new Error('Empty or invalid input buffer');
    (err as any).code = 'INVALID_BUFFER';
    throw err;
  }

  if (options?.signal?.aborted) {
    throw new Error('Conversion aborted');
  }

  const filename = options?.filename || 'document.docx';
  const isLegacyDoc = /\.doc$/i.test(filename);
  let htmlContent = '';

  if (!isLegacyDoc) {
    try {
      const mammothResult = await mammoth.convertToHtml(
        { buffer: inputBuffer },
        {
          convertImage: mammoth.images.imgElement((element: any) =>
            element.read('base64').then((imageBuffer: string) => ({
              src: `data:${element.contentType};base64,${imageBuffer}`,
            }))
          ),
        }
      );
      htmlContent = mammothResult.value;
    } catch {
      htmlContent = '';
    }
  }

  // If legacy binary .doc or mammoth failed, run LibreOffice conversion under ProcessPool
  if (isLegacyDoc || !htmlContent) {
    htmlContent = await defaultProcessPool.run(
      async (ctx) => {
        const workspaceDir = ctx.workspaceDir;
        const profileDir = join(workspaceDir, 'lo-profile');
        const ext = isLegacyDoc ? 'doc' : 'docx';
        const inPath = join(workspaceDir, `input.${ext}`);
        await Promise.all([
          writeFile(inPath, inputBuffer),
          prepareHardenedProfile(profileDir),
        ]);

        await execFileAsync(
          BIN.soffice,
          [
            ...getHardenedSofficeArgs(profileDir),
            '--convert-to',
            'html:XHTML Writer File:UTF8',
            '--outdir',
            workspaceDir,
            inPath,
          ],
          {
            timeout: 30_000,
            signal: ctx.signal,
            env: HARDENED_LO_ENV,
          }
        );

        const outPath = join(workspaceDir, 'input.html');
        return await readFile(outPath, 'utf-8');
      },
      { timeoutMs: 30_000 }
    );
  }

  const cleanBodyHtml = cleanBOM(htmlContent);
  const title = filename.replace(/\.(docx?|doc)$/i, '');
  const shouldWrap = options?.standalone !== false;
  const finalHtml = shouldWrap ? wrapStandaloneHtml(cleanBodyHtml, title) : cleanBodyHtml;

  const stats = computeStats(cleanBodyHtml);
  const outBuffer = Buffer.from(finalHtml, 'utf-8');

  return {
    buffer: outBuffer,
    html: finalHtml,
    wordCount: stats.words,
    charCount: stats.characters,
    charCountNoSpaces: stats.charactersNoSpaces,
    lineCount: stats.lines,
    headingsCount: stats.headings,
    tablesCount: stats.tables,
    imagesCount: stats.images,
  };
}

/**
 * Express handler for POST /convert/word-to-html & /tools/word-to-html
 */
export async function handleWordToHtml(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    apiError(res, 400, 'NO_FILE', 'No file uploaded');
    return;
  }

  const rawName = req.file.originalname ?? 'document.docx';
  const isWord =
    /\.(docx?|doc)$/i.test(rawName) ||
    req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    req.file.mimetype === 'application/msword';

  if (!isWord) {
    apiError(res, 415, 'UNSUPPORTED_TYPE', 'Uploaded file is not a supported Word document');
    return;
  }

  const baseName = rawName.replace(/\.(docx?|doc)$/i, '');
  const outFilename = `${baseName || 'document'}.html`;

  try {
    const wantsJson = req.headers.accept?.includes('application/json');
    const result = await convertWordToHtml(req.file.buffer, {
      filename: rawName,
      standalone: !wantsJson,
    });

    if (wantsJson) {
      res.json({
        success: true,
        filename: outFilename,
        html: result.html,
        stats: {
          words: result.wordCount,
          characters: result.charCount,
          charactersNoSpaces: result.charCountNoSpaces,
          lines: result.lineCount,
          headings: result.headingsCount,
          tables: result.tablesCount,
          images: result.imagesCount,
        },
      });
      return;
    }

    res.set({
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': buildContentDisposition(outFilename, 'html'),
      'Cache-Control': 'no-store',
      'X-Word-Count': String(result.wordCount),
      'X-Headings-Count': String(result.headingsCount),
      'X-Tables-Count': String(result.tablesCount),
      'X-Images-Count': String(result.imagesCount),
    });

    res.send(result.buffer);
  } catch (err) {
    apiError(
      res,
      500,
      'CONVERSION_FAILED',
      err instanceof Error ? err.message : 'Word to HTML conversion failed'
    );
  }
}
