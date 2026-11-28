import { useState, useEffect, useCallback, useRef } from 'react';
import { trackToolUsed, trackToolError } from '@/lib/analytics';
import type { QueueItem, BackgroundRemovalMode } from '@/lib/background-remover-logic';
import { cleanErrorMessage } from '@/lib/background-remover-logic';
import { backgroundRemoverEngine } from '@/engine/engines/background-remover-engine';

export function useBackgroundRemoverQueue(isFr: boolean) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [removalMode, setRemovalMode] = useState<BackgroundRemovalMode>('auto');
  const cancelledRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const queueRef = useRef<QueueItem[]>(queue);
  queueRef.current = queue;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      abortControllerRef.current?.abort();
      queueRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
        if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
      });
    };
  }, []);

  const updateItem = useCallback((index: number, patch: Partial<QueueItem>) => {
    setQueue((prev) => {
      const next = [...prev];
      if (next[index]) {
        next[index] = { ...next[index], ...patch };
      }
      return next;
    });
  }, []);

  const processQueue = useCallback(async (itemsToProcess: QueueItem[]) => {
    cancelledRef.current = false;
    abortControllerRef.current?.abort();
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    setIsProcessing(true);

    let completed = 0;

    for (let i = 0; i < itemsToProcess.length; i++) {
      if (cancelledRef.current || abortController.signal.aborted) break;
      if (itemsToProcess[i].status === 'done') {
        completed++;
        continue;
      }

      updateItem(i, { status: 'processing', error: undefined });

      try {
        const itemMode = itemsToProcess[i].mode || removalMode;
        const result = await backgroundRemoverEngine.execute(itemsToProcess[i].file, {
          isFr,
          mode: itemMode,
          signal: abortController.signal,
        });

        if (cancelledRef.current || abortController.signal.aborted) break;

        const resultUrl = URL.createObjectURL(result.data);

        if (cancelledRef.current || abortController.signal.aborted) {
          URL.revokeObjectURL(resultUrl);
          break;
        }

        updateItem(i, { status: 'done', resultBlob: result.data, resultUrl });
        trackToolUsed('background-remover', 'images');
        completed++;
        setDoneCount(completed);
      } catch (e) {
        if (cancelledRef.current || abortController.signal.aborted) break;
        const msg = cleanErrorMessage(e, isFr);
        updateItem(i, { status: 'error', error: msg });
        trackToolError('background-remover', 'general-error');
      }
    }

    setIsProcessing(false);
  }, [isFr, removalMode, updateItem]);

  const handleFiles = useCallback((files: File[]) => {
    const valid = files.filter(
      (f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(f.name)
    );
    if (valid.length === 0) return;

    // Clean up previous URLs before replacing the queue
    queueRef.current.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
    });

    const newItems: QueueItem[] = valid.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      const item: QueueItem = {
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        status: 'pending',
        previewUrl,
      };

      const img = new Image();
      img.onload = () => {
        item.dims = { w: img.naturalWidth, h: img.naturalHeight };
        setQueue((prev) => [...prev]);
      };
      img.src = previewUrl;

      return item;
    });

    setQueue(newItems);
    setDoneCount(0);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      processQueue(newItems);
    }, 50);
  }, [processQueue]);

  const handleCancel = useCallback(() => {
    cancelledRef.current = true;
    abortControllerRef.current?.abort();
    setIsProcessing(false);
  }, []);

  const clearQueue = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    abortControllerRef.current?.abort();
    queueRef.current.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      if (item.resultUrl) URL.revokeObjectURL(item.resultUrl);
    });
    setQueue([]);
    setDoneCount(0);
    setIsProcessing(false);
  }, []);

  const retryItem = useCallback(async (index: number, modeOverride?: BackgroundRemovalMode) => {
    if (index < 0 || index >= queue.length) return;
    cancelledRef.current = false;
    setIsProcessing(true);
    const targetMode = modeOverride || queue[index].mode || removalMode;
    updateItem(index, { status: 'processing', mode: targetMode, error: undefined });

    try {
      const result = await backgroundRemoverEngine.execute(queue[index].file, {
        isFr,
        mode: targetMode,
      });
      const prevUrl = queue[index]?.resultUrl;
      if (prevUrl) {
        URL.revokeObjectURL(prevUrl);
      }
      const resultUrl = URL.createObjectURL(result.data);
      updateItem(index, {
        status: 'done',
        mode: targetMode,
        resultBlob: result.data,
        resultUrl,
        error: undefined,
      });
      trackToolUsed('background-remover', 'images');
      setDoneCount((prev) => prev + 1);
    } catch (e) {
      updateItem(index, {
        status: 'error',
        mode: targetMode,
        error: cleanErrorMessage(e, isFr),
      });
      trackToolError('background-remover', 'general-error');
    }

    setIsProcessing(false);
  }, [isFr, queue, removalMode, updateItem]);

  const changeMode = useCallback((newMode: BackgroundRemovalMode, targetIndex?: number) => {
    setRemovalMode(newMode);
    if (targetIndex !== undefined) {
      if (queue[targetIndex]) {
        retryItem(targetIndex, newMode);
      }
    } else if (queue.length === 1) {
      retryItem(0, newMode);
    }
  }, [queue, retryItem]);

  return {
    queue,
    setQueue,
    isProcessing,
    doneCount,
    removalMode,
    setRemovalMode,
    changeMode,
    handleFiles,
    handleCancel,
    clearQueue,
    retryItem,
  };
}
