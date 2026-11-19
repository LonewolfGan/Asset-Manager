import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertTxtToDocx,
  buildDocxFilename,
  type TxtToDocxOptions,
} from '@/lib/txt-to-docx-logic';

export interface TxtToDocxExecuteOptions extends ToolExecuteOptions, TxtToDocxOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface TxtToDocxMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  options: TxtToDocxOptions;
}

export function createTxtToDocxEngine(
  defaultOptions?: Partial<TxtToDocxExecuteOptions>
): ToolEngineContract<File, TxtToDocxExecuteOptions, Blob> {
  return {
    id: 'txt-to-docx',
    name: 'Text to Word',

    async execute(
      file: File,
      options?: TxtToDocxExecuteOptions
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
          ? 'Compilation du document Word (.docx)...'
          : 'Compiling Word document (.docx)...',
      });

      const docxOptions: TxtToDocxOptions = {
        fontFamily: merged.fontFamily ?? 'Calibri',
        fontSize: merged.fontSize ?? 11,
        lineSpacing: merged.lineSpacing ?? '1.15',
        margin: merged.margin ?? 'normal',
        lineNumbers: merged.lineNumbers === true,
      };

      const blob = await convertTxtToDocx({
        mode: 'upload',
        file,
        textInput: textContent,
        options: docxOptions,
        fallbackError: isFr
          ? 'Échec de la compilation en document Word.'
          : 'Failed to compile Word document.',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Document Word généré avec succès.' : 'Word document generated successfully.',
      });

      const filename = merged.baseName
        ? `${merged.baseName.replace(/\.[a-zA-Z0-9]+$/i, '')}.docx`
        : buildDocxFilename('upload', file, isFr);

      return {
        data: blob,
        filename,
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        metadata: {
          originalSize: file.size,
          resultSize: blob.size,
          options: docxOptions,
        } satisfies TxtToDocxMetadata,
      };
    },
  };
}

export const txtToDocxEngine = createTxtToDocxEngine();
