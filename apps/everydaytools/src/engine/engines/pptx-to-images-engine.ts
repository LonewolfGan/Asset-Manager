import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  convertPptxToImages,
  buildZipFilename,
  validatePptxFile,
  type PptxToImagesExecuteOptions,
} from '@/lib/pptx-to-images-logic';

export interface PptxToImagesExecuteEngineOptions
  extends ToolExecuteOptions,
    Partial<PptxToImagesExecuteOptions> {
  baseName?: string;
  isFr?: boolean;
}

export interface PptxToImagesMetadata extends Record<string, unknown> {
  originalSize: number;
  resultSize: number;
  slideCount?: number;
  format?: string;
  dpi?: number;
}

export function createPptxToImagesEngine(
  defaultOptions?: Partial<PptxToImagesExecuteEngineOptions>
): ToolEngineContract<File, PptxToImagesExecuteEngineOptions, Blob> {
  return {
    id: 'pptx-to-images',
    name: 'PowerPoint to Images',

    async execute(
      file: File,
      options?: PptxToImagesExecuteEngineOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;
      const format = merged.format || 'png';
      const dpi = merged.dpi || 150;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      const validation = validatePptxFile(file, isFr);
      if (!validation.isValid) {
        throw new Error(validation.errorDesc ?? 'Invalid PowerPoint file');
      }

      onProgress?.({
        percent: 20,
        stage: 'reading',
        message: isFr
          ? 'Lecture et analyse de la présentation PowerPoint...'
          : 'Reading and analyzing PowerPoint presentation...',
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 50,
        stage: 'converting',
        message: isFr
          ? 'Rendu vectoriel et rastérisation des diapositives...'
          : 'Vector rendering and slide rasterization...',
      });

      const conversionResult = await convertPptxToImages(
        file,
        { format, dpi },
        isFr,
        signal
      );

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 85,
        stage: 'formatting',
        message: isFr
          ? 'Compression et packaging de l’archive ZIP...'
          : 'Compressing and packaging ZIP archive...',
      });

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr
          ? 'Archive ZIP d’images générée avec succès.'
          : 'ZIP image archive generated successfully.',
      });

      const filename = merged.baseName
        ? merged.baseName
        : conversionResult.filename || buildZipFilename(file.name);

      return {
        data: conversionResult.blob,
        filename,
        mimeType: 'application/zip',
        metadata: {
          originalSize: file.size,
          resultSize: conversionResult.blob.size,
          slideCount: conversionResult.slideCount,
          format: conversionResult.format,
          dpi: conversionResult.dpi,
        },
      };
    },
  };
}

export const pptxToImagesEngine = createPptxToImagesEngine();
