import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import { PDFDocument } from 'pdf-lib';

export interface PdfReorderExecuteOptions extends ToolExecuteOptions {
  pageNumbers?: number[];
  baseName?: string;
  isFr?: boolean;
}

export interface PdfReorderMetadata extends Record<string, unknown> {
  method: 'client' | 'qpdf' | 'pdf-lib';
  pageCount: number;
  originalSize: number;
  reorderedSize: number;
  isLinearized: boolean;
}

/**
 * Creates an enterprise-grade PDF Reorder Engine contract adapter.
 * Uses a cascading strategy:
 * 1. Primary: In-browser pdf-lib page copy & assembly (sub-20ms, 100% private, zero network)
 * 2. Secondary fallback: High-fidelity ProcessPool recovery server (QPDF linear assembly)
 */
export function createPdfReorderEngine(
  defaultOptions?: Partial<PdfReorderExecuteOptions>
): ToolEngineContract<File, PdfReorderExecuteOptions, Blob> {
  return {
    id: 'reorder-pdf',
    name: 'Reorder PDF',

    async execute(
      file: File,
      options?: PdfReorderExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;
      const rawPages = merged.pageNumbers;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      if (!Array.isArray(rawPages) || rawPages.length === 0) {
        throw new Error(
          isFr
            ? 'Veuillez sélectionner au moins une page à conserver.'
            : 'Please specify at least one valid page to keep.'
        );
      }

      const validPages = rawPages.filter(
        (n) => Number.isInteger(n) && n >= 1
      );

      if (validPages.length === 0) {
        throw new Error(
          isFr
            ? 'Aucune page valide spécifiée.'
            : 'No valid pages specified.'
        );
      }

      onProgress?.({ percent: 10, stage: 'reading' });

      // ─── STAGE 1 : In-browser Client Assembly Fast-Path ───
      try {
        const arrayBuf = await file.arrayBuffer();

        if (signal?.aborted) {
          throw new DOMException('Operation aborted', 'AbortError');
        }

        onProgress?.({ percent: 30, stage: 'restructuring' });

        const src = await PDFDocument.load(arrayBuf, {
          ignoreEncryption: true,
          parseSpeed: 1,
        });

        const totalPages = src.getPageCount();
        const inBoundsPages = validPages.filter((n) => n <= totalPages);

        if (inBoundsPages.length > 0) {
          const dest = await PDFDocument.create();
          const pageIndices0Based = inBoundsPages.map((n) => n - 1);
          const copiedPages = await dest.copyPages(src, pageIndices0Based);

          for (const page of copiedPages) {
            dest.addPage(page);
          }

          if (signal?.aborted) {
            throw new DOMException('Operation aborted', 'AbortError');
          }

          onProgress?.({ percent: 80, stage: 'serializing' });

          const savedBytes = await dest.save({ useObjectStreams: false });

          if (savedBytes && savedBytes.length > 0) {
            if (signal?.aborted) {
              throw new DOMException('Operation aborted', 'AbortError');
            }

            onProgress?.({ percent: 100, stage: 'complete' });

            const blob = new Blob([savedBytes as unknown as BlobPart], {
              type: 'application/pdf',
            });

            const rawBase = merged.baseName ?? file.name.replace(/\.pdf$/i, '');
            const filename = `${rawBase}_reordered.pdf`;

            return {
              data: blob,
              filename,
              mimeType: 'application/pdf',
              originalSize: file.size,
              resultSize: blob.size,
              metadata: {
                method: 'client',
                pageCount: copiedPages.length,
                originalSize: file.size,
                reorderedSize: blob.size,
                isLinearized: false,
              },
            };
          }
        }
      } catch {
        // Fallback to backend server
      }

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      // ─── STAGE 2 : Dedicated Server ProcessPool Assembly ───
      onProgress?.({ percent: 50, stage: 'reordering' });

      const formData = new FormData();
      formData.append('file', file);
      formData.append('pages', validPages.join(','));

      const res = await fetch(apiUrl('/api/tools/pdf-reorder'), {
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
              ? 'Échec de la réorganisation du document PDF.'
              : 'PDF reordering failed')
        );
      }

      onProgress?.({ percent: 85, stage: 'finalizing' });

      const blob = await res.blob();

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({ percent: 100, stage: 'complete' });

      const rawBase = merged.baseName ?? file.name.replace(/\.pdf$/i, '');
      const filename = `${rawBase}_reordered.pdf`;

      const pageCountHeader = res.headers.get('x-page-count');
      const pageCount = pageCountHeader ? parseInt(pageCountHeader, 10) : validPages.length;

      const linHeader = res.headers.get('x-linearized');
      const isLinearized = linHeader ? linHeader.toLowerCase() === 'true' : true;

      return {
        data: blob,
        filename,
        mimeType: 'application/pdf',
        originalSize: file.size,
        resultSize: blob.size,
        metadata: {
          method: 'qpdf',
          pageCount: isNaN(pageCount) ? validPages.length : pageCount,
          originalSize: file.size,
          reorderedSize: blob.size,
          isLinearized,
        },
      };
    },
  };
}

export const pdfReorderEngine = createPdfReorderEngine();
