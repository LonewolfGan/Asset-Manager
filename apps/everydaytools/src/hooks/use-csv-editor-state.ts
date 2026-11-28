import { useState, useCallback, useEffect, useRef } from 'react';
import { trackToolUsed } from '@/lib/analytics';
import { consumeHandoffFile, consumeHandoffText } from '@/lib/file-handoff';
import { downloadBlob } from '@/lib/download';
import { csvEditorEngine } from '@/engine/engines/csv-editor-engine';
import { useCsvHistory } from './use-csv-history';
import { useCsvTableState } from './use-csv-table-state';

export interface UseCsvEditorStateReturn {
  table: ReturnType<typeof useCsvTableState>;
  history: ReturnType<typeof useCsvHistory>;
  isDragging: boolean;
  showExportMenu: boolean;
  setShowExportMenu: (show: boolean) => void;
  isNextActionOpen: boolean;
  setIsNextActionOpen: (open: boolean) => void;
  exportResult: {
    blob: Blob;
    filename: string;
    formatType: 'csv' | 'xlsx';
  } | null;
  handleDragOver: (e: React.DragEvent) => void;
  handleDragLeave: () => void;
  handleDrop: (e: React.DragEvent) => void;
  processUploadedFile: (file: File) => void;
  handleReset: () => void;
  handleExportCsv: (delimiter?: string) => void;
  handleExportExcel: () => void;
}

export function useCsvEditorState(isFr: boolean): UseCsvEditorStateReturn {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showExportMenu, setShowExportMenu] = useState<boolean>(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [exportResult, setExportResult] = useState<{
    blob: Blob;
    filename: string;
    formatType: 'csv' | 'xlsx';
  } | null>(null);

  const saveSnapshotRef = useRef<() => void>(() => {});
  const triggerUndoToastRef = useRef<(msg: string) => void>(() => {});
  const nextActionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const table = useCsvTableState({
    isFr,
    onBeforeMutation: () => saveSnapshotRef.current(),
    onUndoToast: (msg) => triggerUndoToastRef.current(msg),
  });

  const history = useCsvHistory({
    headers: table.headers,
    rows: table.rows,
    documentName: table.documentName,
    setHeaders: table.setHeaders,
    setRows: table.setRows,
    setDocumentName: table.setDocumentName,
    isFr,
  });

  saveSnapshotRef.current = history.saveSnapshot;
  triggerUndoToastRef.current = history.triggerUndoToast;

  useEffect(() => {
    return () => {
      if (nextActionTimerRef.current) clearTimeout(nextActionTimerRef.current);
    };
  }, []);

  const processUploadedFile = useCallback(
    async (file: File) => {
      const lower = file.name.toLowerCase();
      const isExcel =
        lower.endsWith('.xlsx') ||
        lower.endsWith('.xls') ||
        file.type.includes('spreadsheet') ||
        file.type.includes('excel');

      const cleanBaseName = file.name.replace(/\.[^/.]+$/, '');
      table.setDocumentName(cleanBaseName || (isFr ? 'tableau' : 'table'));

      try {
        if (isExcel) {
          const buffer =
            typeof file.arrayBuffer === 'function'
              ? await file.arrayBuffer()
              : await new Promise<ArrayBuffer>((res, rej) => {
                  const r = new FileReader();
                  r.onload = () => res(r.result as ArrayBuffer);
                  r.onerror = rej;
                  r.readAsArrayBuffer(file);
                });

          const result = csvEditorEngine.executeSync(
            { buffer, filename: file.name },
            { isFr }
          );
          table.setHeaders(result.headers);
          table.setRows(result.rows);
          table.setIsReady(true);
          table.setError(null);
          trackToolUsed('csv-editor', 'excel');
        } else {
          const content =
            typeof file.text === 'function'
              ? await file.text()
              : await new Promise<string>((res, rej) => {
                  const r = new FileReader();
                  r.onload = () => res(r.result as string);
                  r.onerror = rej;
                  r.readAsText(file);
                });

          const result = csvEditorEngine.executeSync(
            { content, filename: file.name },
            { isFr }
          );
          table.setHeaders(result.headers);
          table.setRows(result.rows);
          table.setIsReady(true);
          table.setError(null);
          trackToolUsed('csv-editor', lower.endsWith('.tsv') ? 'tsv' : 'csv');
        }
      } catch (err) {
        table.setError(
          err instanceof Error
            ? isExcel
              ? err.message
              : `Erreur d’analyse du CSV : ${err.message}`
            : isFr
            ? 'Impossible de lire ce fichier.'
            : 'Unable to read this file.'
        );
      }
    },
    [isFr, table]
  );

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

  const hasConsumedHandoffRef = useRef(false);
  useEffect(() => {
    if (hasConsumedHandoffRef.current) return;
    hasConsumedHandoffRef.current = true;

    const staged = consumeHandoffFile();
    if (staged) {
      processUploadedFile(staged);
      return;
    }

    const stagedText = consumeHandoffText();
    if (stagedText && stagedText.trim()) {
      try {
        const res = csvEditorEngine.executeSync(
          { content: stagedText, filename: isFr ? 'tableau.csv' : 'table.csv' },
          { isFr }
        );
        table.setHeaders(res.headers);
        table.setRows(res.rows);
        table.setIsReady(true);
        table.setError(null);
        trackToolUsed('csv-editor', 'pasted');
      } catch (err) {
        table.setError(
          err instanceof Error
            ? err.message
            : isFr
            ? 'Le texte tabulaire ne contient aucune donnée valide.'
            : 'Tabular text contains no valid data.'
        );
      }
    }
  }, [processUploadedFile, isFr, table]);

  const handleReset = useCallback(() => {
    table.resetTable();
    history.clearHistory();
    setShowExportMenu(false);
  }, [table, history]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (e.key === 'Escape') {
        if (showExportMenu) {
          setShowExportMenu(false);
          return;
        }
        if (table.searchQuery) {
          table.setSearchQuery('');
          return;
        }
        if (!isInput && table.isReady) {
          if (
            table.rows.length === 0 ||
            window.confirm(
              isFr
                ? 'Quitter ce tableau et revenir à l’accueil ?'
                : 'Leave this table and return to home?'
            )
          ) {
            handleReset();
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    table.isReady,
    table.searchQuery,
    table.rows.length,
    showExportMenu,
    handleReset,
    isFr,
    table,
  ]);

  const queueNextActionModal = useCallback(() => {
    if (nextActionTimerRef.current) clearTimeout(nextActionTimerRef.current);
    nextActionTimerRef.current = setTimeout(() => {
      setIsNextActionOpen(true);
    }, 450);
  }, []);

  const handleExportCsv = (delimiter: string = ',') => {
    const blob = csvEditorEngine.exportBlob(table.headers, table.rows, 'csv', delimiter);
    const filename = `${table.documentName || (isFr ? 'donnees' : 'data')}.csv`;
    downloadBlob(blob, filename);
    setShowExportMenu(false);
    setExportResult({ blob, filename, formatType: 'csv' });
    queueNextActionModal();
  };

  const handleExportExcel = () => {
    const blob = csvEditorEngine.exportBlob(table.headers, table.rows, 'xlsx');
    const filename = `${table.documentName || (isFr ? 'donnees' : 'data')}.xlsx`;
    downloadBlob(blob, filename);
    setShowExportMenu(false);
    setExportResult({ blob, filename, formatType: 'xlsx' });
    queueNextActionModal();
  };

  return {
    table,
    history,
    isDragging,
    showExportMenu,
    setShowExportMenu,
    isNextActionOpen,
    setIsNextActionOpen,
    exportResult,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    processUploadedFile,
    handleReset,
    handleExportCsv,
    handleExportExcel,
  };
}
