import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { downloadBlob } from '@/lib/download';
import {
  ConversionDropzone,
  ConversionResult,
  NextActionModal,
} from '@/components/conversion';
import {
  ReorderPdfWorkbench,
  type PdfReorderWorkflow,
} from '@/components/reorder-pdf';
import { usePdfReorderState } from '@/components/reorder-pdf/use-pdf-reorder-state';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import type { ToolEngineContract, ToolExecuteOptions } from '@/engine/tool-contract';
import {
  createPdfReorderEngine,
  type PdfReorderExecuteOptions,
} from '@/engine/engines/pdf-reorder-engine';
import {
  getSourceFormat,
  getTargetFormat,
  getOriginalPageNumber,
  type PageThumb,
} from '@/lib/pdf-reorder-logic';

export default function ReorderPdf() {
  const { t, isFr } = useLocale();
  const tc = t.reorderPdf;

  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);

  const pagesRef = useRef<PageThumb[]>([]);

  const engine = useMemo<ToolEngineContract<File, PdfReorderExecuteOptions, Blob>>(
    () => ({
      id: 'reorder-pdf',
      name: 'Reorder PDF',
      execute: (file: File, options?: PdfReorderExecuteOptions) => {
        const pageNumbers =
          options?.pageNumbers ??
          pagesRef.current.map((p, idx) => getOriginalPageNumber(p, idx));
        return createPdfReorderEngine({
          isFr,
          pageNumbers,
          ...options,
        }).execute(file, options);
      },
    }),
    [isFr]
  );

  const {
    inputFile,
    result,
    isProcessing,
    error,
    handleFileSelect,
    handleExecute,
    handleReset: handleWorkflowReset,
    setError,
  } = useToolWorkflow<File, Blob>({
    engine: engine as ToolEngineContract<File, ToolExecuteOptions, Blob>,
    acceptedMimeTypes: ['application/pdf', '.pdf'],
    maxFileSizeBytes: 100 * 1024 * 1024,
    toolSlug: 'reorder-pdf',
    category: 'pdf',
    autoConsumeHandoff: true,
  });

  const handleError = useCallback(
    (msg: string) => {
      setError(msg);
    },
    [setError]
  );

  const resetThumbnailsRef = useRef<() => void>(() => {});

  const handleReset = useCallback(() => {
    handleWorkflowReset();
    resetThumbnailsRef.current();
    setIsNextActionOpen(false);
    setIsDragging(false);
  }, [handleWorkflowReset]);

  const handleSave = useCallback(async () => {
    if (!inputFile || pagesRef.current.length === 0) {
      setError(
        isFr
          ? 'Veuillez conserver au moins une page dans le document.'
          : 'Please keep at least one page in the document.'
      );
      return;
    }
    await handleExecute();
  }, [inputFile, isFr, setError, handleExecute]);

  const { workflow, resetThumbnails } = usePdfReorderState(inputFile, {
    loadFailedMessage: tc.loadFailed,
    onError: handleError,
    isSaving: isProcessing,
    onReset: handleReset,
    onSave: handleSave,
  });

  resetThumbnailsRef.current = resetThumbnails;
  pagesRef.current = workflow.pages;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && inputFile && !isProcessing && !result) {
        handleReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputFile, isProcessing, result, handleReset]);

  const handleDownload = useCallback(() => {
    if (!result?.data) return;
    downloadBlob(result.data, result.filename);
    setTimeout(() => setIsNextActionOpen(true), 450);
  }, [result]);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const dropped = e.dataTransfer.files?.[0];
      if (dropped) handleFileSelect(dropped);
    },
    [handleFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const title =
    t.tools['reorder-pdf']?.title ??
    (isFr ? 'Réorganiser les pages PDF' : 'Reorder PDF Pages');
  const description =
    t.tools['reorder-pdf']?.description ??
    (isFr
      ? 'Réorganisez, triez ou supprimez des pages de votre document PDF.'
      : 'Rearrange, sort or remove pages from your PDF.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.pdf, title]}
      title={title}
      description={description}
      seoSlug="reorder-pdf"
    >
      <ToolWorkspace noGrid>
        <div className="w-full">
          {/* Error Banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-between gap-3 text-sm w-full shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle size={18} className="shrink-0 text-red-500" />
                  <span className="font-medium">{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-xs font-mono font-semibold uppercase tracking-wider opacity-70 hover:opacity-100 transition-opacity px-2 py-1 cursor-pointer"
                >
                  {isFr ? 'Fermer' : 'Close'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {/* ─── SCÈNE 1 : DÉPÔT INITIAL HAUTE-FIDÉLITÉ ─── */}
            {!inputFile && !result && (
              <div className="w-full max-w-5xl mx-auto" key="dropzone-scene">
                <ConversionDropzone
                  sourceFormat={sourceFormat}
                  title={
                    isFr
                      ? 'Glissez-déposez votre document PDF'
                      : 'Drag & drop your PDF document'
                  }
                  description={
                    isFr
                      ? 'ou cliquez pour parcourir vos fichiers et réorganiser, trier ou supprimer vos pages.'
                      : 'or click to browse your files and reorder, sort, or remove pages.'
                  }
                  buttonLabel={
                    isFr ? 'Sélectionner un fichier PDF' : 'Select a PDF file'
                  }
                  isDragging={isDragging}
                  onFileSelected={handleFileSelect}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                />
              </div>
            )}

            {/* ─── SCÈNE 2 : L'ATELIER DE RÉORGANISATION ─── */}
            {inputFile && !result && (
              <ReorderPdfWorkbench
                isFr={isFr}
                sourceFormatIcon={sourceFormat.icon}
                workflow={workflow}
                labels={{
                  reverseOrder: tc.reverseOrder ?? '',
                  resetOrder: tc.resetOrder ?? '',
                  saving: tc.saving ?? '',
                  savePdf: tc.savePdf ?? '',
                  loadingThumbs: tc.loadingThumbs ?? '',
                }}
              />
            )}

            {/* ─── SCÈNE 3 : TÉLÉCHARGEMENT DIRECT ET RÉSULTAT ─── */}
            {result?.data && (
              <motion.div
                key="result-scene"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full max-w-4xl mx-auto"
              >
                <ConversionResult
                  targetFormat={targetFormat}
                  resultFileName={result.filename}
                  resultFileSize={result.resultSize ?? result.data.size}
                  downloadBtnLabel={
                    tc.saveReorderedPdf ??
                    (isFr
                      ? 'Télécharger le PDF réorganisé'
                      : 'Download reordered PDF')
                  }
                  resetBtnLabel={
                    tc.loadDifferent ??
                    (isFr
                      ? 'Réorganiser un autre document'
                      : 'Reorder another document')
                  }
                  onDownload={handleDownload}
                  onReset={handleReset}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>

      <NextActionModal
        toolId="reorder-pdf"
        isOpen={isNextActionOpen}
        onClose={() => setIsNextActionOpen(false)}
        resultBlob={result?.data}
        resultFilename={result?.filename}
      />
    </ToolPageLayout>
  );
}
