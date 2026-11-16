import { useState, useCallback, useEffect, useRef } from 'react';
import type { PdfReorderWorkflow } from './ReorderPdfWorkbench';
import {
  PageThumb,
  reorderArray,
  removePageAtIndex,
  reversePages as reversePagesHelper,
  isOrderModified as isOrderModifiedHelper,
} from '@/lib/pdf-reorder-logic';

interface UsePdfReorderStateOptions {
  loadFailedMessage?: string;
  onError?: (msg: string) => void;
  isSaving?: boolean;
  onReset?: () => void;
  onSave?: () => void;
}

export function usePdfReorderState(
  file: File | null,
  options?: UsePdfReorderStateOptions
) {
  const [pages, setPages] = useState<PageThumb[]>([]);
  const [originalPages, setOriginalPages] = useState<PageThumb[]>([]);
  const [isLoadingThumbs, setIsLoadingThumbs] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState<{
    current: number;
    total: number;
  }>({ current: 0, total: 0 });

  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dropIdx, setDropIdx] = useState<number | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const resetThumbnails = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setPages((prev) => (prev.length === 0 ? prev : []));
    setOriginalPages((prev) => (prev.length === 0 ? prev : []));
    setIsLoadingThumbs(false);
    setLoadingProgress({ current: 0, total: 0 });
    setDragIdx(null);
    setDropIdx(null);
  }, []);

  useEffect(() => {
    if (!file) {
      resetThumbnails();
      return;
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    let isCancelled = false;
    setIsLoadingThumbs(true);
    setPages([]);
    setOriginalPages([]);
    setLoadingProgress({ current: 0, total: 0 });

    const loadThumbnails = async () => {
      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
          'pdfjs-dist/build/pdf.worker.mjs',
          import.meta.url
        ).href;

        const buf = await file.arrayBuffer();
        if (isCancelled || abortController.signal.aborted) return;

        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        const numPages = pdf.numPages;
        if (isCancelled || abortController.signal.aborted) return;

        setLoadingProgress({ current: 0, total: numPages });

        const thumbs: PageThumb[] = [];
        for (let i = 1; i <= numPages; i++) {
          if (isCancelled || abortController.signal.aborted) return;
          const page = await pdf.getPage(i);
          const originalViewport = page.getViewport({ scale: 1.0 });
          const targetWidth = 260;
          const scale = Math.min(0.6, targetWidth / originalViewport.width);
          const vp = page.getViewport({ scale });

          const canvas = document.createElement('canvas');
          canvas.width = vp.width;
          canvas.height = vp.height;
          await page.render({
            canvasContext: canvas.getContext('2d')!,
            viewport: vp,
          } as any).promise;

          thumbs.push({
            pageNumber: i,
            dataUrl: canvas.toDataURL('image/jpeg', 0.85),
          });
          setLoadingProgress({ current: i, total: numPages });
        }

        if (!isCancelled && !abortController.signal.aborted) {
          setPages(thumbs);
          setOriginalPages(thumbs);
        }
      } catch (err) {
        if (!isCancelled && !abortController.signal.aborted) {
          const msg =
            err instanceof Error
              ? err.message
              : optionsRef.current?.loadFailedMessage ?? 'Failed to load PDF thumbnails';
          optionsRef.current?.onError?.(msg);
        }
      } finally {
        if (!isCancelled && !abortController.signal.aborted) {
          setIsLoadingThumbs(false);
        }
      }
    };

    loadThumbnails();

    return () => {
      isCancelled = true;
      abortController.abort();
    };
  }, [file, resetThumbnails]);

  const handlePageDrop = useCallback(
    (targetIdx: number) => {
      if (dragIdx === null || dragIdx === targetIdx) {
        setDragIdx(null);
        setDropIdx(null);
        return;
      }
      setPages((prev) => reorderArray(prev, dragIdx, targetIdx));
      setDragIdx(null);
      setDropIdx(null);
    },
    [dragIdx]
  );

  const movePage = useCallback((fromIdx: number, toIdx: number) => {
    setPages((prev) => reorderArray(prev, fromIdx, toIdx));
  }, []);

  const removePage = useCallback((idx: number) => {
    setPages((prev) => removePageAtIndex(prev, idx));
  }, []);

  const reversePages = useCallback(() => {
    setPages((prev) => reversePagesHelper(prev));
  }, []);

  const resetOrder = useCallback(() => {
    setPages([...originalPages]);
  }, [originalPages]);

  const isOrderModified = isOrderModifiedHelper(pages, originalPages);

  const workflow: PdfReorderWorkflow = {
    file,
    pages,
    originalPages,
    isLoadingThumbs,
    loadingProgress,
    isSaving: options?.isSaving ?? false,
    isOrderModified,
    dragIdx,
    dropIdx,
    setDragIdx,
    setDropIdx,
    handleReset: options?.onReset ?? (() => {}),
    reversePages,
    resetOrder,
    handleSave: options?.onSave ?? (() => {}),
    handlePageDrop,
    removePage,
    movePage,
  };

  return {
    workflow,
    pages,
    originalPages,
    isLoadingThumbs,
    loadingProgress,
    dragIdx,
    dropIdx,
    setDragIdx,
    setDropIdx,
    handlePageDrop,
    movePage,
    removePage,
    reversePages,
    resetOrder,
    isOrderModified,
    resetThumbnails,
  };
}
