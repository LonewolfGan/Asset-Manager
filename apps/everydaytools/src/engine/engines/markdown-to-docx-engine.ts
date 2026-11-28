import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { Document, Packer } from 'docx';
import {
  buildDocxFilename,
  type MarkdownToDocxOptions,
  type MarkdownStats,
} from '@/lib/markdown-to-docx-logic';
import { compileMarkdownToDocxElements } from '@/lib/markdown-docx-compiler';

export interface MarkdownToDocxExecuteOptions extends ToolExecuteOptions, MarkdownToDocxOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface MarkdownToDocxMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  stats: MarkdownStats;
  options: MarkdownToDocxOptions;
}

export function createMarkdownToDocxEngine(
  defaultOptions?: Partial<MarkdownToDocxExecuteOptions>
): ToolEngineContract<File, MarkdownToDocxExecuteOptions, Blob> {
  return {
    id: 'markdown-to-docx',
    name: 'Markdown to Word',

    async execute(
      file: File,
      options?: MarkdownToDocxExecuteOptions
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
        message: isFr ? 'Lecture du document Markdown...' : 'Reading Markdown document...',
      });

      const markdownText = await file.text();

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      if (!markdownText || !markdownText.trim()) {
        throw new Error(isFr ? 'Le contenu Markdown est vide.' : 'Markdown content is empty.');
      }

      onProgress?.({
        percent: 50,
        stage: 'converting',
        message: isFr ? 'Compilation en document Word OpenXML...' : 'Compiling to OpenXML Word document...',
      });

      const conversionOptions: MarkdownToDocxOptions = {
        font: merged.font ?? 'Calibri',
        fontSize: merged.fontSize ?? 11,
        tableBorders: merged.tableBorders ?? true,
      };

      const elements = compileMarkdownToDocxElements(markdownText, conversionOptions);

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 85,
        stage: 'generating',
        message: isFr ? 'Génération de l’archive .docx...' : 'Generating .docx archive...',
      });

      const doc = new Document({
        sections: [{ children: elements }],
      });

      const blob = await Packer.toBlob(doc);

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Conversion terminée avec succès !' : 'Conversion completed successfully!',
      });

      const characters = markdownText.length;
      const trimmed = markdownText.trim();
      const words = trimmed ? trimmed.split(/\s+/).length : 0;
      const lines = markdownText ? markdownText.split('\n').length : 0;
      const headings = (markdownText.match(/^#{1,6}\s+/gm) || []).length;
      const tableMatches = markdownText.match(/^\s*\|(?:\s*:?-+:?\s*\|)+\s*$/gm);
      const tables = tableMatches ? tableMatches.length : 0;

      const outFilename = buildDocxFilename('upload', file);

      const metadata: MarkdownToDocxMetadata = {
        originalSize: file.size,
        resultSize: blob.size,
        stats: { words, characters, lines, headings, tables },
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
