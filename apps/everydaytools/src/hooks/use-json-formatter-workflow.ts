import { useState, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import * as yaml from 'js-yaml';
import { trackToolUsed } from '@/lib/analytics';
import { downloadText } from '@/lib/download';
import { consumeHandoffFile } from '@/lib/file-handoff';
import {
  autoRepairJsonString,
  canRepairJsonString,
  sortObjectKeysRecursively,
  parseJsonError,
  type IndentSize,
  type ViewTab,
  type JsonErrorInfo,
} from '@/lib/json-repair-logic';
import { JSON_SAMPLES } from '@/lib/json-formatter-logic';

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export interface DownloadResult {
  blob: Blob;
  filename: string;
  formatType: 'json' | 'txt';
}

export function useJsonFormatterWorkflow(isFr: boolean) {
  const [rawInput, setRawInput] = useState<string>('');
  const [indentSize, setIndentSize] = useState<IndentSize>(2);
  const [isMinified, setIsMinified] = useState(false);
  const [viewTab, setViewTab] = useState<ViewTab>('code');
  const [wordWrap, setWordWrap] = useState(true);
  const [yamlMode, setYamlMode] = useState(false);
  const [isSorted, setIsSorted] = useState(false);
  const [historyStack, setHistoryStack] = useState<string[]>([]);
  const [treeSearch, setTreeSearch] = useState('');
  const [treeExpandAll, setTreeExpandAll] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [downloadResult, setDownloadResult] = useState<DownloadResult | null>(null);

  const parseResult = useMemo(() => {
    if (!rawInput.trim()) return { ok: true, data: null, empty: true, error: null };
    try {
      const parsed = JSON.parse(rawInput);
      return { ok: true, data: parsed, empty: false, error: null };
    } catch (e) {
      const errInfo = parseJsonError(
        e instanceof Error ? e : new Error(isFr ? 'Erreur de parsing JSON' : 'JSON parse error'),
        rawInput,
        isFr
      );
      return { ok: false, data: null, empty: false, error: errInfo };
    }
  }, [rawInput, isFr]);

  const canAutoRepair = useMemo(() => {
    return !parseResult.ok && canRepairJsonString(rawInput);
  }, [parseResult.ok, rawInput]);

  const outputCode = useMemo(() => {
    if (!parseResult.ok || parseResult.empty || parseResult.data === null) return '';
    const dataToFormat = isSorted ? sortObjectKeysRecursively(parseResult.data) : parseResult.data;
    if (yamlMode) {
      try {
        return yaml.dump(dataToFormat, { indent: 2, lineWidth: -1 });
      } catch {
        return isFr ? '# Impossible de générer le YAML' : '# Unable to generate YAML';
      }
    }
    if (isMinified) return JSON.stringify(dataToFormat);
    const space = indentSize === 'tab' ? '\t' : indentSize;
    return JSON.stringify(dataToFormat, null, space);
  }, [parseResult, indentSize, isMinified, yamlMode, isSorted, isFr]);

  const stats = useMemo(() => {
    const rawBytes = new Blob([rawInput]).size;
    const outBytes = new Blob([outputCode]).size;
    const compressionRatio =
      rawBytes > 0 && outBytes > 0 ? Math.round(((rawBytes - outBytes) / rawBytes) * 100) : 0;
    const isArrayRoot = parseResult.ok && Array.isArray(parseResult.data);
    const arrayLength = isArrayRoot ? parseResult.data.length : 0;
    return { rawBytes, outBytes, compressionRatio, isArrayRoot, arrayLength };
  }, [rawInput, outputCode, parseResult]);

  const pushToInput = (newVal: string) => {
    setHistoryStack((prev) => [...prev.slice(-20), rawInput]);
    setRawInput(newVal);
  };

  const handleUndo = () => {
    if (historyStack.length === 0) return;
    const prev = historyStack[historyStack.length - 1];
    setHistoryStack((s) => s.slice(0, -1));
    setRawInput(prev);
    toast.info(isFr ? 'Action annulée' : 'Action undone');
  };

  const handleAutoRepair = () => {
    if (!rawInput.trim()) return;
    const { repaired, modified } = autoRepairJsonString(rawInput);
    if (!modified) {
      toast.info(isFr ? 'Aucune anomalie courante détectée' : 'No common anomalies detected');
      return;
    }
    pushToInput(repaired);
    try {
      JSON.parse(repaired);
      toast.success(isFr ? 'JSON réparé avec succès' : 'JSON repaired successfully');
      trackToolUsed('json-formatter', 'auto-repair');
    } catch {
      toast.warning(isFr ? 'JSON partiellement réparé' : 'JSON partially repaired');
    }
  };

  const handleSortKeys = () => {
    if (!parseResult.ok || parseResult.data === null) {
      toast.error(isFr ? 'Veuillez corriger le JSON avant de trier' : 'Please fix JSON syntax');
      return;
    }
    setIsSorted((prev) => !prev);
    trackToolUsed('json-formatter', 'sort-keys');
  };

  const handleFormat = (newIndent?: IndentSize) => {
    const targetIndent = newIndent ?? indentSize;
    setIsMinified(false);
    setYamlMode(false);
    if (newIndent) setIndentSize(newIndent);
    if (parseResult.ok && parseResult.data !== null) {
      toast.success(
        isFr
          ? `Formaté (${targetIndent === 'tab' ? 'Tab' : targetIndent + ' espaces'})`
          : `Formatted (${targetIndent === 'tab' ? 'Tab' : targetIndent + ' spaces'})`
      );
      trackToolUsed('json-formatter', 'format');
    }
  };

  const handleMinify = () => {
    setIsMinified(true);
    setYamlMode(false);
    if (parseResult.ok && parseResult.data !== null) {
      toast.success(isFr ? 'JSON minifié sur 1 ligne' : 'JSON minified onto 1 line');
      trackToolUsed('json-formatter', 'minify');
    }
  };

  const handleClear = () => {
    if (!rawInput) return;
    pushToInput('');
    toast.info(isFr ? 'Atelier vidé' : 'Workspace cleared');
  };

  const handleLoadSample = (sampleKey: keyof typeof JSON_SAMPLES) => {
    const sample = JSON_SAMPLES[sampleKey];
    if (sample) {
      pushToInput(sample);
      toast.success(isFr ? 'Exemple chargé' : 'Sample loaded');
    }
  };

  const handleDownload = () => {
    if (!outputCode) return;
    const ext = yamlMode ? 'yaml' : 'json';
    const mime = yamlMode ? 'text/yaml' : 'application/json';
    const blob = new Blob([outputCode], { type: mime });
    const filename = `data.${ext}`;
    downloadText(outputCode, filename, mime);
    toast.success(isFr ? `Fichier .${ext} téléchargé` : `File .${ext} downloaded`);

    setDownloadResult({ blob, filename, formatType: ext === 'yaml' ? 'txt' : 'json' });
    setIsNextActionOpen(true);
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        pushToInput(text);
        toast.success(isFr ? `Fichier « ${file.name} » chargé` : `File "${file.name}" loaded`);
      }
    };
    reader.readAsText(file);
  };

  useEffect(() => {
    const staged = consumeHandoffFile();
    if (staged) {
      handleFileUpload(staged);
    }
  }, []);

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
    isSorted,
    setIsSorted,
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
    canAutoRepair,
    parseResult,
    outputCode,
    stats,
    handleUndo,
    handleAutoRepair,
    handleSortKeys,
    handleFormat,
    handleMinify,
    handleClear,
    handleLoadSample,
    handleDownload,
    handleFileUpload,
  };
}
