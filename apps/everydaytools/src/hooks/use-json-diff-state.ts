import { useState, useMemo } from 'react';
import { toast } from 'sonner';
import { trackToolUsed } from '@/lib/analytics';
import {
  autoRepairJsonString,
  canRepairJsonString,
} from '@/lib/json-repair-logic';
import {
  jsonDiffEngine,
  type JsonDiffResult,
} from '@/engine/engines/json-diff-engine';
import {
  DEFAULT_LEFT,
  DEFAULT_RIGHT,
  type DiffViewMode,
} from '@/lib/json-diff-aligned-logic';

export function useJsonDiffState(isFr: boolean) {
  const [inputLeft, setInputLeft] = useState<string>(DEFAULT_LEFT);
  const [inputRight, setInputRight] = useState<string>(DEFAULT_RIGHT);

  const [editorHeight, setEditorHeight] = useState<number>(540);

  const hasInputs = Boolean(inputLeft.trim() || inputRight.trim());
  const hasBothInputs = Boolean(inputLeft.trim() && inputRight.trim());

  const [viewMode, setViewMode] = useState<DiffViewMode>('split');
  const [normalizeKeys, setNormalizeKeys] = useState(true);
  const [filterOnlyDiffs, setFilterOnlyDiffs] = useState(false);
  const [wordWrap, setWordWrap] = useState(true);

  // Détection de réparabilité automatique intelligente
  const canRepairLeft = useMemo(() => canRepairJsonString(inputLeft), [inputLeft]);
  const canRepairRight = useMemo(() => canRepairJsonString(inputRight), [inputRight]);

  // Exécution synchrone et réactive via l'Engine
  const diffResult = useMemo<JsonDiffResult>(() => {
    return jsonDiffEngine.executeSync(
      { left: inputLeft, right: inputRight, isFr },
      { normalizeKeys, filterOnlyDiffs }
    );
  }, [inputLeft, inputRight, isFr, normalizeKeys, filterOnlyDiffs]);

  const {
    parseLeft,
    parseRight,
    deltas,
    metrics,
    alignedLines,
    unifiedLines,
  } = diffResult;

  const handleSwap = () => {
    const temp = inputLeft;
    setInputLeft(inputRight);
    setInputRight(temp);
    toast.success(isFr ? 'Versions inversées' : 'Versions swapped');
    trackToolUsed('json-diff', 'swap');
  };

  const handleClear = () => {
    setInputLeft('');
    setInputRight('');
    toast.info(isFr ? 'Atelier vidé' : 'Workspace cleared');
  };

  const handleLoadSample = () => {
    setInputLeft(DEFAULT_LEFT);
    setInputRight(DEFAULT_RIGHT);
    toast.success(isFr ? 'Exemple de comparaison chargé' : 'Comparison sample loaded');
  };

  const handleAutoRepairA = () => {
    const { repaired, modified } = autoRepairJsonString(inputLeft);
    if (modified) {
      setInputLeft(repaired);
      toast.success(isFr ? 'JSON original réparé avec succès' : 'Original JSON repaired successfully');
    } else {
      toast.info(isFr ? 'Aucune anomalie courante détectée' : 'No common anomalies detected');
    }
  };

  const handleAutoRepairB = () => {
    const { repaired, modified } = autoRepairJsonString(inputRight);
    if (modified) {
      setInputRight(repaired);
      toast.success(isFr ? 'JSON modifié réparé avec succès' : 'Modified JSON repaired successfully');
    } else {
      toast.info(isFr ? 'Aucune anomalie courante détectée' : 'No common anomalies detected');
    }
  };

  const getDiffSummary = () => {
    if (deltas.length === 0) {
      return isFr ? 'Les deux JSONs sont strictement identiques.' : 'Both JSON payloads are strictly identical.';
    }
    const lines = deltas.map((d) => {
      if (d.type === 'add')
        return isFr
          ? `+ [AJOUTÉ] ${d.path} = ${JSON.stringify(d.newValue)}`
          : `+ [ADDED] ${d.path} = ${JSON.stringify(d.newValue)}`;
      if (d.type === 'remove')
        return isFr
          ? `- [SUPPRIMÉ] ${d.path} (était ${JSON.stringify(d.oldValue)})`
          : `- [REMOVED] ${d.path} (was ${JSON.stringify(d.oldValue)})`;
      return isFr
        ? `~ [MODIFIÉ] ${d.path} : ${JSON.stringify(d.oldValue)} ➔ ${JSON.stringify(d.newValue)}`
        : `~ [MODIFIED] ${d.path} : ${JSON.stringify(d.oldValue)} ➔ ${JSON.stringify(d.newValue)}`;
    });
    return (
      (isFr
        ? `Diff JSON (${metrics.added} ajouts, ${metrics.removed} suppressions, ${metrics.modified} modifications) :\n\n`
        : `JSON Diff (${metrics.added} additions, ${metrics.removed} deletions, ${metrics.modified} modifications):\n\n`) +
      lines.join('\n')
    );
  };

  const handleFileUploadA = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === 'string') {
        setInputLeft(text);
        toast.success(isFr ? `Fichier « ${file.name} » chargé` : `File "${file.name}" loaded`);
      }
    };
    reader.readAsText(file);
  };

  const handleFileUploadB = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === 'string') {
        setInputRight(text);
        toast.success(isFr ? `Fichier « ${file.name} » chargé` : `File "${file.name}" loaded`);
      }
    };
    reader.readAsText(file);
  };

  return {
    inputLeft,
    setInputLeft,
    inputRight,
    setInputRight,
    editorHeight,
    setEditorHeight,
    hasInputs,
    hasBothInputs,
    viewMode,
    setViewMode,
    normalizeKeys,
    setNormalizeKeys,
    filterOnlyDiffs,
    setFilterOnlyDiffs,
    wordWrap,
    setWordWrap,
    parseLeft,
    parseRight,
    deltas,
    metrics,
    alignedLines,
    unifiedLines,
    handleSwap,
    handleClear,
    handleLoadSample,
    handleAutoRepairA,
    handleAutoRepairB,
    canRepairLeft,
    canRepairRight,
    getDiffSummary,
    handleFileUploadA,
    handleFileUploadB,
  };
}
