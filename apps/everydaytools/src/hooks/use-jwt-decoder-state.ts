import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { trackToolUsed } from '@/lib/analytics';
import { consumeHandoffFile, consumeHandoffText } from '@/lib/file-handoff';
import {
  cleanJwtToken,
  DecodedJwt,
} from '@/lib/jwt-logic';
import {
  getJwtByteSize,
  buildJwtExportPayload,
  triggerJwtDownload,
  JwtExportMode,
} from '@/lib/jwt-export-logic';
import {
  jwtDecoderEngine,
  type VerificationState,
} from '@/engine/engines/jwt-decoder-engine';

export type { VerificationState };

export function useJwtDecoderState(isFr: boolean) {
  const [tokenInput, setTokenInput] = useState<string>('');
  const [secretKey, setSecretKey] = useState<string>('');
  const [isBase64Secret, setIsBase64Secret] = useState<boolean>(false);
  const [showSecret, setShowSecret] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [wordWrap, setWordWrap] = useState<boolean>(true);

  // Undo history stack (up to 25 entries)
  const [history, setHistory] = useState<string[]>([]);
  const lastHistoryPushRef = useRef<number>(0);

  // Verification state & Decoded state
  const [verificationResult, setVerificationResult] = useState<VerificationState>({
    status: 'idle',
  });
  const [decodedState, setDecodedState] = useState<DecodedJwt>(() => ({
    valid: false,
    error: isFr
      ? 'Veuillez saisir ou coller un jeton JWT'
      : 'Please enter or paste a JWT token',
  }));

  // Synchronous or asynchronous engine calculation
  useEffect(() => {
    let isCancelled = false;
    const controller = new AbortController();

    jwtDecoderEngine
      .execute(
        {
          token: tokenInput,
          secret: secretKey,
          isBase64Secret,
        },
        {
          isFr,
          signal: controller.signal,
        }
      )
      .then((res) => {
        if (isCancelled) return;
        setDecodedState(res.data.decoded);
        setVerificationResult(res.data.verification);
      })
      .catch((err) => {
        if (isCancelled) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setVerificationResult({
          status: 'invalid',
          message: err instanceof Error ? err.message : String(err),
        });
      });

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [tokenInput, secretKey, isBase64Secret, isFr]);

  // Update token with history tracking and throttling
  const handleUpdateToken = useCallback((newVal: string) => {
    const now = Date.now();
    if (now - lastHistoryPushRef.current > 1000) {
      setHistory((prev) => [...prev.slice(-25), tokenInput]);
      lastHistoryPushRef.current = now;
    }
    setTokenInput(newVal);
  }, [tokenInput]);

  // Undo action
  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setTokenInput(last);
    toast.info(isFr ? 'Action annulée' : 'Action undone');
  }, [history, isFr]);

  // Global Ctrl+Z keyboard shortcut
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

  // Clean 'Bearer ' prefix and whitespace
  const handleCleanToken = useCallback(() => {
    const cleaned = cleanJwtToken(tokenInput);
    if (cleaned !== tokenInput) {
      setHistory((prev) => [...prev.slice(-25), tokenInput]);
      lastHistoryPushRef.current = 0;
      setTokenInput(cleaned);
      toast.success(isFr ? 'Jeton nettoyé' : 'Token cleaned');
    } else {
      toast.info(isFr ? 'Jeton déjà normalisé' : 'Token already normalized');
    }
  }, [tokenInput, isFr]);

  // Reset workspace
  const handleClear = useCallback(() => {
    setHistory((prev) => [...prev.slice(-25), tokenInput]);
    lastHistoryPushRef.current = 0;
    setTokenInput('');
    setSecretKey('');
    setVerificationResult({ status: 'idle' });
    toast.info(isFr ? 'Atelier réinitialisé' : 'Workspace reset');
  }, [tokenInput, isFr]);

  // File upload reader (.jwt or .txt)
  const handleFileUpload = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        setHistory((prev) => [...prev.slice(-25), tokenInput]);
        lastHistoryPushRef.current = 0;
        setTokenInput(cleanJwtToken(content));
        toast.success(isFr ? `Fichier ${file.name} chargé` : `File ${file.name} loaded`);
      }
    };
    reader.readAsText(file);
  }, [tokenInput, isFr]);

  // Inter-tool handoff consumption
  useEffect(() => {
    const handoff = consumeHandoffFile();
    if (handoff) {
      handleFileUpload(handoff);
    } else {
      const textHandoff = consumeHandoffText();
      if (textHandoff) {
        setHistory((prev) => [...prev.slice(-25), tokenInput]);
        lastHistoryPushRef.current = 0;
        setTokenInput(cleanJwtToken(textHandoff));
      }
    }
  }, [handleFileUpload]);

  // File downloads
  const handleDownload = useCallback((mode: JwtExportMode | 'token') => {
    if (mode === 'token') {
      const cleaned = cleanJwtToken(tokenInput);
      triggerJwtDownload(cleaned, 'token.jwt', 'text/plain');
      toast.success(isFr ? 'token.jwt téléchargé' : 'token.jwt downloaded');
    } else {
      const content = buildJwtExportPayload(decodedState, mode);
      const filename = mode === 'full' ? 'jwt-decoded.json' : `jwt-${mode}.json`;
      triggerJwtDownload(content, filename, 'application/json');
      toast.success(isFr ? `${filename} téléchargé` : `${filename} downloaded`);
    }
    trackToolUsed('jwt-decoder', 'download');
  }, [tokenInput, decodedState, isFr]);

  const stats = useMemo(() => getJwtByteSize(tokenInput), [tokenInput]);
  const hasToken = tokenInput.trim().length > 0;

  return {
    tokenInput,
    secretKey,
    setSecretKey,
    isBase64Secret,
    setIsBase64Secret,
    showSecret,
    setShowSecret,
    isDragging,
    setIsDragging,
    history,
    verificationResult,
    decoded: decodedState,
    hasToken,
    stats,
    handleUpdateToken,
    handleUndo,
    handleCleanToken,
    handleClear,
    handleFileUpload,
    handleDownload,
    wordWrap,
    setWordWrap,
  };
}
