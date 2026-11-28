import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertMarkdownToPdf,
  buildPdfFilename,
  type MarkdownToPdfOptions,
} from '@/lib/markdown-to-pdf-logic';

export interface MarkdownToPdfExecuteOptions extends ToolExecuteOptions, MarkdownToPdfOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface MarkdownToPdfMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  options: MarkdownToPdfOptions;
}

export function createMarkdownToPdfEngine(
  defaultOptions?: Partial<MarkdownToPdfExecuteOptions>
): ToolEngineContract<File, MarkdownToPdfExecuteOptions, Blob> {
  return {
    id: 'markdown-to-pdf',
    name: 'Markdown to PDF',

    async execute(
      file: File,
      options?: MarkdownToPdfExecuteOptions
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
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Compilation du document PDF haute fidélité...'
          : 'Compiling high-fidelity PDF document...',
      });

      const pdfOptions: MarkdownToPdfOptions = {
        paperSize: merged.paperSize ?? 'A4',
        orientation: merged.orientation ?? 'portrait',
        margin: merged.margin ?? 'normal',
        theme: merged.theme ?? 'github',
        title: merged.baseName || file.name.replace(/\.(md|markdown|txt)$/i, ''),
      };

      const result = await convertMarkdownToPdf({
        mode: 'upload',
        file,
        markdownInput: markdownText,
        pdfOptions,
        signal,
        errorFallback: isFr
          ? 'Échec de la compilation en document PDF.'
          : 'Failed to compile PDF document.',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Document PDF généré avec succès.' : 'PDF document generated successfully.',
      });

      const filename = merged.baseName
        ? `${merged.baseName.replace(/\.pdf$/i, '')}.pdf`
        : buildPdfFilename('upload', file);

      const metadata: MarkdownToPdfMetadata = {
        originalSize: file.size,
        resultSize: result.sizeAfter,
        options: pdfOptions,
      };

      return {
        data: result.blob,
        filename,
        mimeType: 'application/pdf',
        metadata,
      };
    },
  };
}

export const markdownToPdfEngine = createMarkdownToPdfEngine();
