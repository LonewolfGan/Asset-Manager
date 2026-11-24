import { useState, useCallback, useEffect, useRef } from 'react';
import { csvViewerEngine } from '@/engine/engines/csv-viewer-engine';
import { trackToolUsed, trackToolError } from '@/lib/analytics';
import { consumeHandoffFile, consumeHandoffText } from '@/lib/file-handoff';
import { SAMPLE_CSV_FR, SAMPLE_CSV_EN } from '@/lib/csv-viewer-samples';

export interface UseCsvViewerStateOptions {
  isFr: boolean;
  onResetView?: () => void;
}

export function useCsvViewerState({
  isFr,
  onResetView,
}: UseCsvViewerStateOptions) {
  const onResetViewRef = useRef(onResetView);
  useEffect(() => {
    onResetViewRef.current = onResetView;
  }, [onResetView]);

  const [inputMode, setInputMode] = useState<'file' | 'paste'>('file');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [documentName, setDocumentName] = useState<string>(isFr ? 'donnees' : 'data');
  const [fileSize, setFileSize] = useState<string | null>(null);
  const [fileSizeBytes, setFileSizeBytes] = useState<number>(0);
  const [isExcel, setIsExcel] = useState<boolean>(false);
  const [detectedDelimiter, setDetectedDelimiter] = useState<string>(',');
  const [isReady, setIsReady] = useState<boolean>(false);

  const [rawText, setRawText] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const parseCsvString = useCallback(
    (content: string, fileName = isFr ? 'donnees.csv' : 'data.csv', sizeStr?: string) => {
      setError(null);
      try {
        const res = csvViewerEngine.executeSync(
          { content, filename: fileName },
          { isFr }
        );
        setHeaders(res.headers);
        setRows(res.rows);
        setDocumentName(res.documentName);
        setFileSize(sizeStr ?? res.fileSizeFormatted);
        setFileSizeBytes(res.fileSizeBytes);
        setIsExcel(res.isExcel);
        setDetectedDelimiter(res.detectedDelimiter);
        setIsReady(true);
        onResetViewRef.current?.();
        trackToolUsed('csv-viewer', 'documents');
      } catch (err) {
        trackToolError('csv-viewer', 'parse-error');
        setError(
          err instanceof Error
            ? err.message
            : isFr
            ? 'Erreur de lecture du fichier CSV.'
            : 'Error reading CSV file.'
        );
      }
    },
    [isFr]
  );

  const processUploadedFile = useCallback(
    (file: File) => {
      const lowerName = file.name.toLowerCase();
      const isExcelFile =
        lowerName.endsWith('.xlsx') ||
        lowerName.endsWith('.xls') ||
        file.type.includes('spreadsheet') ||
        file.type.includes('excel');

      if (isExcelFile) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const buffer = e.target?.result as ArrayBuffer;
            const res = csvViewerEngine.executeSync(
              { buffer, filename: file.name },
              { isFr }
            );
            setHeaders(res.headers);
            setRows(res.rows);
            setDocumentName(res.documentName);
            setFileSize(res.fileSizeFormatted);
            setFileSizeBytes(res.fileSizeBytes);
            setIsExcel(res.isExcel);
            setDetectedDelimiter(res.detectedDelimiter);
            setIsReady(true);
            onResetViewRef.current?.();
            trackToolUsed('csv-viewer', 'documents');
          } catch (err) {
            trackToolError('csv-viewer', 'parse-error');
            setError(
              err instanceof Error
                ? err.message
                : isFr
                ? 'Impossible de lire ce fichier Excel.'
                : 'Unable to read this Excel file.'
            );
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        const applyText = (text: string) => {
          parseCsvString(text, file.name);
        };

        if (typeof file.text === 'function') {
          file
            .text()
            .then(applyText)
            .catch((err) => {
              setError(
                err instanceof Error
                  ? err.message
                  : isFr
                  ? 'Impossible de lire ce fichier CSV.'
                  : 'Unable to read this CSV file.'
              );
            });
        } else {
          const reader = new FileReader();
          reader.onload = (e) => applyText((e.target?.result as string) || '');
          reader.readAsText(file);
        }
      }
    },
    [isFr, parseCsvString]
  );

  const hasConsumedHandoffRef = useRef(false);
  useEffect(() => {
    if (hasConsumedHandoffRef.current) return;
    hasConsumedHandoffRef.current = true;

    const stagedFile = consumeHandoffFile();
    if (stagedFile) {
      processUploadedFile(stagedFile);
      return;
    }
    const stagedText = consumeHandoffText();
    if (stagedText) {
      parseCsvString(stagedText, isFr ? 'presse_papier.csv' : 'clipboard.csv');
    }
  }, [isFr, parseCsvString, processUploadedFile]);

  const handleLoadSample = useCallback(() => {
    const sample = isFr ? SAMPLE_CSV_FR : SAMPLE_CSV_EN;
    const name = isFr ? 'equipe_et_performances.csv' : 'team_and_performance.csv';
    parseCsvString(sample, name, isFr ? '1.2 Ko' : '1.2 KB');
  }, [isFr, parseCsvString]);

  const handlePasteSubmit = useCallback(() => {
    if (!rawText.trim()) {
      setError(
        isFr
          ? 'Veuillez coller du texte CSV avant de visualiser.'
          : 'Please paste CSV text before viewing.'
      );
      return;
    }
    parseCsvString(rawText, isFr ? 'donnees_collees.csv' : 'pasted_data.csv');
  }, [isFr, rawText, parseCsvString]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const droppedFiles = Array.from(e.dataTransfer.files);
      if (droppedFiles.length > 0) {
        processUploadedFile(droppedFiles[0]);
      }
    },
    [processUploadedFile]
  );

  const handleReset = useCallback(() => {
    setRows([]);
    setHeaders([]);
    setRawText('');
    setError(null);
    setFileSize(null);
    setFileSizeBytes(0);
    setIsExcel(false);
    setIsReady(false);
    onResetViewRef.current?.();
  }, []);

  return {
    inputMode,
    setInputMode,
    headers,
    rows,
    documentName,
    fileSize,
    fileSizeBytes,
    isExcel,
    detectedDelimiter,
    isReady,
    rawText,
    setRawText,
    isDragging,
    error,
    processUploadedFile,
    handleLoadSample,
    handlePasteSubmit,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleReset,
  };
}
