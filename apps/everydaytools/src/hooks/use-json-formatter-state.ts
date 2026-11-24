import { useState, useMemo, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import * as yaml from 'js-yaml';
import hljs from 'highlight.js/lib/core';
import jsonLang from 'highlight.js/lib/languages/json';
import yamlLang from 'highlight.js/lib/languages/yaml';
import { trackToolUsed } from '@/lib/analytics';
import { downloadText } from '@/lib/download';
import { consumeHandoffFile } from '@/lib/file-handoff';
import {
  parseJsonError,
  type IndentSize,
  type ViewTab,
} from '@/lib/json-repair-logic';
import { JSON_SAMPLES } from '@/lib/json-formatter-logic';
import { jsonFormatterEngine } from '@/engine/engines/json-formatter-engine';

hljs.registerLanguage('json', jsonLang);
hljs.registerLanguage('yaml', yamlLang);

export function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

export interface DownloadResult {
  blob: Blob;
  filename: string;
  formatType: 'json' | 'txt';
}

export function useJsonFormatterState(isFr: boolean) {
  const [rawInput, setRawInput] = useState<string>('');
  const [indentSize, setIndentSize] = useState<IndentSize>(2);
  const [isMinified, setIsMinified] = useState(false);
  const [viewTab, setViewTab] = useState<ViewTab>('code');
  const [wordWrap, setWordWrap] = useState(true);
  const [yamlMode, setYamlMode] = useState(false);
  const [historyStack, setHistoryStack] = useState<string[]>([]);
  const [treeSearch, setTreeSearch] = useState('');
  const [treeExpandAll, setTreeExpandAll] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [downloadResult, setDownloadResult] = useState<DownloadResult | null>(null);

  const parseResult = useMemo(() => {
    if (!rawInput.trim()) return { ok: true, data: null, empty: true, error: null };
    try {
      return { ok: true, data: JSON.parse(rawInput), empty: false, error: null };
    } catch (e) {
      const errInfo = parseJsonError(e instanceof Error ? e : new Error(isFr ? 'Erreur de parsing JSON' : 'JSON parse error'), rawInput, isFr);
      return { ok: false, data: null, empty: false, error: errInfo };
    }
  }, [rawInput, isFr]);

  // Synchronous output computation backed by engine logic
  const computedOutput = useMemo(() => {
    if (!parseResult.ok || parseResult.empty || parseResult.data === null) return '';
    if (yamlMode) {
      try {
        return yaml.dump(parseResult.data, { indent: 2, lineWidth: -1 });
      } catch {
        return isFr ? '# Impossible de générer le YAML' : '# Unable to generate YAML';
      }
    }
    if (isMinified) return JSON.stringify(parseResult.data);
    const space = indentSize === 'tab' ? '\t' : indentSize;
    return JSON.stringify(parseResult.data, null, space);
  }, [parseResult, indentSize, isMinified, yamlMode, isFr]);

  const highlightedOutput = useMemo(() => {
    if (!computedOutput) return '';
    try {
      const lang = yamlMode ? 'yaml' : 'json';
      return hljs.highlight(computedOutput, { language: lang, ignoreIllegals: true }).value;
    } catch {
      return escapeHtml(computedOutput);
    }
  }, [computedOutput, yamlMode]);

  const stats = useMemo(() => {
    const rawBytes = new Blob([rawInput]).size;
    const outBytes = new Blob([computedOutput]).size;
    const compressionRatio =
      rawBytes > 0 && outBytes > 0 ? Math.round(((rawBytes - outBytes) / rawBytes) * 100) : 0;
    const isArrayRoot = parseResult.ok && Array.isArray(parseResult.data);
    const arrayLength = isArrayRoot ? parseResult.data.length : 0;
    return { rawBytes, outBytes, compressionRatio, isArrayRoot, arrayLength };
  }, [rawInput, computedOutput, parseResult]);

  const pushToInput = useCallback(
    (newVal: string) => {
      setHistoryStack((prev) => [...prev.slice(-20), rawInput]);
      setRawInput(newVal);
    },
    [rawInput]
  );

  const handleUndo = useCallback(() => {
    if (historyStack.length === 0) return;
    const prev = historyStack[historyStack.length - 1];
    setHistoryStack((s) => s.slice(0, -1));
    setRawInput(prev);
    toast.info(isFr ? 'Action annulée' : 'Action undone');
  }, [historyStack, isFr]);

  const handleAutoRepair = useCallback(async () => {
    if (!rawInput.trim()) return;
    try {
      const res = await jsonFormatterEngine.execute({ text: rawInput, mode: 'repair' }, { isFr });
      if (res.data.output && res.data.output !== rawInput) {
        pushToInput(res.data.output);
        toast.success(isFr ? 'JSON réparé avec succès' : 'JSON repaired successfully');
        trackToolUsed('json-formatter', 'auto-repair');
      } else {
        toast.info(isFr ? 'Aucune anomalie courante détectée' : 'No common anomalies detected');
      }
    } catch {
      toast.warning(isFr ? 'JSON partiellement réparé' : 'JSON partially repaired');
    }
  }, [rawInput, isFr, pushToInput]);

  const handleSortKeys = useCallback(async () => {
    if (!parseResult.ok || parseResult.data === null) {
      toast.error(isFr ? 'Veuillez corriger le JSON avant de trier' : 'Please fix JSON syntax');
      return;
    }
    try {
      const res = await jsonFormatterEngine.execute(
        { text: rawInput, mode: 'sort', indentSize: isMinified ? undefined : indentSize },
        { isFr }
      );
      if (res.data.output) {
        pushToInput(res.data.output);
        toast.success(isFr ? 'Clés triées par ordre alphabétique' : 'Keys sorted alphabetically');
        trackToolUsed('json-formatter', 'sort-keys');
      }
    } catch {
      toast.error(isFr ? 'Échec du tri des clés' : 'Sorting keys failed');
    }
  }, [parseResult, rawInput, isMinified, indentSize, isFr, pushToInput]);

  const handleFormat = useCallback(
    async (newIndent?: IndentSize) => {
      const targetIndent = newIndent ?? indentSize;
      setIsMinified(false);
      setYamlMode(false);
      if (newIndent) setIndentSize(newIndent);
      if (parseResult.ok && parseResult.data !== null) {
        const res = await jsonFormatterEngine.execute(
          { text: rawInput, mode: 'format', indentSize: targetIndent },
          { isFr }
        );
        if (res.data.output) {
          pushToInput(res.data.output);
          toast.success(
            isFr
              ? `Formaté (${targetIndent === 'tab' ? 'Tab' : targetIndent + ' espaces'})`
              : `Formatted (${targetIndent === 'tab' ? 'Tab' : targetIndent + ' spaces'})`
          );
          trackToolUsed('json-formatter', 'format');
        }
      }
    },
    [indentSize, parseResult, rawInput, isFr, pushToInput]
  );

  const handleMinify = useCallback(async () => {
    setIsMinified(true);
    setYamlMode(false);
    if (parseResult.ok && parseResult.data !== null) {
      const res = await jsonFormatterEngine.execute({ text: rawInput, mode: 'minify' }, { isFr });
      if (res.data.output) {
        pushToInput(res.data.output);
        toast.success(isFr ? 'JSON minifié sur 1 ligne' : 'JSON minified onto 1 line');
        trackToolUsed('json-formatter', 'minify');
      }
    }
  }, [parseResult, rawInput, isFr, pushToInput]);

  const handleEscapeToggle = useCallback(() => {
    if (!rawInput.trim()) return;
    try {
      if (rawInput.startsWith('"') && rawInput.endsWith('"')) {
        const unescaped = JSON.parse(rawInput);
        if (typeof unescaped === 'string') {
          pushToInput(unescaped);
          toast.success(isFr ? 'Chaîne déséchappée' : 'String unescaped');
          return;
        }
      }
      pushToInput(JSON.stringify(rawInput));
      toast.success(isFr ? 'JSON échappé en chaîne' : 'JSON escaped as string');
    } catch {
      toast.error(isFr ? "Échec de l'opération d'échappement" : 'Escape operation failed');
    }
  }, [rawInput, isFr, pushToInput]);

  const handleClear = useCallback(() => {
    if (!rawInput) return;
    pushToInput('');
    toast.info(isFr ? 'Atelier vidé' : 'Workspace cleared');
  }, [rawInput, isFr, pushToInput]);

  const handleLoadSample = useCallback(
    (sampleKey: keyof typeof JSON_SAMPLES) => {
      const sample = JSON_SAMPLES[sampleKey];
      if (sample) {
        pushToInput(sample);
        toast.success(isFr ? 'Exemple chargé' : 'Sample loaded');
      }
    },
    [isFr, pushToInput]
  );

  const handleDownload = useCallback(() => {
    if (!computedOutput) return;
    const ext = yamlMode ? 'yaml' : 'json';
    const mime = yamlMode ? 'text/yaml' : 'application/json';
    const blob = new Blob([computedOutput], { type: mime });
    const filename = `data-${Date.now()}.${ext}`;
    downloadText(computedOutput, filename, mime);
    toast.success(isFr ? `Fichier .${ext} téléchargé` : `File .${ext} downloaded`);

    setDownloadResult({ blob, filename, formatType: ext === 'yaml' ? 'txt' : 'json' });
    setIsNextActionOpen(true);
  }, [computedOutput, yamlMode, isFr]);

  const handleFileUpload = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        if (text) {
          pushToInput(text);
          toast.success(isFr ? `Fichier « ${file.name} » chargé` : `File "${file.name}" loaded`);
        }
      };
      reader.readAsText(file);
    },
    [isFr, pushToInput]
  );

  useEffect(() => {
    const staged = consumeHandoffFile();
    if (staged) {
      handleFileUpload(staged);
    }
  }, [handleFileUpload]);

  return {
    rawInput,
    setRawInput,
    indentSize,
    setIndentSize,
    isMinified,
    setIsMinified,
    viewTab,
    setViewTab,
    wordWrap,
    setWordWrap,
    yamlMode,
    setYamlMode,
    historyStack,
    treeSearch,
    setTreeSearch,
    treeExpandAll,
    setTreeExpandAll,
    isDragging,
    setIsDragging,
    isNextActionOpen,
    setIsNextActionOpen,
    downloadResult,
    parseResult,
    outputCode: computedOutput,
    highlightedOutput,
    stats,
    handleUndo,
    handleAutoRepair,
    handleSortKeys,
    handleFormat,
    handleMinify,
    handleEscapeToggle,
    handleClear,
    handleLoadSample,
    handleDownload,
    handleFileUpload,
  };
}

export const useJsonFormatterWorkflow = useJsonFormatterState;
