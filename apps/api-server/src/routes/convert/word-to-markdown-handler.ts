import type { Request, Response } from 'express';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import mammoth from 'mammoth';
import TurndownService from 'turndown';
import { defaultProcessPool } from '../../lib/process-pool.js';
import { apiError } from '../../lib/errors.js';
import { buildContentDisposition } from './convert-image.js';

const execFileAsync = promisify(execFile);

export interface WordToMarkdownStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  headings: number;
  tables: number;
}

export interface WordToMarkdownServerResult {
  buffer: Buffer;
  markdown: string;
  wordCount: number;
  charCount: number;
  charCountNoSpaces: number;
  lineCount: number;
  headingsCount: number;
  tablesCount: number;
}

export interface ConvertWordToMarkdownOptions {
  filename?: string;
  signal?: AbortSignal;
}

export function cleanBOM(str: string): string {
  return str.replace(/^\ufeff/, '');
}

export function computeStats(markdown: string): WordToMarkdownStats {
  const trimmed = markdown.trim();
  const words = trimmed.length > 0 ? trimmed.split(/\s+/).length : 0;
  const characters = markdown.length;
  const charactersNoSpaces = markdown.replace(/\s+/g, '').length;
  const lines = markdown.length > 0 ? markdown.split(/\r\n|\r|\n/).length : 0;

  const headings = (markdown.match(/^#{1,6}\s+/gm) || []).length;
  const tableMatches = markdown.match(/^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/gm);
  const tables = tableMatches ? tableMatches.length : 0;

  return { words, characters, charactersNoSpaces, lines, headings, tables };
}

export function addGfmTableRule(turndown: TurndownService): void {
  turndown.addRule('table', {
    filter: 'table',
    replacement: function (content) {
      return '\n\n' + content.trim() + '\n\n';
    },
  });

  turndown.addRule('tableRow', {
    filter: 'tr',
    replacement: function (content, node) {
      const parent = (node as any).parentNode;
      const isFirstRow = parent && node === parent.firstElementChild;
      let border = '';
      if (isFirstRow) {
        const cells = Array.from((node as any).children || []);
        border = '\n|' + cells.map(() => ' --- |').join('');
      }
      return '\n|' + content + border;
    },
  });

  turndown.addRule('tableCell', {
    filter: ['th', 'td'],
    replacement: function (content) {
      const clean = content.replace(/[\r\n]+/g, ' ').trim().replace(/\|/g, '\\|');
      return ' ' + (clean || ' ') + ' |';
    },
  });
}

function createTurndown(): TurndownService {
  const turndown = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    bulletListMarker: '-',
    emDelimiter: '*',
  });
  addGfmTableRule(turndown);
  return turndown;
}

/**
 * Converts a Word (.docx or .doc) buffer into GitHub Flavored Markdown (GFM).
 * Fast in-memory Mammoth + Turndown with GFM tables for OOXML (.docx),
 * and LibreOffice headless fallback under ProcessPool for legacy .doc.
 */
export async function convertWordToMarkdown(
  inputBuffer: Buffer,
  options?: ConvertWordToMarkdownOptions
): Promise<WordToMarkdownServerResult> {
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
        const ext = isLegacyDoc ? 'doc' : 'docx';
        const inPath = join(workspaceDir, `input.${ext}`);
        await writeFile(inPath, inputBuffer);

        await execFileAsync('soffice', [
          '--headless',
          '--convert-to',
          'html:XHTML Writer File:UTF8',
          '--outdir',
          workspaceDir,
          inPath,
        ]);

        const outPath = join(workspaceDir, 'input.html');
        return await readFile(outPath, 'utf-8');
      },
      { timeoutMs: 30_000 }
    );
  }

  const turndown = createTurndown();
  const rawMarkdown = turndown.turndown(htmlContent ?? '');
  const cleanMarkdown = cleanBOM(rawMarkdown);

  const stats = computeStats(cleanMarkdown);
  const outBuffer = Buffer.from(cleanMarkdown, 'utf-8');

  return {
    buffer: outBuffer,
    markdown: cleanMarkdown,
    wordCount: stats.words,
    charCount: stats.characters,
    charCountNoSpaces: stats.charactersNoSpaces,
    lineCount: stats.lines,
    headingsCount: stats.headings,
    tablesCount: stats.tables,
  };
}

/**
 * Express handler for POST /convert/word-to-markdown & /tools/word-to-markdown
 */
export async function handleWordToMarkdown(req: Request, res: Response): Promise<void> {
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
  const outFilename = `${baseName || 'document'}.md`;

  try {
    const result = await convertWordToMarkdown(req.file.buffer, {
      filename: rawName,
    });

    const wantsJson = req.headers.accept?.includes('application/json');
    if (wantsJson) {
      res.json({
        success: true,
        filename: outFilename,
        markdown: result.markdown,
        stats: {
          words: result.wordCount,
          characters: result.charCount,
          charactersNoSpaces: result.charCountNoSpaces,
          lines: result.lineCount,
          headings: result.headingsCount,
          tables: result.tablesCount,
        },
      });
      return;
    }

    res.set({
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': buildContentDisposition(outFilename, 'md'),
      'Cache-Control': 'no-store',
      'X-Word-Count': String(result.wordCount),
      'X-Headings-Count': String(result.headingsCount),
      'X-Tables-Count': String(result.tablesCount),
    });

    res.send(result.buffer);
  } catch (err) {
    apiError(
      res,
      500,
      'CONVERSION_FAILED',
      err instanceof Error ? err.message : 'Word to Markdown conversion failed'
    );
  }
}
