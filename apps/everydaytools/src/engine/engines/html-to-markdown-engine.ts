import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  buildMarkdownFilename,
  convertHtmlToMarkdown,
  computeMarkdownStats,
  type HtmlToMarkdownOptions,
  type MarkdownStats,
} from '@/lib/html-to-markdown-logic';

export interface HtmlToMarkdownExecuteOptions extends ToolExecuteOptions, HtmlToMarkdownOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface HtmlToMarkdownMetadata extends Record<string, unknown> {
  textOutput: string;
  originalSize: number;
  resultSize: number;
  stats: MarkdownStats;
  options: HtmlToMarkdownOptions;
}

export function createHtmlToMarkdownEngine(
  defaultOptions?: Partial<HtmlToMarkdownExecuteOptions>
): ToolEngineContract<File, HtmlToMarkdownExecuteOptions, Blob> {
  return {
    id: 'html-to-markdown',
    name: 'HTML to Markdown',

    async execute(
      file: File,
      options?: HtmlToMarkdownExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr ? 'Lecture du document HTML...' : 'Reading HTML document...',
      });

      const rawHtml = await file.text();

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 50,
        stage: 'converting',
        message: isFr ? 'Transformation en syntaxe Markdown...' : 'Transforming into Markdown syntax...',
      });

      const conversionOptions: HtmlToMarkdownOptions = {
        headingStyle: merged.headingStyle ?? 'atx',
        bulletListMarker: merged.bulletListMarker ?? '-',
        codeBlockStyle: merged.codeBlockStyle ?? 'fenced',
        emDelimiter: merged.emDelimiter ?? '*',
        strongDelimiter: merged.strongDelimiter ?? '**',
        gfmTables: merged.gfmTables ?? true,
        strikethrough: merged.strikethrough ?? true,
      };

      const markdownOutput = await convertHtmlToMarkdown(rawHtml, conversionOptions);

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 85,
        stage: 'generating',
        message: isFr ? 'Génération du fichier Markdown...' : 'Generating Markdown file...',
      });

      const stats = computeMarkdownStats(markdownOutput);
      const outFilename = buildMarkdownFilename(merged.baseName || file.name);
      const blob = new Blob([markdownOutput], { type: 'text/markdown;charset=utf-8' });

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Conversion terminée avec succès !' : 'Conversion completed successfully!',
      });

      const metadata: HtmlToMarkdownMetadata = {
        textOutput: markdownOutput,
        originalSize: file.size,
        resultSize: blob.size,
        stats,
        options: conversionOptions,
      };

      return {
        data: blob,
        filename: outFilename,
        metadata,
      };
    },
  };
}
