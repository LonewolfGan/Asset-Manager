import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { trackToolUsed, trackToolError } from '@/lib/analytics';
import {
  removeQueryParam,
  validateUrlInput,
  cleanErrorMessage,
  type UrlEncodeMode,
  type UrlDetails,
} from '@/lib/url-logic';
import {
  getUrlByteStats,
  triggerUrlFileDownload,
  type UrlByteStats,
} from '@/lib/url-export-logic';
import { consumeHandoffFile, consumeHandoffText } from '@/lib/file-handoff';
import { URL_SAMPLES, type UrlSample } from '@/lib/url-samples';
import { urlEncoderEngine } from '@/engine/engines/url-encoder-engine';

export type UrlMode = 'encode' | 'decode';

export function useUrlEncoderState(isFr: boolean) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<UrlMode>('encode');
  const [encodeMode, setEncodeMode] = useState<UrlEncodeMode>('component');
  const [wordWrap, setWordWrap] = useState<boolean>(true);
  const [editorHeight, setEditorHeight] = useState<number>(460);
  const [history, setHistory] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [urlInspection, setUrlInspection] = useState<UrlDetails>({ isValid: false, params: [] });

  const lastHistoryPushRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortControllerRef.current?.abort(), []);

  // Async engine execution with AbortController
  const processConversion = useCallback(async () => {
    abortControllerRef.current?.abort();
    const ac = new AbortController();
    abortControllerRef.current = ac;
    setError(null);

    if (!input.trim()) {
      setOutput('');
      setUrlInspection({ isValid: false, params: [] });
      return;
    }

    try {
      const result = await urlEncoderEngine.execute(
        { type: 'text', text: input },
        { mode, encodeMode, isFr, signal: ac.signal }
      );
      if (!ac.signal.aborted) {
        setOutput(result.data.output);
        setUrlInspection(result.data.urlInspection);
        trackToolUsed('url-encoder', 'utilities');
      }
    } catch (err) {
      if (ac.signal.aborted) return;
      setError(cleanErrorMessage(err, isFr));
      setOutput('');
      setUrlInspection({ isValid: false, params: [] });
      trackToolError('url-encoder', 'conversion-error');
    }
  }, [input, mode, encodeMode, isFr]);

  useEffect(() => {
    processConversion();
  }, [processConversion]);

  const handleUpdateInput = useCallback((newVal: string) => {
    const now = Date.now();
    if (now - lastHistoryPushRef.current > 1000) {
      setHistory((prev) => [...prev.slice(-25), input]);
      lastHistoryPushRef.current = now;
    }
    setInput(newVal);
  }, [input]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setInput(last);
    toast.info(isFr ? 'Action annulée' : 'Action undone');
  }, [history, isFr]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey && history.length > 0) {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, history.length]);

  const handleSwap = useCallback(() => {
    if (!output && !input) {
      setMode((prev) => (prev === 'encode' ? 'decode' : 'encode'));
      return;
    }
    lastHistoryPushRef.current = 0;
    setHistory((prev) => [...prev.slice(-25), input]);
    const nextInput = output;
    const nextMode: UrlMode = mode === 'encode' ? 'decode' : 'encode';
    setMode(nextMode);
    setInput(nextInput);
    toast.info(isFr ? `Mode ${nextMode === 'encode' ? 'Encodage' : 'Décodage'}` : `Switched to ${nextMode}`);
  }, [input, output, mode, isFr]);

  const handleClear = useCallback(() => {
    abortControllerRef.current?.abort();
    lastHistoryPushRef.current = 0;
    setHistory((prev) => [...prev.slice(-25), input]);
    setInput('');
    setOutput('');
    setError(null);
    setUrlInspection({ isValid: false, params: [] });
    toast.info(isFr ? 'Atelier réinitialisé' : 'Workspace reset');
  }, [input, isFr]);

  const handleLoadSample = useCallback((sample: UrlSample) => {
    lastHistoryPushRef.current = 0;
    setHistory((prev) => [...prev.slice(-25), input]);
    setMode('encode');
    setInput(sample.url);
    toast.success(isFr ? `Échantillon "${sample.titleFr}" chargé` : `Sample "${sample.titleEn}" loaded`);
  }, [input, isFr]);

  const handleRemoveParam = useCallback((paramKey: string) => {
    const cleaned = removeQueryParam(input, paramKey);
    if (cleaned !== input) {
      handleUpdateInput(cleaned);
      toast.success(isFr ? `Paramètre "${paramKey}" supprimé` : `Parameter "${paramKey}" removed`);
    }
  }, [input, handleUpdateInput, isFr]);

  const handleFileUpload = useCallback(async (file: File) => {
    abortControllerRef.current?.abort();
    const ac = new AbortController();
    abortControllerRef.current = ac;

    try {
      const validation = validateUrlInput(file, isFr);
      if (!validation.isValid) throw new Error(validation.error);

      lastHistoryPushRef.current = 0;
      setHistory((prev) => [...prev.slice(-25), input]);
      const rawText = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = () => reject(new Error(isFr ? 'Échec de lecture du fichier' : 'Failed to read file'));
        reader.readAsText(file);
      });
      if (!ac.signal.aborted) {
        setInput(rawText);
        toast.success(isFr ? `Fichier ${file.name} chargé` : `File ${file.name} loaded`);
      }
    } catch (err) {
      if (ac.signal.aborted) return;
      setError(cleanErrorMessage(err, isFr));
      toast.error(isFr ? 'Échec de lecture du fichier' : 'Failed to read file');
    }
  }, [input, isFr]);

  const hasConsumedRef = useRef(false);
  useEffect(() => {
    if (hasConsumedRef.current) return;
    hasConsumedRef.current = true;
    const handoffFile = consumeHandoffFile();
    if (handoffFile) {
      handleFileUpload(handoffFile);
      return;
    }
    const handoffText = consumeHandoffText();
    if (handoffText) setInput(handoffText);
  }, [handleFileUpload]);

  const handleDownload = useCallback((content: string, filename: string, mimeType: string) => {
    triggerUrlFileDownload(content, filename, mimeType);
    toast.success(isFr ? `${filename} téléchargé` : `${filename} downloaded`);
  }, [isFr]);

  const hasInput = input.trim().length > 0;
  const hasOutput = output.trim().length > 0;
  const hasParams = urlInspection.isValid && urlInspection.params.length > 0;
  const inputStats: UrlByteStats = useMemo(() => getUrlByteStats(input), [input]);
  const outputStats: UrlByteStats = useMemo(() => getUrlByteStats(output), [output]);

  return {
    input,
    output,
    error,
    mode,
    setMode,
    encodeMode,
    setEncodeMode,
    wordWrap,
    setWordWrap,
    editorHeight,
    setEditorHeight,
    history,
    isDragging,
    setIsDragging,
    urlInspection,
    hasInput,
    hasOutput,
    hasParams,
    inputStats,
    outputStats,
    handleUpdateInput,
    handleUndo,
    handleSwap,
    handleClear,
    handleLoadSample,
    handleRemoveParam,
    handleFileUpload,
    handleDownload,
    samples: URL_SAMPLES,
  };
}

export type UrlEncoderState = ReturnType<typeof useUrlEncoderState>;
export type UrlEncoderWorkflow = UrlEncoderState;
export const useUrlEncoderWorkflow = useUrlEncoderState;
