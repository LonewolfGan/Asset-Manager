import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { trackToolUsed } from '@/lib/analytics';
import { consumeHandoffText } from '@/lib/file-handoff';
import { usePasswordHistory } from '@/hooks/use-password-history';
import {
  calculateVaultStrength,
  getTextSizeClass,
  calculateEntropyBits,
  estimateCrackTime,
  type PasswordVaultStrength,
} from '@/lib/password-generator-logic';
import {
  passwordGeneratorEngine,
  type PasswordGeneratorEngineInput,
} from '@/engine/engines/password-generator-engine';
import type { PasswordPreset } from '@/lib/password-generator-presets';

export type GeneratorMode = 'random' | 'passphrase';

export interface UsePasswordGeneratorStateOptions {
  onStopSpeaking?: () => void;
  onHandoffText?: (text: string) => void;
  isFr?: boolean;
  labels: { weak: string; fair: string; strong: string; exceptional: string };
}

export function usePasswordGeneratorState({
  onStopSpeaking,
  onHandoffText,
  isFr = false,
  labels,
}: UsePasswordGeneratorStateOptions) {
  const [mode, setMode] = useState<GeneratorMode>('random');
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  // Random Mode Settings
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [pronounceable, setPronounceable] = useState(false);

  // Passphrase Settings
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState('-');
  const [capitalizeWords, setCapitalizeWords] = useState(true);
  const [includeNumberInPassphrase, setIncludeNumberInPassphrase] = useState(true);

  const history = usePasswordHistory();
  const { pushPassword } = history;
  const [isSpinning, setIsSpinning] = useState(false);
  const spinTimerRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const text = consumeHandoffText();
    if (text) onHandoffText?.(text);
  }, [onHandoffText]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    };
  }, []);

  const buildEngineInput = useCallback((): PasswordGeneratorEngineInput => {
    return mode === 'passphrase'
      ? { mode, wordCount, separator, capitalizeWords, includeNumberInPassphrase }
      : { mode, length, uppercase, lowercase, numbers, symbols, excludeAmbiguous, pronounceable };
  }, [mode, wordCount, separator, capitalizeWords, includeNumberInPassphrase, length, uppercase, lowercase, numbers, symbols, excludeAmbiguous, pronounceable]);

  const regenerate = useCallback(async () => {
    onStopSpeaking?.();
    trackToolUsed('password-generator', 'utilities');
    setIsSpinning(true);
    if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    spinTimerRef.current = setTimeout(() => setIsSpinning(false), 300);

    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();

    try {
      const res = await passwordGeneratorEngine.execute(buildEngineInput(), {
        signal: abortControllerRef.current.signal,
        isFr,
      });
      pushPassword(res.data.password);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }
  }, [buildEngineInput, isFr, onStopSpeaking, pushPassword]);

  useEffect(() => {
    if (!hasInitializedRef.current && !history.currentPassword) {
      hasInitializedRef.current = true;
      regenerate();
    }
  }, [history.currentPassword, regenerate]);

  const applyPreset = useCallback(
    async (preset: PasswordPreset) => {
      onStopSpeaking?.();
      setActivePresetId(preset.id);

      abortControllerRef.current?.abort();
      abortControllerRef.current = new AbortController();

      if (preset.mode === 'random') {
        setMode('random');
        setLength(preset.length);
        setUppercase(preset.uppercase);
        setLowercase(preset.lowercase);
        setNumbers(preset.numbers);
        setSymbols(preset.symbols);
        setExcludeAmbiguous(preset.excludeAmbiguous);
        setPronounceable(preset.pronounceable);
      } else {
        setMode('passphrase');
        setWordCount(preset.wordCount);
        setSeparator(preset.separator);
        setCapitalizeWords(preset.capitalizeWords);
        setIncludeNumberInPassphrase(preset.includeNumberInPassphrase);
      }

      try {
        const res = await passwordGeneratorEngine.execute(
          preset,
          { signal: abortControllerRef.current.signal, isFr }
        );
        pushPassword(res.data.password);
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    },
    [isFr, onStopSpeaking, pushPassword]
  );

  // Global keyboard shortcuts: Space (regenerate), Ctrl/Cmd+Z (Undo), Ctrl+Y / Cmd+Shift+Z (Redo)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'BUTTON' ||
        target?.closest('button') ||
        target?.isContentEditable
      ) {
        return;
      }

      const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.userAgent);
      const isCmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      if (e.code === 'Space') {
        e.preventDefault();
        regenerate();
      } else if (isCmdOrCtrl && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) history.redo();
        else history.undo();
      } else if (isCmdOrCtrl && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        history.redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [history, regenerate]);

  const password = history.currentPassword;

  const strengthInfo: PasswordVaultStrength = useMemo(() => {
    return calculateVaultStrength({
      mode,
      wordCount,
      uppercase,
      lowercase,
      numbers,
      symbols,
      length,
      labels,
    });
  }, [mode, wordCount, uppercase, lowercase, numbers, symbols, length, labels]);

  const textSizeClass = useMemo(() => getTextSizeClass(password.length), [password.length]);
  const entropyBits = useMemo(() => calculateEntropyBits(password), [password]);
  const crackTime = useMemo(() => estimateCrackTime(entropyBits, isFr), [entropyBits, isFr]);

  const createSetter = <T>(setter: React.Dispatch<React.SetStateAction<T>>) => (val: T) => {
    setActivePresetId(null);
    setter(val);
  };

  return {
    mode,
    setMode: createSetter(setMode),
    activePresetId,
    applyPreset,
    length,
    setLength: createSetter(setLength),
    uppercase,
    setUppercase: createSetter(setUppercase),
    lowercase,
    setLowercase: createSetter(setLowercase),
    numbers,
    setNumbers: createSetter(setNumbers),
    symbols,
    setSymbols: createSetter(setSymbols),
    excludeAmbiguous,
    setExcludeAmbiguous: createSetter(setExcludeAmbiguous),
    pronounceable,
    setPronounceable: createSetter(setPronounceable),
    wordCount,
    setWordCount: createSetter(setWordCount),
    separator,
    setSeparator: createSetter(setSeparator),
    capitalizeWords,
    setCapitalizeWords: createSetter(setCapitalizeWords),
    includeNumberInPassphrase,
    setIncludeNumberInPassphrase: createSetter(setIncludeNumberInPassphrase),
    password,
    isSpinning,
    regenerate,
    undo: history.undo,
    redo: history.redo,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    historyList: history.historyList,
    strengthInfo,
    textSizeClass,
    entropyBits,
    crackTime,
  };
}
