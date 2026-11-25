import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { trackToolUsed } from '@/lib/analytics';
import { consumeHandoffFile } from '@/lib/file-handoff';
import { downloadBlob } from '@/lib/download';
import {
  markdownPreviewEngine,
  type MarkdownMetrics,
} from '@/engine/engines/markdown-preview-engine';
import { MARKDOWN_SAMPLES } from '@/lib/markdown-preview-parser';
import { applyMarkdownFormat } from '@/lib/markdown-format-helpers';

export type ViewLayout = 'split' | 'editor' | 'preview';
export type RightPaneView = 'preview' | 'html';

export interface UseMarkdownPreviewStateReturn {
  markdown: string;
  history: string[];
  redoStack: string[];
  viewLayout: ViewLayout;
  setViewLayout: (layout: ViewLayout) => void;
  rightPaneView: RightPaneView;
  setRightPaneView: (view: RightPaneView) => void;
  wordWrap: boolean;
  setWordWrap: (wrap: boolean | ((prev: boolean) => boolean)) => void;
  syncScroll: boolean;
  setSyncScroll: (sync: boolean) => void;
  isNextActionOpen: boolean;
  setIsNextActionOpen: (open: boolean) => void;
  editorHeight: number;
  editorRef: React.RefObject<HTMLTextAreaElement | null>;
  previewRef: React.RefObject<HTMLDivElement | null>;
  htmlViewRef: React.RefObject<HTMLDivElement | null>;
  isDragOver: boolean;
  setIsDragOver: (drag: boolean) => void;
  updateSelection: () => void;
  handleMarkdownChange: (val: string) => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleMouseDownResize: (e: React.MouseEvent) => void;
  handleEditorScroll: () => void;
  handlePreviewScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  applyFormat: (formatType: string, extraArg?: string) => void;
  safeHtml: string;
  highlightedHtmlSource: string;
  metrics: MarkdownMetrics;
  handleDownloadMd: () => void;
  handleDownloadHtml: () => void;
  handleClear: () => void;
  handleFileUpload: (file: File) => void;
  handleLoadSample: (key: keyof typeof MARKDOWN_SAMPLES) => void;
  hasContent: boolean;
}

export function useMarkdownPreviewState(isFr: boolean): UseMarkdownPreviewStateReturn {
  const [markdown, setMarkdown] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [viewLayout, setViewLayout] = useState<ViewLayout>('split');
  const [rightPaneView, setRightPaneView] = useState<RightPaneView>('preview');
  const [wordWrap, setWordWrap] = useState<boolean>(true);
  const [syncScroll, setSyncScroll] = useState<boolean>(true);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [editorHeight, setEditorHeight] = useState<number>(540);
  const [isDragOver, setIsDragOver] = useState(false);

  const isDraggingRef = useRef(false);
  const startYRef = useRef(0);
  const startHeightRef = useRef(540);
  const nextActionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const htmlViewRef = useRef<HTMLDivElement | null>(null);
  const isSyncingScroll = useRef(false);
  const selectionRangeRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const lastHistoryTimeRef = useRef<number>(0);

  useEffect(() => () => { if (nextActionTimerRef.current) clearTimeout(nextActionTimerRef.current); }, []);

  const updateSelection = () => {
    if (editorRef.current) {
      selectionRangeRef.current = { start: editorRef.current.selectionStart, end: editorRef.current.selectionEnd };
    }
  };

  const handleMarkdownChange = (val: string) => {
    const now = Date.now();
    if (now - lastHistoryTimeRef.current > 1000) {
      setHistory((prev) => [...prev.slice(-30), markdown]);
      lastHistoryTimeRef.current = now;
    }
    setRedoStack([]);
    setMarkdown(val);
  };

  const handleLoadSample = useCallback((key: keyof typeof MARKDOWN_SAMPLES) => {
    const sample = MARKDOWN_SAMPLES[key];
    if (sample) {
      setHistory((prev) => [...prev.slice(-30), markdown]);
      setRedoStack([]);
      setMarkdown(sample);
      toast.success(isFr ? 'Modèle de document chargé' : 'Document template loaded');
    }
  }, [markdown, isFr]);

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, markdown]);
    setMarkdown(previous);
    toast.info(isFr ? 'Action annulée' : 'Action undone');
  }, [history, markdown, isFr]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setHistory((prev) => [...prev, markdown]);
    setMarkdown(next);
    toast.info(isFr ? 'Action rétablie' : 'Action redone');
  }, [redoStack, markdown, isFr]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redoStack.length > 0 && handleRedo();
        else history.length > 0 && handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y' && redoStack.length > 0) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleUndo, handleRedo, history.length, redoStack.length]);

  const handleMouseDownResize = (e: React.MouseEvent) => {
    e.preventDefault();
    isDraggingRef.current = true;
    startYRef.current = e.clientY;
    startHeightRef.current = editorHeight;

    const onMove = (me: MouseEvent) => {
      if (!isDraggingRef.current) return;
      setEditorHeight(Math.max(260, Math.min(1100, startHeightRef.current + (me.clientY - startYRef.current))));
    };
    const onUp = () => {
      isDraggingRef.current = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleEditorScroll = () => {
    updateSelection();
    if (!syncScroll || isSyncingScroll.current || !editorRef.current) return;
    const target = rightPaneView === 'html' ? htmlViewRef.current : previewRef.current;
    if (!target) return;
    isSyncingScroll.current = true;
    const maxScroll = editorRef.current.scrollHeight - editorRef.current.clientHeight;
    const ratio = maxScroll > 0 ? editorRef.current.scrollTop / maxScroll : 0;
    target.scrollTop = ratio * (target.scrollHeight - target.clientHeight);
    setTimeout(() => { isSyncingScroll.current = false; }, 40);
  };

  const handlePreviewScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (!syncScroll || isSyncingScroll.current || !editorRef.current) return;
    isSyncingScroll.current = true;
    const maxScroll = e.currentTarget.scrollHeight - e.currentTarget.clientHeight;
    const ratio = maxScroll > 0 ? e.currentTarget.scrollTop / maxScroll : 0;
    editorRef.current.scrollTop = ratio * (editorRef.current.scrollHeight - editorRef.current.clientHeight);
    setTimeout(() => { isSyncingScroll.current = false; }, 40);
  };

  const applyFormat = (formatType: string, extraArg?: string) => {
    if (viewLayout === 'preview') setViewLayout('split');
    const ta = editorRef.current;
    const curVal = ta ? ta.value : markdown;
    const s = ta ? ta.selectionStart : selectionRangeRef.current.start;
    const end = ta ? ta.selectionEnd : selectionRangeRef.current.end;
    const { updated, newPos } = applyMarkdownFormat(curVal, s, end, formatType, isFr, extraArg);
    setHistory((prev) => [...prev.slice(-30), curVal]);
    setRedoStack([]);
    setMarkdown(updated);
    setTimeout(() => {
      if (editorRef.current) {
        editorRef.current.focus();
        editorRef.current.setSelectionRange(newPos, newPos);
        selectionRangeRef.current = { start: newPos, end: newPos };
      }
    }, 40);
  };

  const compiled = useMemo(() => markdownPreviewEngine.executeSync({ markdown }, { isFr }), [markdown, isFr]);

  const handleDownloadMd = () => {
    if (!markdown) return;
    trackToolUsed('markdown-preview', 'download-md');
    downloadBlob(markdownPreviewEngine.exportBlob(markdown, 'md', isFr), 'document.md');
    toast.success(isFr ? 'Document Markdown téléchargé (.md)' : 'Markdown document downloaded (.md)');
    if (nextActionTimerRef.current) clearTimeout(nextActionTimerRef.current);
    nextActionTimerRef.current = setTimeout(() => setIsNextActionOpen(true), 450);
  };

  const handleDownloadHtml = () => {
    if (!compiled.safeHtml) return;
    trackToolUsed('markdown-preview', 'download-html');
    downloadBlob(markdownPreviewEngine.exportBlob(markdown, 'html', isFr), 'document.html');
    toast.success(isFr ? 'Document HTML autonome téléchargé (.html)' : 'Standalone HTML document downloaded (.html)');
  };

  const handleClear = () => {
    setHistory((prev) => [...prev.slice(-30), markdown]);
    setRedoStack([]);
    setMarkdown('');
    toast.info(isFr ? 'Atelier vidé' : 'Workspace cleared');
  };

  const handleFileUpload = useCallback(
    async (file: File) => {
      try {
        const text = typeof file.text === 'function' ? await file.text() : await file.arrayBuffer().then((b) => new TextDecoder().decode(b));
        if (text) {
          setHistory((prev) => [...prev.slice(-30), markdown]);
          setRedoStack([]);
          setMarkdown(text);
          toast.success(isFr ? `Fichier « ${file.name} » chargé` : `File "${file.name}" loaded`);
        }
      } catch {
        toast.error(isFr ? 'Erreur de lecture du fichier' : 'Error reading file');
      }
    },
    [markdown, isFr]
  );

  useEffect(() => {
    const staged = consumeHandoffFile();
    if (staged) handleFileUpload(staged);
  }, [handleFileUpload]);

  return {
    markdown,
    history,
    redoStack,
    viewLayout,
    setViewLayout,
    rightPaneView,
    setRightPaneView,
    wordWrap,
    setWordWrap,
    syncScroll,
    setSyncScroll,
    isNextActionOpen,
    setIsNextActionOpen,
    editorHeight,
    editorRef,
    previewRef,
    htmlViewRef,
    isDragOver,
    setIsDragOver,
    updateSelection,
    handleMarkdownChange,
    handleUndo,
    handleRedo,
    handleMouseDownResize,
    handleEditorScroll,
    handlePreviewScroll,
    applyFormat,
    safeHtml: compiled.safeHtml,
    highlightedHtmlSource: compiled.highlightedHtmlSource,
    metrics: compiled.metrics,
    handleDownloadMd,
    handleDownloadHtml,
    handleClear,
    handleFileUpload,
    handleLoadSample,
    hasContent: Boolean(markdown.trim()),
  };
}
