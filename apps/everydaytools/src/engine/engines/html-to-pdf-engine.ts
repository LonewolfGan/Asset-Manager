import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertHtmlToPdf,
  buildPdfFilename,
  type HtmlToPdfOptions,
} from '@/lib/html-to-pdf-logic';

export interface HtmlToPdfExecuteOptions extends ToolExecuteOptions, HtmlToPdfOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface HtmlToPdfMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  options: HtmlToPdfOptions;
}

export function createHtmlToPdfEngine(
  defaultOptions?: Partial<HtmlToPdfExecuteOptions>
): ToolEngineContract<File, HtmlToPdfExecuteOptions, Blob> {
  return {
    id: 'html-to-pdf',
    name: 'HTML to PDF',

    async execute(
      file: File,
      options?: HtmlToPdfExecuteOptions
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

      const htmlText = await file.text();

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      if (!htmlText || !htmlText.trim()) {
        throw new Error(isFr ? 'Le contenu HTML est vide.' : 'HTML content is empty.');
      }

      onProgress?.({
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Compilation du document PDF haute fidélité...'
          : 'Compiling high-fidelity PDF document...',
      });

      const pdfOptions: HtmlToPdfOptions = {
        paperSize: merged.paperSize ?? 'A4',
        orientation: merged.orientation ?? 'portrait',
        margin: merged.margin ?? 'normal',
        printBackground: merged.printBackground !== false,
      };

      const blob = await convertHtmlToPdf({
        mode: 'upload',
        file,
        htmlInput: htmlText,
        options: pdfOptions,
        fallbackError: isFr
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
        : buildPdfFilename('upload', file, isFr);

      const metadata: HtmlToPdfMetadata = {
        originalSize: file.size,
        resultSize: blob.size,
        options: pdfOptions,
      };

      return {
        data: blob,
        filename,
        mimeType: 'application/pdf',
        metadata,
      };
    },
  };
}

export const htmlToPdfEngine = createHtmlToPdfEngine();
