import type { Request, Response } from 'express';
import { Document, Packer } from 'docx';
import { compileMarkdownToDocxElements } from './markdown-docx-compiler.js';

export interface MarkdownToDocxOptions {
  font?: string;
  fontSize?: number; // in pt (default: 11)
  lineSpacing?: number;
  tableBorders?: boolean;
}

export interface MarkdownStats {
  words: number;
  characters: number;
  lines: number;
  headings: number;
  tables: number;
}

export function buildDocxFilename(originalName?: string): string {
  if (!originalName || typeof originalName !== 'string') {
    return 'document.docx';
  }
  const clean = originalName.replace(/^.*[/\\]/, '').trim();
  const base = clean.replace(/\.(md|markdown|txt)$/i, '').trim();
  return `${base || 'document'}.docx`;
}

export function computeMarkdownStats(markdown: string): MarkdownStats {
  const characters = markdown.length;
  const trimmed = markdown.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const lines = markdown ? markdown.split('\n').length : 0;
  const headings = (markdown.match(/^#{1,6}\s+/gm) || []).length;
  const tableMatches = markdown.match(/^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/gm);
  const tables = tableMatches ? tableMatches.length : 0;

  return { words, characters, lines, headings, tables };
}

export async function convertMarkdownToDocxBuffer(
  markdown: string,
  options?: MarkdownToDocxOptions
): Promise<Buffer> {
  if (!markdown || !markdown.trim()) {
    throw new Error('Le contenu Markdown est vide / Markdown content is empty');
  }

  const elements = compileMarkdownToDocxElements(markdown, options);
  const doc = new Document({
    sections: [{ children: elements }],
  });

  return await Packer.toBuffer(doc);
}

export async function handleMarkdownToDocx(req: Request, res: Response): Promise<void> {
  const isFr = (req.headers?.['accept-language'] as string | undefined)?.includes('fr') ?? false;

  let rawMarkdown: string | undefined;
  let originalFilename = 'document.md';

  if (req.file) {
    const ext = req.file.originalname.split('.').pop()?.toLowerCase();
    const isMdExt = ext === 'md' || ext === 'markdown' || ext === 'txt';
    const isMdMime =
      req.file.mimetype.includes('markdown') ||
      req.file.mimetype.includes('text') ||
      req.file.mimetype === 'application/octet-stream';

    if (!isMdExt && !isMdMime) {
      res.status(415).json({
        error: isFr
          ? 'Type de fichier non supporté. Veuillez envoyer un fichier .md, .markdown ou .txt.'
          : 'Unsupported file type. Please upload a .md, .markdown, or .txt file.',
      });
      return;
    }

    rawMarkdown = req.file.buffer.toString('utf-8');
    originalFilename = req.file.originalname;
  } else if (req.body && typeof req.body.markdown === 'string') {
    rawMarkdown = req.body.markdown;
    if (typeof req.body.filename === 'string' && req.body.filename.trim()) {
      originalFilename = req.body.filename.trim();
    }
  }

  if (!rawMarkdown || !rawMarkdown.trim()) {
    res.status(400).json({
      error: isFr
        ? 'Aucun contenu Markdown fourni (fichier manquant ou champ markdown vide).'
        : 'No Markdown content provided (missing file or empty markdown field).',
    });
    return;
  }

  try {
    const options: MarkdownToDocxOptions = {
      font: req.body?.font || 'Calibri',
      fontSize: Number(req.body?.fontSize) || 11,
      tableBorders: req.body?.tableBorders !== 'false',
    };

    const buffer = await convertMarkdownToDocxBuffer(rawMarkdown, options);
    const stats = computeMarkdownStats(rawMarkdown);
    const outFilename = buildDocxFilename(originalFilename);
    const asciiFilename = outFilename.replace(/[^\x20-\x7E]/g, '_');
    const utf8Filename = encodeURIComponent(outFilename);

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${asciiFilename}"; filename*=UTF-8''${utf8Filename}`
    );
    res.setHeader('X-Words-Count', String(stats.words));
    res.setHeader('X-Characters-Count', String(stats.characters));
    res.setHeader('X-Lines-Count', String(stats.lines));
    res.setHeader('X-Headings-Count', String(stats.headings));
    res.setHeader('X-Tables-Count', String(stats.tables));

    res.send(buffer);
  } catch (error: any) {
    res.status(422).json({
      error:
        error.message ||
        (isFr
          ? 'Échec de conversion Markdown en DOCX.'
          : 'Markdown to DOCX conversion failed.'),
    });
  }
}
