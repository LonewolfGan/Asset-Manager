import type { Request, Response } from 'express';
import TurndownService from 'turndown';

export interface HtmlToMarkdownOptions {
  headingStyle?: 'atx' | 'setext';
  bulletListMarker?: '-' | '*' | '+';
  codeBlockStyle?: 'fenced' | 'indented';
  emDelimiter?: '_' | '*';
  strongDelimiter?: '**' | '__';
  gfmTables?: boolean;
  strikethrough?: boolean;
}

export interface MarkdownStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  lines: number;
  headings: number;
  tables: number;
}

export function buildMarkdownFilename(originalName?: string): string {
  if (!originalName || typeof originalName !== 'string') {
    return 'document.md';
  }
  const clean = originalName.replace(/^.*[/\\]/, '').trim();
  const base = clean.replace(/\.(html?|xhtml)$/i, '').trim();
  return `${base || 'document'}.md`;
}

export function computeMarkdownStats(markdown: string): MarkdownStats {
  const characters = markdown.length;
  const charactersNoSpaces = markdown.replace(/\s/g, '').length;
  const trimmed = markdown.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const lines = markdown ? markdown.split('\n').length : 0;
  const headings = (markdown.match(/^#{1,6}\s+/gm) || []).length;
  const tableMatches = markdown.match(/^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/gm);
  const tables = tableMatches ? tableMatches.length : 0;

  return { words, characters, charactersNoSpaces, lines, headings, tables };
}

export function addGfmRules(turndown: TurndownService, options?: HtmlToMarkdownOptions): void {
  if (options?.strikethrough !== false) {
    turndown.addRule('strikethrough', {
      filter: ['del', 's', 'strike'],
      replacement: (content) => `~~${content}~~`,
    });
  }

  if (options?.gfmTables !== false) {
    turndown.addRule('table', {
      filter: 'table',
      replacement: (content) => `\n\n${content.trim()}\n\n`,
    });

    turndown.addRule('tableRow', {
      filter: 'tr',
      replacement: (content, node) => {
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
      replacement: (content) => {
        const clean = content.replace(/[\r\n]+/g, ' ').trim().replace(/\|/g, '\\|');
        return ` ${clean || ' '} |`;
      },
    });
  }

  turndown.remove([
    'script',
    'style',
    'noscript',
    'meta',
    'link',
    'iframe',
    'frame',
    'object',
    'embed',
    'applet',
    'base',
  ]);
}

export function createTurndownService(options?: HtmlToMarkdownOptions): TurndownService {
  const turndown = new TurndownService({
    headingStyle: options?.headingStyle ?? 'atx',
    bulletListMarker: options?.bulletListMarker ?? '-',
    codeBlockStyle: options?.codeBlockStyle ?? 'fenced',
    emDelimiter: options?.emDelimiter ?? '*',
    strongDelimiter: options?.strongDelimiter ?? '**',
  });

  addGfmRules(turndown, options);
  return turndown;
}

export function convertHtmlToMarkdown(
  rawHtml: string,
  options?: HtmlToMarkdownOptions
): string {
  if (!rawHtml || !rawHtml.trim()) {
    throw new Error('Le contenu HTML est vide / HTML content is empty');
  }

  const turndown = createTurndownService(options);
  return turndown.turndown(rawHtml);
}

function parseBoolean(val: any, fallback: boolean): boolean {
  if (val === undefined || val === null) return fallback;
  if (typeof val === 'boolean') return val;
  const s = String(val).toLowerCase().trim();
  return s === 'true' || s === '1';
}

export async function handleHtmlToMarkdown(req: Request, res: Response): Promise<void> {
  const isFr = (req.headers?.['accept-language'] as string | undefined)?.includes('fr') ?? false;

  let rawHtml: string | undefined;
  let originalFilename = 'document.html';

  if (req.file) {
    const ext = req.file.originalname.split('.').pop()?.toLowerCase();
    const isHtmlExt = ext === 'html' || ext === 'htm' || ext === 'xhtml';
    const isHtmlMime =
      req.file.mimetype.includes('html') || req.file.mimetype === 'application/xhtml+xml';

    if (!isHtmlExt && !isHtmlMime) {
      res.status(415).json({
        error: isFr
          ? 'Type de fichier non supporté. Veuillez envoyer un fichier .html, .htm ou .xhtml.'
          : 'Unsupported file type. Please upload a .html, .htm, or .xhtml file.',
      });
      return;
    }

    rawHtml = req.file.buffer.toString('utf-8');
    originalFilename = req.file.originalname;
  } else if (req.body && typeof req.body.htmlText === 'string') {
    rawHtml = req.body.htmlText;
    if (typeof req.body.filename === 'string' && req.body.filename.trim()) {
      originalFilename = req.body.filename.trim();
    }
  }

  if (!rawHtml || !rawHtml.trim()) {
    res.status(400).json({
      error: isFr
        ? 'Aucun contenu HTML fourni (fichier manquant ou htmlText vide).'
        : 'No HTML content provided (missing file or empty htmlText).',
    });
    return;
  }

  try {
    const options: HtmlToMarkdownOptions = {
      headingStyle: req.body?.headingStyle === 'setext' ? 'setext' : 'atx',
      bulletListMarker: ['*', '+', '-'].includes(req.body?.bulletListMarker)
        ? req.body.bulletListMarker
        : '-',
      codeBlockStyle: req.body?.codeBlockStyle === 'indented' ? 'indented' : 'fenced',
      emDelimiter: req.body?.emDelimiter === '*' ? '*' : '_',
      strongDelimiter: req.body?.strongDelimiter === '__' ? '__' : '**',
      gfmTables: parseBoolean(req.body?.gfmTables, true),
      strikethrough: parseBoolean(req.body?.strikethrough, true),
    };

    const markdownOutput = convertHtmlToMarkdown(rawHtml, options);
    const stats = computeMarkdownStats(markdownOutput);
    const outFilename = buildMarkdownFilename(originalFilename);
    const asciiFilename = outFilename.replace(/[^\x20-\x7E]/g, '_');
    const utf8Filename = encodeURIComponent(outFilename);
    const buffer = Buffer.from(markdownOutput, 'utf-8');

    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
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
      error: error.message || (isFr ? 'Échec de conversion HTML en Markdown.' : 'HTML to Markdown conversion failed.'),
    });
  }
}
