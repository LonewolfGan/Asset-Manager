import type { Request, Response } from 'express';
import { writeFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import mammoth from 'mammoth';
import { defaultProcessPool, type ProcessContext } from '../../lib/process-pool.js';
import { runHardenedSoffice } from '../../lib/libreoffice.js';
import { apiError } from '../../lib/errors.js';
import { buildContentDisposition } from './convert-image.js';

export interface WordToEpubStats {
  words: number;
  characters: number;
  lines: number;
}

export interface WordToEpubServerResult {
  epubBuffer: Buffer;
  rawText: string;
  title: string;
  filename: string;
  stats: WordToEpubStats;
}

export interface ConvertWordToEpubOptions {
  filename?: string;
  title?: string;
  author?: string;
  isDoc?: boolean;
  signal?: AbortSignal;
}

export function buildEpubFilename(originalName: string): string {
  const baseTitle = originalName.replace(/\.(docx?|doc)$/i, '').trim();
  const cleanTitle = baseTitle.replace(/^[.\s_-]+/, '').trim();
  return `${cleanTitle || 'document'}.epub`;
}

export function computeEpubStats(text: string): WordToEpubStats {
  const clean = text.trim();
  const words = clean.length > 0 ? clean.split(/\s+/).length : 0;
  const lines = clean.length > 0 ? clean.split('\n').filter((l) => l.trim().length > 0).length : 0;
  return {
    words,
    characters: text.length,
    lines,
  };
}

export async function convertWordToEpub(
  buffer: Buffer,
  options: ConvertWordToEpubOptions = {}
): Promise<WordToEpubServerResult> {
  if (!buffer || buffer.length < 100) {
    const err = new Error('Invalid or empty Word document buffer');
    (err as any).code = 'INVALID_BUFFER';
    throw err;
  }

  let htmlBody = '';
  let rawText = '';

  if (options.isDoc) {
    if (options.signal?.aborted) {
      throw new Error('Conversion aborted');
    }
    // Legacy binary .doc (Word 97-2003) via LibreOffice under ProcessPool
    await defaultProcessPool.run(
      async (ctx: ProcessContext) => {
        const workspaceDir = ctx.workspaceDir;
        const inputDocPath = join(workspaceDir, 'input.doc');
        await writeFile(inputDocPath, buffer);

        await runHardenedSoffice(
          workspaceDir,
          ['--convert-to', 'html:XHTML Writer File:UTF8', '--outdir', workspaceDir, inputDocPath],
          { timeoutMs: 30_000, signal: options.signal, poolSignal: ctx.signal }
        );

        const htmlPath = join(workspaceDir, 'input.html');
        htmlBody = await readFile(htmlPath, 'utf-8');
        rawText = htmlBody.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      },
      { timeoutMs: 30_000 }
    );
  } else {
    // Modern OOXML .docx via Mammoth
    const [htmlResult, textResult] = await Promise.all([
      mammoth.convertToHtml({ buffer }),
      mammoth.extractRawText({ buffer }),
    ]);
    htmlBody = htmlResult.value;
    rawText = textResult.value;
  }

  const filename = options.filename ? buildEpubFilename(options.filename) : 'document.epub';
  const bookTitle = options.title || filename.replace(/\.epub$/i, '') || 'Document';
  const bookAuthor = options.author || 'EverydayTools';

  const chapters = [
    {
      title: bookTitle,
      content: htmlBody || '<p>Document content</p>',
    },
  ];

  // Dynamic import of epub-gen-memory
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const epubModule = (await import('epub-gen-memory')) as any;
  const epubGen = epubModule.default?.default || epubModule.default || epubModule;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let epubBuffer: any;
  if (typeof epubGen === 'function') {
    epubBuffer = await epubGen(
      {
        title: bookTitle,
        author: bookAuthor,
      },
      chapters
    );
  } else {
    const EPubClass = epubModule.EPub || epubModule.default?.EPub;
    const epubInstance = new EPubClass(
      {
        title: bookTitle,
        author: bookAuthor,
      },
      chapters
    );
    epubBuffer = await epubInstance.genEpub();
  }

  const finalBuffer = Buffer.isBuffer(epubBuffer) ? epubBuffer : Buffer.from(epubBuffer);
  const stats = computeEpubStats(rawText);

  return {
    epubBuffer: finalBuffer,
    rawText,
    title: bookTitle,
    filename,
    stats,
  };
}

export async function handleWordToEpub(req: Request, res: Response): Promise<void> {
  if (!req.file || !req.file.buffer) {
    apiError(res, 400, 'NO_FILE', 'No Word document file provided');
    return;
  }

  const originalName = req.file.originalname || 'document.docx';
  const lowerName = originalName.toLowerCase();
  const isDocx = lowerName.endsWith('.docx');
  const isDoc = lowerName.endsWith('.doc');

  const validMimes = [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'application/octet-stream',
  ];

  if (!isDocx && !isDoc && !validMimes.includes(req.file.mimetype)) {
    apiError(res, 415, 'UNSUPPORTED_TYPE', 'File must be a Word document (.docx or .doc)');
    return;
  }

  const title = typeof req.body?.title === 'string' ? req.body.title : undefined;
  const author = typeof req.body?.author === 'string' ? req.body.author : undefined;

  try {
    const result = await convertWordToEpub(req.file.buffer, {
      filename: originalName,
      title,
      author,
      isDoc,
    });

    const wantsJson =
      req.headers.accept?.includes('application/json') ||
      req.query?.format === 'json';

    if (wantsJson) {
      res.json({
        success: true,
        filename: result.filename,
        title: result.title,
        stats: result.stats,
        epubBase64: result.epubBuffer.toString('base64'),
      });
      return;
    }

    const baseName = result.filename.replace(/\.epub$/i, '');
    res.set({
      'Content-Type': 'application/epub+zip',
      'Content-Disposition': buildContentDisposition(baseName, 'epub'),
    });
    res.send(result.epubBuffer);
  } catch (error: any) {
    if (error?.code === 'INVALID_BUFFER') {
      apiError(res, 400, 'INVALID_BUFFER', error.message);
      return;
    }
    apiError(res, 500, 'CONVERSION_FAILED', error?.message || 'Word to EPUB conversion failed');
  }
}
