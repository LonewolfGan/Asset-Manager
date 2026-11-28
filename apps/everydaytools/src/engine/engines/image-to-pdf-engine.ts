import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import {
  generatePdfFromImages,
  buildCombinedPdfFilename,
  validateImageFiles,
  type PageSizeOption,
  type PageOrientation,
  type PageMarginOption,
} from '@/lib/image-to-pdf-logic';
import { apiUrl } from '@/lib/apiBase';

export interface ImageToPdfExecuteEngineOptions extends ToolExecuteOptions {
  pageSize?: PageSizeOption;
  orientation?: PageOrientation;
  margin?: PageMarginOption;
  outputFilename?: string;
  isFr?: boolean;
}

export interface ImageToPdfMetadata extends Record<string, unknown> {
  pageCount: number;
  totalSize: number;
  resultSize: number;
  filename: string;
}

export const imageToPdfEngine: ToolEngineContract<
  File[],
  ImageToPdfExecuteEngineOptions,
  Blob
> = {
  id: 'image-to-pdf',
  name: 'Image to PDF',

  async execute(
    files: File[],
    options?: ImageToPdfExecuteEngineOptions
  ): Promise<ToolResult<Blob>> {
    const signal = options?.signal;
    const onProgress = options?.onProgress;
    const isFr = Boolean(options?.isFr);

    if (!files || files.length === 0) {
      throw new Error('At least one image file is required.');
    }

    const validation = validateImageFiles(files);
    if (!validation.valid && validation.error === 'files_too_large') {
      throw new Error('Cumulative image size exceeds the 100 MB limit.');
    }

    if (signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    onProgress?.({ percent: 10, stage: 'reading', message: 'Préparation des images...' });

    const endpoint = apiUrl('/api/convert/image');

    const { blob, totalSizeBefore, pageCount } = await generatePdfFromImages(
      files,
      {
        pageSize: options?.pageSize ?? 'fit',
        orientation: options?.orientation ?? 'auto',
        margin: options?.margin ?? 'none',
        convertEndpoint: endpoint,
        signal,
      },
      (percent, stage) => {
        onProgress?.({
          percent,
          stage,
          message:
            stage === 'embedding'
              ? `Intégration des images (${percent}%)...`
              : stage === 'serializing'
              ? 'Génération du document PDF...'
              : 'Finalisation...',
        });
      }
    );

    const defaultFilename = buildCombinedPdfFilename(files, isFr);
    const filename = options?.outputFilename?.trim() || defaultFilename;

    return {
      data: blob,
      filename,
      mimeType: 'application/pdf',
      resultSize: blob.size,
      originalSize: totalSizeBefore,
      metadata: {
        pageCount,
        totalSize: totalSizeBefore,
        resultSize: blob.size,
        filename,
      },
    };
  },
};
