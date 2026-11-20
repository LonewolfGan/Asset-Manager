import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertHtmlToWord,
  buildWordFilename,
  validateHtmlFile,
  type HtmlToWordOptions,
} from '@/lib/html-to-word-logic';

export interface HtmlToWordExecuteOptions extends ToolExecuteOptions, HtmlToWordOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface HtmlToWordMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
}

export function createHtmlToWordEngine(
  defaultOptions?: Partial<HtmlToWordExecuteOptions>
): ToolEngineContract<File, HtmlToWordExecuteOptions, Blob> {
  return {
    id: 'html-to-word',
    name: 'HTML to Word',

    async execute(
      file: File,
      options?: HtmlToWordExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      const validation = validateHtmlFile(file, isFr);
      if (!validation.isValid) {
        throw new Error(validation.errorDesc ?? 'Invalid HTML file');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture et analyse de la structure HTML...'
          : 'Reading and parsing HTML structure...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 60,
        stage: 'converting',
        message: isFr
          ? 'Conversion haute fidélité en document Word (.docx)...'
          : 'High-fidelity conversion to Word document (.docx)...',
      });

      const conversionResult = await convertHtmlToWord(file, {
        isFr,
        signal,
        errorFallback: isFr
          ? 'Échec de la conversion du document HTML en Word.'
          : 'Failed to convert HTML document to Word.',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 90,
        stage: 'formatting',
        message: isFr
          ? 'Finalisation des styles et du conteneur OpenXML...'
          : 'Finalizing styles and OpenXML container...',
      });

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr
          ? 'Document Word généré avec succès.'
          : 'Word document generated successfully.',
      });

      const filename = merged.baseName
        ? buildWordFilename(merged.baseName)
        : buildWordFilename(file.name);

      return {
        data: conversionResult.blob,
        filename,
        mimeType:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        metadata: {
          originalSize: file.size,
          resultSize: conversionResult.blob.size,
        } satisfies HtmlToWordMetadata,
      };
    },
  };
}

export const htmlToWordEngine = createHtmlToWordEngine();
