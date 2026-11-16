import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import { PDFDocument } from 'pdf-lib';

export interface PdfRepairExecuteOptions extends ToolExecuteOptions {
  baseName?: string;
  isFr?: boolean;
}

export interface PdfRepairMetadata extends Record<string, unknown> {
  method: 'client' | 'qpdf' | 'ghostscript' | 'pdf-lib';
  isLinearized: boolean;
  originalSize: number;
  repairedSize: number;
}

/**
 * Creates an enterprise-grade PDF Repair Engine contract adapter.
 * Uses a cascading strategy:
 * 1. Primary: In-browser pdf-lib repair (sub-20ms, 100% private, zero network)
 * 2. Secondary fallback: High-fidelity ProcessPool recovery server (QPDF / Ghostscript)
 */
export function createPdfRepairEngine(
  defaultOptions?: Partial<PdfRepairExecuteOptions>
): ToolEngineContract<File, PdfRepairExecuteOptions, Blob> {
  return {
    id: 'pdf-repair',
    name: 'Repair PDF',

    async execute(
      file: File,
      options?: PdfRepairExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({ percent: 10, stage: 'analyzing' });

      // ─── STAGE 1 : In-browser Client Repair Fast-Path ───
      try {
        const arrayBuf = await file.arrayBuffer();

        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }

        onProgress?.({ percent: 30, stage: 'restoring' });

        const doc = await PDFDocument.load(arrayBuf, {
          ignoreEncryption: true,
          parseSpeed: 1,
        });

        const savedBytes = await doc.save({ useObjectStreams: false });

        if (savedBytes && savedBytes.length > 0) {
          if (signal?.aborted) {
            throw new DOMException('Operation aborted', 'AbortError');
          }

          onProgress?.({ percent: 100, stage: 'complete' });

          const blob = new Blob([savedBytes as unknown as BlobPart], {
            type: 'application/pdf',
          });

          const rawBase = merged.baseName ?? file.name.replace(/\.pdf$/i, '');
          const filename = `${rawBase}_repaired.pdf`;

          return {
            data: blob,
            filename,
            mimeType: 'application/pdf',
            originalSize: file.size,
            resultSize: blob.size,
            metadata: {
              method: 'client',
              isLinearized: false,
              originalSize: file.size,
              repairedSize: blob.size,
            },
          };
        }
      } catch {
        // Client-side parser failed due to severe structural corruption; fallback to backend server
      }

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      // ─── STAGE 2 : Dedicated Server ProcessPool Recovery ───
      onProgress?.({ percent: 50, stage: 'reconstructing' });

      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(apiUrl('/api/tools/pdf-repair'), {
        method: 'POST',
        body: formData,
        signal,
      });

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      if (!res.ok) {
        const errorData = (await res.json().catch(() => ({}))) as {
          error?: string | boolean;
          message?: string;
        };
        throw new Error(
          errorData.message ||
            (isFr
              ? 'Échec de la réparation du document PDF.'
              : 'PDF repair failed')
        );
      }

      onProgress?.({ percent: 85, stage: 'finalizing' });

      const blob = await res.blob();

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({ percent: 100, stage: 'complete' });

      const rawBase = merged.baseName ?? file.name.replace(/\.pdf$/i, '');
      const filename = `${rawBase}_repaired.pdf`;

      const methodHeader = res.headers.get('x-repair-method');
      const method = (methodHeader as 'qpdf' | 'ghostscript' | 'pdf-lib') || 'qpdf';

      const linHeader = res.headers.get('x-linearized');
      const isLinearized = linHeader ? linHeader.toLowerCase() === 'true' : true;

      return {
        data: blob,
        filename,
        mimeType: 'application/pdf',
        originalSize: file.size,
        resultSize: blob.size,
        metadata: {
          method,
          isLinearized,
          originalSize: file.size,
          repairedSize: blob.size,
        },
      };
    },
  };
}

export const pdfRepairEngine = createPdfRepairEngine();
