import type {
  ToolEngineContract,
  ToolExecuteOptions,
  ToolResult,
} from '../tool-contract';
import {
  ChecksumAlgo,
  computeAllChecksums,
  formatBytes,
  validateChecksumFile,
  buildChecksumReportText,
  MAX_CHECKSUM_FILE_BYTES,
} from '@/lib/checksum-logic';

export interface ChecksumExecuteOptions extends ToolExecuteOptions {
  algorithms?: ChecksumAlgo[];
  isFr?: boolean;
}

export interface ChecksumResultData {
  hashes: Record<ChecksumAlgo, string>;
  filename: string;
  size: number;
  formattedSize: string;
  executionMode: 'client';
}

export const checksumEngine: ToolEngineContract<
  File,
  ChecksumExecuteOptions,
  ChecksumResultData
> = {
  id: 'checksum',
  name: 'File Checksum',

  async execute(
    file: File,
    options?: ChecksumExecuteOptions
  ): Promise<ToolResult<ChecksumResultData>> {
    const isFr = options?.isFr ?? true;

    if (options?.signal?.aborted) {
      throw new DOMException('Checksum computation aborted by user', 'AbortError');
    }

    // Boundary checks & validation
    if (!file || file.size <= 0) {
      throw new Error('EMPTY_FILE: File is empty (0 bytes)');
    }

    if (file.size > MAX_CHECKSUM_FILE_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE: File exceeds maximum limit of 500MB');
    }

    const validation = validateChecksumFile(file, isFr);
    if (!validation.isValid) {
      throw new Error(validation.error ?? 'Invalid file');
    }

    options?.onProgress?.({ percent: 10, stage: 'init', message: 'Reading file buffer...' });

    if (options?.signal?.aborted) {
      throw new DOMException('Checksum computation aborted by user', 'AbortError');
    }

    // Read file buffer
    const buffer = await file.arrayBuffer();

    if (options?.signal?.aborted) {
      throw new DOMException('Checksum computation aborted by user', 'AbortError');
    }

    options?.onProgress?.({ percent: 40, stage: 'computing', message: 'Computing cryptographic digests...' });

    // Compute all 5 cryptographic checksums
    const hashes = await computeAllChecksums(buffer, isFr);

    if (options?.signal?.aborted) {
      throw new DOMException('Checksum computation aborted by user', 'AbortError');
    }

    options?.onProgress?.({ percent: 90, stage: 'finalizing', message: 'Generating report...' });

    const formattedSize = formatBytes(file.size, isFr);
    const reportText = buildChecksumReportText(file.name, file.size, hashes, isFr);
    const resultBlob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });

    options?.onProgress?.({ percent: 100, stage: 'complete', message: 'Complete' });

    return {
      data: {
        hashes,
        filename: file.name,
        size: file.size,
        formattedSize,
        executionMode: 'client',
      },
      filename: `${file.name}.checksums.txt`,
      mimeType: 'text/plain',
      originalSize: file.size,
      resultSize: resultBlob.size,
      metadata: {
        hashes,
        size: file.size,
      },
    };
  },
};
