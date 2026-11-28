import type { ConversionFormat } from '@/components/conversion';

export const getSourceFormat = (isFr: boolean): ConversionFormat => ({
  name: 'HTML',
  extension: 'html',
  icon: '/icons/html.svg',
  color: 'var(--accent, #ea580c)',
  subLabel: isFr ? 'Document HTML5' : 'HTML5 Document',
});

export const getTargetFormat = (isFr: boolean): ConversionFormat => ({
  name: 'Markdown',
  extension: 'md',
  icon: '/icons/markdown.svg',
  color: 'var(--accent, #0284c7)',
  subLabel: isFr ? 'Syntaxe Markdown' : 'Markdown Syntax',
});

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export function validateHtmlInputFile(file: File, isFr: boolean): FileValidationResult {
  const hasHtmlExt = /\.(html?|xhtml)$/i.test(file.name);
  const hasHtmlMime = file.type === 'text/html' || file.type === 'application/xhtml+xml';
  const isHtml = hasHtmlExt || hasHtmlMime;

  if (!isHtml) {
    return {
      isValid: false,
      error: isFr
        ? 'Veuillez sélectionner un fichier HTML (.html, .htm, .xhtml) valide.'
        : 'Please select a valid HTML file (.html, .htm, .xhtml).',
    };
  }

  if (file.size > 20 * 1024 * 1024) {
    return {
      isValid: false,
      error: isFr
        ? 'Le fichier dépasse la taille maximale autorisée de 20 Mo.'
        : 'File exceeds the maximum allowed size of 20 MB.',
    };
  }

  return { isValid: true };
}

export function buildMarkdownFilename(originalName?: string): string {
  if (!originalName || typeof originalName !== 'string') {
    return 'document.md';
  }
  const clean = originalName.replace(/^.*[/\\]/, '').trim();
  const base = clean.replace(/\.(html?|xhtml)$/i, '').trim();
  return `${base || 'document'}.md`;
}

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

export function addGfmRules(turndown: any, options?: HtmlToMarkdownOptions): void {
  if (options?.strikethrough !== false) {
    turndown.addRule('strikethrough', {
      filter: ['del', 's', 'strike'],
      replacement: (content: string) => `~~${content}~~`,
    });
  }

  if (options?.gfmTables !== false) {
    turndown.addRule('table', {
      filter: 'table',
      replacement: (content: string) => `\n\n${content.trim()}\n\n`,
    });

    turndown.addRule('tableRow', {
      filter: 'tr',
      replacement: (content: string, node: any) => {
        const parent = node?.parentNode;
        const isFirstRow = parent && node === parent.firstElementChild;
        let border = '';
        if (isFirstRow) {
          const cells = Array.from(node?.children || []);
          border = '\n|' + cells.map(() => ' --- |').join('');
        }
        return '\n|' + content + border;
      },
    });

    turndown.addRule('tableCell', {
      filter: ['th', 'td'],
      replacement: (content: string) => {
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

export async function convertHtmlToMarkdown(
  rawHtml: string,
  options?: HtmlToMarkdownOptions
): Promise<string> {
  if (!rawHtml || !rawHtml.trim()) {
    throw new Error('Le contenu HTML est vide / HTML content is empty');
  }

  const TurndownModule = await import('turndown');
  const TurndownService = TurndownModule.default ?? TurndownModule;

  const turndown = new TurndownService({
    headingStyle: options?.headingStyle ?? 'atx',
    bulletListMarker: options?.bulletListMarker ?? '-',
    codeBlockStyle: options?.codeBlockStyle ?? 'fenced',
    emDelimiter: options?.emDelimiter ?? '*',
    strongDelimiter: options?.strongDelimiter ?? '**',
  });

  addGfmRules(turndown, options);
  return turndown.turndown(rawHtml);
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
