import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { trackToolUsed, trackToolError } from '@/lib/analytics';
import {
  ChecksumAlgo,
  findMatchingAlgo,
  buildSingleChecksumFile,
  buildChecksumReportText,
  downloadTextFile,
  validateChecksumFile,
  cleanErrorMessage,
} from '@/lib/checksum-logic';
import { consumeHandoffFile, consumeHandoffText } from '@/lib/file-handoff';
import { checksumEngine } from '@/engine/engines/checksum-engine';

export function useChecksumState(isFr: boolean) {
  const [file, setFile] = useState<File | null>(null);
  const [hashes, setHashes] = useState<Record<ChecksumAlgo, string> | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Verification state
  const [expectedHash, setExpectedHash] = useState('');
  const [copiedAll, setCopiedAll] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const computeHashes = useCallback(
    async (f: File) => {
      // Abort previous in-flight computation if any
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const ac = new AbortController();
      abortControllerRef.current = ac;

      const validation = validateChecksumFile(f, isFr);
      if (!validation.isValid) {
        setError(validation.error ?? (isFr ? 'Fichier invalide.' : 'Invalid file.'));
        setFile(null);
        setHashes(null);
        return;
      }

      setFile(f);
      setIsProcessing(true);
      setError(null);
      setHashes(null);
      trackToolUsed('checksum', 'privacy');

      try {
        const result = await checksumEngine.execute(f, { isFr, signal: ac.signal });
        if (!ac.signal.aborted) {
          setHashes(result.data.hashes);
        }
      } catch (err) {
        if (ac.signal.aborted) return;
        trackToolError('checksum', 'general-error');
        setError(cleanErrorMessage(err, isFr));
      } finally {
        if (!ac.signal.aborted) {
          setIsProcessing(false);
        }
      }
    },
    [isFr]
  );

  const handleFileSelected = useCallback(
    (f: File) => {
      return computeHashes(f);
    },
    [computeHashes]
  );

  const handleReset = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setFile(null);
    setHashes(null);
    setExpectedHash('');
    setError(null);
    setIsProcessing(false);
    setCopiedAll(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'Escape' &&
        file &&
        !isProcessing &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        handleReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [file, isProcessing, handleReset]);

  // React 19 handoff consumption
  const hasConsumedRef = useRef(false);
  useEffect(() => {
    if (hasConsumedRef.current) return;
    hasConsumedRef.current = true;

    const handoffText = consumeHandoffText();
    if (handoffText) {
      setExpectedHash(handoffText.trim());
    }
    const handoffFile = consumeHandoffFile();
    if (handoffFile) {
      handleFileSelected(handoffFile);
    }
  }, [handleFileSelected]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      handleFileSelected(droppedFile);
    }
  };

  // Download standard UNIX .sha256 file
  const handleDownloadSha256 = () => {
    if (!file || !hashes?.['SHA-256']) return;
    const content = buildSingleChecksumFile(hashes['SHA-256'], file.name);
    downloadTextFile(content, `${file.name}.sha256`);
  };

  // Download standard MD5 file
  const handleDownloadMd5 = () => {
    if (!file || !hashes?.['MD5']) return;
    const content = buildSingleChecksumFile(hashes['MD5'], file.name);
    downloadTextFile(content, `${file.name}.md5`);
  };

  // Download comprehensive verification report
  const handleDownloadReport = () => {
    if (!file || !hashes) return;
    const content = buildChecksumReportText(file.name, file.size, hashes, isFr);
    downloadTextFile(content, `${file.name}.checksums.txt`);
  };

  // Copy all hashes formatted to clipboard
  const handleCopyAll = () => {
    if (!hashes) return;
    const text = `SHA-256: ${hashes['SHA-256']}\nSHA-512: ${hashes['SHA-512']}\nMD5: ${hashes['MD5']}\nSHA-1: ${hashes['SHA-1']}\nSHA-384: ${hashes['SHA-384']}`;
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedAll(true);
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = setTimeout(() => setCopiedAll(false), 2000);
  };

  // Verification matching logic
  const normalizedExpected = expectedHash.trim().toLowerCase();
  const matchedAlgo = useMemo(() => {
    return findMatchingAlgo(expectedHash, hashes);
  }, [expectedHash, hashes]);

  const isInvalidMatch = Boolean(normalizedExpected.length >= 8 && !matchedAlgo);

  return {
    file,
    hashes,
    isProcessing,
    error,
    setError,
    isDragging,
    expectedHash,
    setExpectedHash,
    copiedAll,
    normalizedExpected,
    matchedAlgo,
    isInvalidMatch,
    handleFileSelected,
    handleReset,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDownloadSha256,
    handleDownloadMd5,
    handleDownloadReport,
    handleCopyAll,
  };
}

export type ChecksumStateReturn = ReturnType<typeof useChecksumState>;
export type ChecksumWorkflow = ChecksumStateReturn;
