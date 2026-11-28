import { useState, useEffect, useRef, useCallback } from 'react';
import { trackToolUsed } from '@/lib/analytics';
import { toast } from 'sonner';
import { consumeHandoffFile, consumeHandoffText } from '@/lib/file-handoff';
import {
  transformTextCase,
  validateWordCounterInput,
  cleanErrorMessage,
  EMPTY_TEXT_STATS,
  type DetailedTextStats,
} from '@/lib/word-counter-logic';
import {
  downloadTextFile,
  copyTextToClipboard,
  copyStatisticalReport,
  copyJsonStatistics,
} from '@/lib/word-counter-export-logic';
import { WORD_COUNTER_SAMPLES } from '@/lib/word-counter-samples';
import { wordCounterEngine } from '@/engine/engines/word-counter-engine';

export function useWordCounterState(isFr: boolean) {
  const [text, setText] = useState('');
  const [stats, setStats] = useState<DetailedTextStats>(EMPTY_TEXT_STATS);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [loadedFile, setLoadedFile] = useState<{ name: string; size: number } | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lastHistoryPushRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortControllerRef.current?.abort(), []);

  const processAnalysis = useCallback(async () => {
    abortControllerRef.current?.abort();
    const ac = new AbortController();
    abortControllerRef.current = ac;
    if (!text.trim()) {
      setStats(EMPTY_TEXT_STATS);
      return;
    }
    try {
      const result = await wordCounterEngine.execute(
        { type: 'text', text },
        { isFr, signal: ac.signal }
      );
      if (!ac.signal.aborted) setStats(result.data.stats);
    } catch (err) {
      if (!ac.signal.aborted) toast.error(cleanErrorMessage(err, isFr));
    }
  }, [text, isFr]);

  useEffect(() => { processAnalysis(); }, [processAnalysis]);
  useEffect(() => { textareaRef.current?.focus(); }, []);

  const handleTextChange = useCallback((newVal: string) => {
    const now = Date.now();
    if (now - lastHistoryPushRef.current > 1000) {
      setUndoStack((prev) => [...prev.slice(-30), text]);
      setRedoStack([]);
      lastHistoryPushRef.current = now;
    }
    setText(newVal);
  }, [text]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r.slice(-30), text]);
    setUndoStack((u) => u.slice(0, -1));
    setText(previous);
    lastHistoryPushRef.current = 0;
    toast.info(isFr ? 'Action annulée' : 'Action undone');
  }, [undoStack, text, isFr]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u.slice(-30), text]);
    setRedoStack((r) => r.slice(0, -1));
    setText(next);
    lastHistoryPushRef.current = 0;
    toast.info(isFr ? 'Action rétablie' : 'Action redone');
  }, [redoStack, text, isFr]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
      if ((e.ctrlKey || e.metaKey) && (!isInput || activeEl === textareaRef.current)) {
        if (e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) handleRedo(); else handleUndo();
        } else if (e.key.toLowerCase() === 'y') {
          e.preventDefault();
          handleRedo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  const handleClear = useCallback(() => {
    if (!text) return;
    setUndoStack((prev) => [...prev.slice(-30), text]);
    setRedoStack([]);
    lastHistoryPushRef.current = 0;
    setText('');
    setLoadedFile(null);
    toast.info(isFr ? 'Texte effacé (Ctrl+Z pour restaurer)' : 'Text cleared (Ctrl+Z to restore)');
  }, [text, isFr]);

  const processFile = useCallback(async (file: File) => {
    const validation = validateWordCounterInput(file, isFr);
    if (!validation.isValid) {
      toast.error(validation.error);
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        setUndoStack((prev) => [...prev.slice(-30), text]);
        setRedoStack([]);
        lastHistoryPushRef.current = 0;
        setText(content);
        setLoadedFile({ name: file.name, size: file.size });
        toast.success(isFr ? `Document ${file.name} chargé` : `Document ${file.name} loaded`);
        trackToolUsed('word-counter', 'file-imported');
      }
    };
    reader.readAsText(file);
  }, [text, isFr]);

  useEffect(() => {
    const stagedFile = consumeHandoffFile();
    if (stagedFile) {
      processFile(stagedFile);
      return;
    }
    const stagedText = consumeHandoffText();
    if (stagedText && typeof stagedText === 'string') {
      setText(stagedText);
      toast.info(isFr ? 'Texte importé depuis le handoff' : 'Text imported from handoff');
    }
  }, [processFile, isFr]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  }, [processFile]);

  const handleDetachFile = useCallback(() => {
    setLoadedFile(null);
    toast.info(isFr ? 'Document détaché' : 'Document detached');
  }, [isFr]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDraggingOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDraggingOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleTransformCase = useCallback((
    mode: 'upper' | 'lower' | 'title' | 'sentence' | 'slug' | 'camel' | 'snake' | 'kebab'
  ) => {
    if (!text) return;
    const transformed = transformTextCase(text, mode);
    setUndoStack((prev) => [...prev.slice(-30), text]);
    setRedoStack([]);
    lastHistoryPushRef.current = 0;
    setText(transformed);
    toast.success(isFr ? 'Casse modifiée' : 'Case modified');
    trackToolUsed('word-counter', `case-${mode}`);
  }, [text, isFr]);

  const handleLoadSample = useCallback((sampleId: string) => {
    const sample = WORD_COUNTER_SAMPLES.find((s) => s.id === sampleId) ?? WORD_COUNTER_SAMPLES[0];
    if (!sample) return;
    setUndoStack((prev) => [...prev.slice(-30), text]);
    setRedoStack([]);
    lastHistoryPushRef.current = 0;
    setText(sample.content);
    setLoadedFile(null);
    toast.success(isFr ? `Exemple « ${sample.labelFr} » chargé` : `Sample "${sample.labelEn}" loaded`);
  }, [text, isFr]);

  const handleCopyText = useCallback(async () => {
    if (!text) return;
    const ok = await copyTextToClipboard(text);
    if (ok) toast.success(isFr ? 'Texte copié dans le presse-papier' : 'Text copied to clipboard');
    else toast.error(isFr ? 'Impossible d’accéder au presse-papier' : 'Unable to access clipboard');
  }, [text, isFr]);

  const handleDownloadTxt = useCallback(() => {
    if (!text) return;
    downloadTextFile(text, 'document.txt');
    toast.success(isFr ? 'Fichier texte téléchargé' : 'Text file downloaded');
    setTimeout(() => setIsNextActionOpen(true), 450);
  }, [text, isFr]);

  const handleCopyReport = useCallback(async () => {
    if (!text) return;
    const ok = await copyStatisticalReport(stats, isFr);
    if (ok) {
      toast.success(isFr ? 'Rapport statistique copié' : 'Statistical report copied');
      trackToolUsed('word-counter', 'copy-report');
    } else toast.error(isFr ? 'Impossible de copier le rapport' : 'Failed to copy report');
  }, [text, stats, isFr]);

  const handleExportJson = useCallback(async () => {
    if (!text) return;
    const ok = await copyJsonStatistics(stats);
    if (ok) {
      toast.success(isFr ? 'Statistiques JSON copiées' : 'JSON statistics copied');
      trackToolUsed('word-counter', 'export-json');
    } else toast.error(isFr ? 'Impossible de copier le JSON' : 'Failed to copy JSON');
  }, [text, stats, isFr]);

  return {
    text, undoStack, redoStack, loadedFile, isDraggingOver, isNextActionOpen,
    stats, fileInputRef, textareaRef, setIsNextActionOpen,
    handleTextChange, handleUndo, handleRedo, handleClear,
    handleFileUpload, handleDetachFile, handleDragOver, handleDragLeave, handleDrop,
    handleTransformCase, handleLoadSample, handleCopyText, handleDownloadTxt,
    handleCopyReport, handleExportJson,
  };
}

export type WordCounterState = ReturnType<typeof useWordCounterState>;
export type WordCounterWorkflow = WordCounterState;
export const useWordCounterWorkflow = useWordCounterState;
