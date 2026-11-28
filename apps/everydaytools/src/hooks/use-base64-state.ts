import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { trackToolUsed, trackToolError } from '@/lib/analytics';
import {
  formatBytes,
  cleanErrorMessage,
  type ChunkSize,
  type DetectedBase64Binary,
} from '@/lib/base64-logic';
import { resolveDownloadInfo } from '@/lib/base64-file-helpers';
import { consumeHandoffFile, consumeHandoffText } from '@/lib/file-handoff';
import { downloadBlob } from '@/lib/download';
import { base64Engine } from '@/engine/engines/base64-engine';

export type Mode = 'encode' | 'decode';

export interface UseBase64StateOptions {
  isFr: boolean;
}

export function useBase64State({ isFr }: UseBase64StateOptions) {
  const [mode, setMode] = useState<Mode>('encode');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  // Conversion options
  const [urlSafe, setUrlSafe] = useState(false);
  const [stripPadding, setStripPadding] = useState(false);
  const [dataUriPrefix, setDataUriPrefix] = useState(false);
  const [chunkSize, setChunkSize] = useState<ChunkSize>(0);
  const [wordWrap, setWordWrap] = useState(true);

  // File & Drag states
  const [fileInfo, setFileInfo] = useState<{ name: string; type: string; size: number } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [outputTab, setOutputTab] = useState<'text' | 'preview'>('text');
  const [history, setHistory] = useState<string[]>([]);
  const [detectedBinary, setDetectedBinary] = useState<DetectedBase64Binary | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastHistoryPushRef = useRef<number>(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  useEffect(() => {
    setOutputTab(detectedBinary?.isImage && mode === 'decode' ? 'preview' : 'text');
  }, [detectedBinary?.isImage, mode]);

  const processConversion = useCallback(async () => {
    if (fileInfo) return;
    if (abortControllerRef.current) abortControllerRef.current.abort();
    const ac = new AbortController();
    abortControllerRef.current = ac;

    setError('');
    if (!input.trim()) {
      setOutput('');
      setDetectedBinary(null);
      return;
    }

    try {
      const result = await base64Engine.execute(
        { type: 'text', text: input },
        { mode, urlSafe, stripPadding, dataUriPrefix, chunkSize, isFr, signal: ac.signal }
      );
      if (!ac.signal.aborted) {
        setOutput(result.data.output);
        setDetectedBinary(result.data.detectedBinary);
        trackToolUsed('base64', `${mode}-text`);
      }
    } catch (err) {
      if (ac.signal.aborted) return;
      setError(cleanErrorMessage(err, isFr));
      setOutput('');
      setDetectedBinary(null);
      trackToolError('base64', `${mode}-error`);
    }
  }, [input, mode, urlSafe, stripPadding, dataUriPrefix, chunkSize, fileInfo, isFr]);

  useEffect(() => {
    processConversion();
  }, [processConversion]);

  const handleInputChange = (val: string) => {
    const now = Date.now();
    if (now - lastHistoryPushRef.current > 1000) {
      setHistory((prev) => [...prev.slice(-30), input]);
      lastHistoryPushRef.current = now;
    }
    setFileInfo(null);
    setInput(val);
  };

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setInput(last);
    setFileInfo(null);
    toast.info(isFr ? 'Modification annulée' : 'Change undone');
  }, [history, isFr]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        if (document.activeElement?.tagName !== 'INPUT' && history.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, history.length]);

  const handleSwap = () => {
    if (!output && !input) {
      setMode(mode === 'encode' ? 'decode' : 'encode');
      return;
    }
    lastHistoryPushRef.current = 0;
    setHistory((prev) => [...prev.slice(-30), input]);
    const nextInput = output;
    const nextMode: Mode = mode === 'encode' ? 'decode' : 'encode';
    setFileInfo(null);
    setMode(nextMode);
    setInput(nextInput);
    toast.info(isFr ? `Basculé en mode ${nextMode === 'encode' ? 'Encodage' : 'Décodage'}` : `Switched to ${nextMode === 'encode' ? 'Encoding' : 'Decoding'} mode`);
  };

  const handleFileUpload = async (file: File) => {
    if (abortControllerRef.current) abortControllerRef.current.abort();
    const ac = new AbortController();
    abortControllerRef.current = ac;

    try {
      lastHistoryPushRef.current = 0;
      setHistory((prev) => [...prev.slice(-30), input]);
      setFileInfo({ name: file.name, type: file.type || 'application/octet-stream', size: file.size });
      setMode('encode');
      setError('');

      const result = await base64Engine.execute(
        { type: 'file', file },
        { mode: 'encode', urlSafe, stripPadding, dataUriPrefix, chunkSize, isFr, signal: ac.signal }
      );

      if (!ac.signal.aborted) {
        setOutput(result.data.output);
        setDetectedBinary(result.data.detectedBinary);
        setInput(isFr ? `[Fichier importé : ${file.name} (${formatBytes(file.size, isFr)})]` : `[Imported file: ${file.name} (${formatBytes(file.size, isFr)})]`);
        toast.success(isFr ? `Fichier ${file.name} encodé en Base64` : `File ${file.name} encoded in Base64`);
        trackToolUsed('base64', 'file-encoded');
      }
    } catch (err) {
      if (ac.signal.aborted) return;
      setError(cleanErrorMessage(err, isFr));
      toast.error(isFr ? 'Échec de la lecture du fichier' : 'Failed to read file');
    }
  };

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
    if (handoffText) handleInputChange(handoffText);
  }, []);

  const handleClear = () => {
    if (abortControllerRef.current) abortControllerRef.current.abort();
    lastHistoryPushRef.current = 0;
    setHistory((prev) => [...prev.slice(-30), input]);
    setInput('');
    setOutput('');
    setError('');
    setFileInfo(null);
    setDetectedBinary(null);
    toast.info(isFr ? 'Plan de travail réinitialisé' : 'Workspace reset');
  };

  const handleDownload = () => {
    const hasContent = Boolean(output || (mode === 'decode' && detectedBinary?.dataUrl));
    if (!hasContent) return;
    trackToolUsed('base64', 'download-output');
    const { blob, filename, isBinary } = resolveDownloadInfo({ mode, input, output, detectedBinary });
    downloadBlob(blob, filename);
    toast.success(isBinary ? (isFr ? `Fichier téléchargé (${detectedBinary!.extension.toUpperCase()})` : `File downloaded (${detectedBinary!.extension.toUpperCase()})`) : (isFr ? 'Fichier texte téléchargé' : 'Text file downloaded'));
  };

  const inputBytes = useMemo(() => {
    return fileInfo ? fileInfo.size : new TextEncoder().encode(input).length;
  }, [input, fileInfo]);

  const outputBytes = useMemo(() => new TextEncoder().encode(output).length, [output]);

  return {
    mode,
    setMode,
    input,
    setInput,
    output,
    setOutput,
    error,
    setError,
    urlSafe,
    setUrlSafe,
    stripPadding,
    setStripPadding,
    dataUriPrefix,
    setDataUriPrefix,
    chunkSize,
    setChunkSize,
    wordWrap,
    setWordWrap,
    fileInfo,
    setFileInfo,
    isDragOver,
    setIsDragOver,
    outputTab,
    setOutputTab,
    history,
    fileInputRef,
    detectedBinary,
    inputBytes,
    outputBytes,
    handleInputChange,
    handleUndo,
    handleSwap,
    handleFileUpload,
    handleClear,
    handleDownload,
  };
}

export type Base64StateReturn = ReturnType<typeof useBase64State>;
export type Base64Workflow = Base64StateReturn;
export const useBase64Workflow = useBase64State;
