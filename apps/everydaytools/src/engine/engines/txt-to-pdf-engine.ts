import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertTxtToPdf,
  buildPdfFilename,
  type TxtToPdfOptions,
} from '@/lib/txt-to-pdf-logic';

export interface TxtToPdfExecuteOptions extends ToolExecuteOptions, TxtToPdfOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface TxtToPdfMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  options: TxtToPdfOptions;
}

export function createTxtToPdfEngine(
  defaultOptions?: Partial<TxtToPdfExecuteOptions>
): ToolEngineContract<File, TxtToPdfExecuteOptions, Blob> {
  return {
    id: 'txt-to-pdf',
    name: 'Text to PDF',

    async execute(
      file: File,
      options?: TxtToPdfExecuteOptions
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
        message: isFr ? 'Lecture du document texte...' : 'Reading text document...',
      });

      const textContent = await file.text();

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      if (!textContent || !textContent.trim()) {
        throw new Error(isFr ? 'Le contenu texte est vide.' : 'Text content is empty.');
      }

      onProgress?.({
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Compilation du document PDF haute fidélité...'
          : 'Compiling high-fidelity PDF document...',
      });

      const pdfOptions: TxtToPdfOptions = {
        paperSize: merged.paperSize ?? 'A4',
        orientation: merged.orientation ?? 'portrait',
        margin: merged.margin ?? 'normal',
        fontFamily: merged.fontFamily ?? 'Courier',
        fontSize: merged.fontSize ?? 11,
        lineNumbers: merged.lineNumbers === true,
      };

      const blob = await convertTxtToPdf({
        mode: 'upload',
        file,
        textInput: textContent,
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
        ? `${merged.baseName.replace(/\.[a-zA-Z0-9]+$/i, '')}.pdf`
        : buildPdfFilename('upload', file, isFr);

      return {
        data: blob,
        filename,
        mimeType: 'application/pdf',
        metadata: {
          originalSize: file.size,
          resultSize: blob.size,
          options: pdfOptions,
        } satisfies TxtToPdfMetadata,
      };
    },
  };
}

export const txtToPdfEngine = createTxtToPdfEngine();
