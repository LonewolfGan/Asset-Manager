import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { trackToolUsed } from '@/lib/analytics';
import { consumeHandoffText, consumeHandoffFile } from '@/lib/file-handoff';
import {
  analyzeText,
  SAMPLE_AI_TEXT_FR,
  SAMPLE_AI_TEXT_EN,
  cleanErrorMessage,
  validateScrubberInput,
  type TextAnalysis,
} from '@/lib/ai-scrubber-logic';
import { downloadCleanedTextFile } from '@/lib/ai-scrubber-export-logic';
import { aiTextScrubberEngine } from '@/engine/engines/ai-text-scrubber-engine';

export function useAiScrubberState(isFr: boolean) {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [undoStack, setUndoStack] = useState<Array<{ input: string; output: string }>>([]);
  const [activeFile, setActiveFile] = useState<{ name: string; size: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Option toggles
  const [optInvisibles, setOptInvisibles] = useState(true);
  const [optEmDashes, setOptEmDashes] = useState(true);
  const [optStylistic, setOptStylistic] = useState(true);
  const [optSymbols, setOptSymbols] = useState(true);
  const [optWhitespace, setOptWhitespace] = useState(true);

  const [wordWrap, setWordWrap] = useState(true);
  const [editorHeight, setEditorHeight] = useState(480);
  // Auto-consume handoff file or text from previous workflow step (React 19 StrictMode guarded)
  const hasConsumedHandoffRef = useRef(false);
  useEffect(() => {
    if (hasConsumedHandoffRef.current) return;
    hasConsumedHandoffRef.current = true;
    const stagedFile = consumeHandoffFile();
    if (stagedFile) {
      const validation = validateScrubberInput(stagedFile, isFr);
      if (validation.isValid) {
        stagedFile.text().then((content) => {
          setInputText(content);
          setOutputText('');
        }).catch(() => {});
      }
      return;
    }
    const stagedText = consumeHandoffText();
    if (stagedText) {
      setInputText(stagedText);
      setOutputText('');
    }
  }, [isFr]);

  const analysis: TextAnalysis = useMemo(() => analyzeText(inputText), [inputText]);
  const hasActiveOptions = optInvisibles || optEmDashes || optStylistic || optSymbols || optWhitespace;

  const handleClear = useCallback(() => {
    if (!inputText && !outputText) return;
    setUndoStack((prev) => [...prev, { input: inputText, output: outputText }].slice(-20));
    setInputText('');
    setOutputText('');
    setActiveFile(null);
    toast.info(isFr ? 'Texte effacé.' : 'Text cleared.');
  }, [inputText, outputText, isFr]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setInputText(last.input);
    setOutputText(last.output);
    toast.info(isFr ? 'Action annulée.' : 'Action undone.');
  }, [undoStack, isFr]);

  const handleScrub = useCallback(async () => {
    const validation = validateScrubberInput(inputText, isFr);
    if (!validation.isValid) {
      toast.error(validation.error);
      return;
    }
    if (!hasActiveOptions) {
      toast.info(isFr ? 'Veuillez activer au moins une option de nettoyage.' : 'Please enable at least one cleaning option.');
      return;
    }

    setUndoStack((prev) => [...prev, { input: inputText, output: outputText }].slice(-20));
    setIsProcessing(true);

    try {
      const result = await aiTextScrubberEngine.execute(inputText, {
        invisibles: optInvisibles,
        emDashes: optEmDashes,
        stylistic: optStylistic,
        symbols: optSymbols,
        whitespace: optWhitespace,
      });

      setOutputText(result.data.cleanedText);
      trackToolUsed('ai-text-scrubber', 'utilities');
      toast.success(
        isFr
          ? `Texte épuré avec succès (${result.data.totalModified} anomalie(s) IA traitée(s)).`
          : `Text scrubbed successfully (${result.data.totalModified} AI pattern(s) sanitized).`
      );
    } catch (err) {
      toast.error(cleanErrorMessage(err, isFr));
    } finally {
      setIsProcessing(false);
    }
  }, [inputText, outputText, hasActiveOptions, optInvisibles, optEmDashes, optStylistic, optSymbols, optWhitespace, isFr]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        void handleScrub();
      } else if (e.key === 'Escape' && (inputText || outputText)) {
        handleClear();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleScrub, handleClear, inputText, outputText]);

  const handleLoadSample = useCallback(() => {
    setUndoStack((prev) => [...prev, { input: inputText, output: outputText }].slice(-20));
    setInputText(isFr ? SAMPLE_AI_TEXT_FR : SAMPLE_AI_TEXT_EN);
    setOutputText('');
    toast.info(isFr ? 'Exemple de texte avec filigranes, tirets et clichés IA chargé.' : 'Sample AI text loaded.');
  }, [inputText, outputText, isFr]);

  const handleDownload = useCallback(() => {
    if (!outputText) return;
    downloadCleanedTextFile(outputText, 'scrubbed_text.txt');
    toast.success(isFr ? 'Fichier téléchargé : scrubbed_text.txt' : 'Downloaded scrubbed_text.txt');
  }, [outputText, isFr]);

  const handleApplyToInput = useCallback(() => {
    if (!outputText) return;
    setUndoStack((prev) => [...prev, { input: inputText, output: outputText }].slice(-20));
    setInputText(outputText);
    setOutputText('');
    toast.success(isFr ? 'Texte épuré transféré dans la source.' : 'Cleaned text moved to source.');
  }, [inputText, outputText, isFr]);

  // Unified file reader
  const processFile = useCallback(
    (file: File) => {
      setIsDragging(false);
      const validation = validateScrubberInput(file, isFr);
      if (!validation.isValid) {
        toast.error(validation.error);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result;
        if (typeof content === 'string') {
          setUndoStack((prev) => [...prev, { input: inputText, output: outputText }].slice(-20));
          setInputText(content);
          setOutputText('');
          setActiveFile({ name: file.name, size: file.size });
          toast.success(
            isFr
              ? `Fichier « ${file.name} » chargé.`
              : `Loaded file "${file.name}".`
          );
        }
      };
      reader.onerror = () => {
        toast.error(isFr ? 'Erreur de lecture du fichier.' : 'Error reading file.');
      };
      reader.readAsText(file);
    },
    [inputText, outputText, isFr]
  );

  const handleFileSelect = useCallback(
    (file: File) => {
      processFile(file);
    },
    [processFile]
  );

  const handleRemoveFile = useCallback(() => {
    setUndoStack((prev) => [...prev, { input: inputText, output: outputText }].slice(-20));
    setActiveFile(null);
    setInputText('');
    setOutputText('');
    toast.info(isFr ? 'Fichier retiré.' : 'File removed.');
  }, [inputText, outputText, isFr]);

  const handleFileDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        processFile(e.dataTransfer.files[0]);
      }
    },
    [processFile]
  );

  const hasContent = Boolean(inputText.trim());
  const hasResult = Boolean(outputText.trim());
  const totalAnomalies =
    analysis.invisiblesCount + analysis.emDashesCount + analysis.stylisticCount + analysis.symbolsCount;

  return {
    inputText,
    setInputText,
    outputText,
    setOutputText,
    undoStack,
    activeFile,
    isProcessing,
    optInvisibles,
    setOptInvisibles,
    optEmDashes,
    setOptEmDashes,
    optStylistic,
    setOptStylistic,
    optSymbols,
    setOptSymbols,
    optWhitespace,
    setOptWhitespace,
    wordWrap,
    setWordWrap,
    editorHeight,
    setEditorHeight,
    isDragging,
    setIsDragging,
    analysis,
    hasContent,
    hasResult,
    hasAnomalies: totalAnomalies > 0,
    hasActiveOptions,
    totalAnomalies,
    handleScrub,
    handleLoadSample,
    handleDownload,
    handleApplyToInput,
    handleClear,
    handleUndo,
    handleFileSelect,
    handleRemoveFile,
    handleFileDrop,
  };
}

export type AiScrubberStateReturn = ReturnType<typeof useAiScrubberState>;
export type AiScrubberWorkflow = AiScrubberStateReturn;
