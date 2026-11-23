import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUpload } from '@/lib/apiBase';
import {
  validateMetadataFile,
  cleanErrorMessage,
  cleanPdfMetadata,
  cleanImageMetadata,
} from '@/lib/metadata-cleaner-logic';

export interface MetadataCleanerExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
  forceClient?: boolean;
}

export class MetadataCleanerEngine
  implements ToolEngineContract<File, MetadataCleanerExecuteOptions, Blob>
{
  readonly id = 'metadata-cleaner';
  readonly name = 'Metadata Cleaner Engine';

  async execute(input: File, options?: MetadataCleanerExecuteOptions): Promise<ToolResult<Blob>> {
    const isFr = options?.isFr ?? true;

    if (options?.signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    const validation = validateMetadataFile(input, isFr);
    if (!validation.valid) {
      throw new Error(validation.error || (isFr ? 'Fichier non supporté' : 'Unsupported file'));
    }

    options?.onProgress?.({ percent: 10, stage: 'validating' });

    const isPdf =
      input.type === 'application/pdf' || input.name.toLowerCase().endsWith('.pdf');
    const outputFilename = `anonymized_${input.name}`;

    let resultBlob: Blob | null = null;

    // 1. Primary path: Server Express 5 route POST /metadata/clean
    if (!options?.forceClient) {
      try {
        if (options?.signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }

        options?.onProgress?.({ percent: 30, stage: 'uploading' });
        const fd = new FormData();
        fd.append('file', input);

        const res = await apiUpload('/metadata/clean', fd);

        if (options?.signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }

        if (res.ok) {
          options?.onProgress?.({ percent: 80, stage: 'processing' });
          resultBlob = await res.blob();
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw err;
        }
        // Network or server error: gracefully fall through to resilient in-browser path
      }
    }

    // 2. Resilient In-Browser Fallback
    if (!resultBlob) {
      try {
        if (options?.signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }

        options?.onProgress?.({ percent: 60, stage: 'local_fallback' });

        if (isPdf) {
          resultBlob = await cleanPdfMetadata(input);
        } else {
          resultBlob = await cleanImageMetadata(input, isFr);
        }
      } catch (fallbackErr) {
        if (fallbackErr instanceof DOMException && fallbackErr.name === 'AbortError') {
          throw fallbackErr;
        }
        throw new Error(cleanErrorMessage(fallbackErr, isFr));
      }
    }

    if (options?.signal?.aborted) {
      throw new DOMException('Operation aborted', 'AbortError');
    }

    options?.onProgress?.({ percent: 100, stage: 'done' });

    let finalFilename = outputFilename;
    if (resultBlob.type === 'image/jpeg' && /\.(tiff?)$/i.test(outputFilename)) {
      finalFilename = outputFilename.replace(/\.(tiff?)$/i, '.jpg');
    }

    return {
      data: resultBlob,
      filename: finalFilename,
      originalSize: input.size,
      resultSize: resultBlob.size,
      mimeType: resultBlob.type || input.type,
      metadata: {
        sizeBefore: input.size,
        sizeAfter: resultBlob.size,
      },
    };
  }
}

export const metadataCleanerEngine = new MetadataCleanerEngine();
