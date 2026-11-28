import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { trackToolUsed } from '@/lib/analytics';
import { downloadText } from '@/lib/download';
import { cssFormatterEngine } from '@/engine/engines/css-formatter-engine';
import {
  generateCssSandboxHtml,
  CSS_SAMPLES,
  type Mode,
  type IndentSize,
  type ViewOutput,
  type DeviceWidth,
} from '@/lib/css-formatter-logic';

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export interface UseCssFormatterStateOptions {
  isFr?: boolean;
}

export function useCssFormatterState(
  optionsOrIsFr: UseCssFormatterStateOptions | boolean = { isFr: true }
) {
  const isFr =
    typeof optionsOrIsFr === 'boolean'
      ? optionsOrIsFr
      : (optionsOrIsFr?.isFr ?? true);

  // Input and undo history
  const [input, setInput] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);

  // Studio configuration
  const [mode, setMode] = useState<Mode>('format');
  const [indent, setIndent] = useState<IndentSize>(2);
  const [stripComments, setStripComments] = useState<boolean>(false);
  const [sortProperties, setSortProperties] = useState<boolean>(false);
  const [wordWrap, setWordWrap] = useState<boolean>(true);
  const [outputView, setOutputView] = useState<ViewOutput>('code');
  const [deviceWidth, setDeviceWidth] = useState<DeviceWidth>('desktop');

  // Standard height
  const [editorHeight, setEditorHeight] = useState<number>(540);

  // Drag & drop file status
  const [isDragOver, setIsDragOver] = useState(false);
  const lastPushedInputRef = useRef(input);

  const handleInputChange = useCallback(
    (val: string) => {
      if (
        Math.abs(val.length - lastPushedInputRef.current.length) > 5 ||
        val === '' ||
        lastPushedInputRef.current === ''
      ) {
        setHistory((prev) => [...prev.slice(-30), input]);
        lastPushedInputRef.current = input;
      }
      setInput(val);
    },
    [input]
  );

  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setInput(last);
    toast.info(isFr ? 'Action annulée' : 'Action undone');
  }, [history, isFr]);

  // Universal shortcut Ctrl+Z / Cmd+Z
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        if (history.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, history.length]);

  // Calcul synchrone via CssFormatterEngine
  const engineResult = useMemo(() => {
    return cssFormatterEngine.executeSync(
      { css: input, mode, indent, stripComments, sortProperties },
      { isFr }
    );
  }, [input, mode, indent, stripComments, sortProperties, isFr]);

  const { output, metrics, issues } = engineResult;

  // Sandbox HTML generation
  const sandboxHtml = useMemo(() => {
    return generateCssSandboxHtml(output || input, isFr);
  }, [output, input, isFr]);

  // Single source of truth file download
  const handleDownload = useCallback(() => {
    if (!output) return;
    trackToolUsed('css-formatter', 'download');
    const filename = mode === 'minify' ? 'style.min.css' : 'formatted.css';
    downloadText(output, filename, 'text/css;charset=utf-8');
    toast.success(isFr ? 'Feuille de style téléchargée' : 'Stylesheet downloaded');
  }, [output, mode, isFr]);

  const handleClear = useCallback(() => {
    setHistory((prev) => [...prev.slice(-30), input]);
    setInput('');
    toast.info(isFr ? 'Atelier vidé' : 'Workspace cleared');
  }, [input, isFr]);

  const handleLoadSample = useCallback(
    (key: keyof typeof CSS_SAMPLES) => {
      const sample = CSS_SAMPLES[key];
      if (sample) {
        setHistory((prev) => [...prev.slice(-30), input]);
        setInput(sample);
        toast.success(isFr ? 'Exemple CSS chargé' : 'CSS sample loaded');
      }
    },
    [input, isFr]
  );

  const handleFileUpload = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        if (typeof text === 'string') {
          setHistory((prev) => [...prev.slice(-30), input]);
          setInput(text);
          toast.success(isFr ? `Fichier « ${file.name} » chargé` : `File "${file.name}" loaded`);
        }
      };
      reader.readAsText(file);
    },
    [input, isFr]
  );

  const hasContent = Boolean(input.trim());

  return {
    input,
    setInput: handleInputChange,
    output,
    history,
    mode,
    setMode,
    indent,
    setIndent,
    stripComments,
    setStripComments,
    sortProperties,
    setSortProperties,
    wordWrap,
    setWordWrap,
    outputView,
    setOutputView,
    deviceWidth,
    setDeviceWidth,
    editorHeight,
    setEditorHeight,
    isDragOver,
    setIsDragOver,
    metrics,
    issues,
    hasContent,
    sandboxHtml,
    handleInputChange,
    handleUndo,
    handleClear,
    handleLoadSample,
    handleFileUpload,
    handleDownload,
  };
}
