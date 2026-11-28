import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { formatBytes } from '@/lib/utils';
import { downloadBlob } from '@/lib/download';
import {
  ConversionDropzone,
  ConversionResult,
  NextActionModal,
} from '@/components/conversion';
import { PdfRepairWorkbench, type PdfRepairWorkflow } from '@/components/pdf-repair';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createPdfRepairEngine } from '@/engine/engines/pdf-repair-engine';
import {
  getPdfRepairSourceFormat,
  getPdfRepairTargetFormat,
} from '@/lib/pdf-repair-logic';

export default function PdfRepair() {
  const { t, isFr } = useLocale();
  const tc = t.pdfRepair;

  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const sourceFormat = useMemo(() => getPdfRepairSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getPdfRepairTargetFormat(isFr), [isFr]);

  const engine = useMemo(() => createPdfRepairEngine({ isFr }), [isFr]);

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
    engine,
    acceptedMimeTypes: ['application/pdf', '.pdf'],
    maxFileSizeBytes: 50 * 1024 * 1024,
    toolSlug: 'pdf-repair',
    category: 'pdf',
    autoConsumeHandoff: true,
  });

  const repairResult = useMemo(() => {
    if (!result?.data || !inputFile) return null;
    return {
      blob: result.data,
      filename: result.filename,
      sizeAfter: result.resultSize ?? result.data.size,
      sizeBefore: result.originalSize ?? inputFile.size,
      method: (result.metadata?.method as string) ?? 'qpdf',
    };
  }, [result, inputFile]);

  const handleReset = useCallback(() => {
    handleWorkflowReset();
    setIsNextActionOpen(false);
    setIsDragging(false);
  }, [handleWorkflowReset]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && inputFile && !isProcessing) {
        handleReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputFile, isProcessing, handleReset]);

  const handleDownload = useCallback(() => {
    if (!repairResult) return;
    downloadBlob(repairResult.blob, repairResult.filename);
    setTimeout(() => setIsNextActionOpen(true), 450);
  }, [repairResult]);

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

  const workbenchWorkflow = useMemo<PdfRepairWorkflow>(
    () => ({
      file: inputFile,
      isProcessing,
      handleReset,
      handleRepair: handleExecute,
    }),
    [inputFile, isProcessing, handleReset, handleExecute]
  );

  const title = t.tools['pdf-repair']?.title ?? (isFr ? 'Réparer un PDF' : 'Repair PDF');
  const desc =
    t.tools['pdf-repair']?.description ??
    (isFr
      ? 'Analyser et restaurer les documents PDF endommagés, corrompus ou illisibles.'
      : 'Analyze and restore damaged, corrupt, or unreadable PDF files.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.pdf, title]}
      title={title}
      description={desc}
      seoSlug="pdf-repair"
    >
      <ToolWorkspace noGrid>
        <div className="w-full">
          {/* Error Notification Banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                className="mb-8 max-w-2xl mx-auto p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-between gap-3 text-sm shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle size={18} className="shrink-0" />
                  <span className="font-medium">{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-xs font-semibold uppercase tracking-wider opacity-70 hover:opacity-100 transition-opacity px-2 py-1 cursor-pointer"
                >
                  {isFr ? 'Fermer' : 'Close'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Unified Architectural Flow */}
          <AnimatePresence mode="wait">
            {/* ─── SCÈNE 1 : DÉPÔT DU DOCUMENT ─── */}
            {!inputFile && !repairResult && (
              <div className="w-full max-w-5xl mx-auto" key="dropzone-scene">
                <ConversionDropzone
                  sourceFormat={sourceFormat}
                  accept=".pdf,application/pdf"
                  title={
                    isFr
                      ? 'Glissez-déposez votre document PDF endommagé'
                      : 'Drag & drop your damaged PDF document'
                  }
                  description={
                    isFr
                      ? 'ou cliquez pour parcourir vos fichiers. Analyse et reconstruction intégrale de la table xref, linéarisation et récupération des flux corrompus.'
                      : 'or click to browse your files. Complete analysis and reconstruction of xref table, linearization, and corrupted stream recovery.'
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

            {/* ─── SCÈNE 2 : ATELIER DE RÉPARATION ─── */}
            {inputFile && !repairResult && (
              <PdfRepairWorkbench
                workflow={workbenchWorkflow}
                isFr={isFr}
                repairBtnLabel={tc?.repairBtn}
                repairingLabel={tc?.repairing}
              />
            )}

            {/* ─── SCÈNE 3 : RÉSULTAT ET TÉLÉCHARGEMENT DIRECT ─── */}
            {repairResult && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={repairResult.filename}
                resultFileSize={repairResult.sizeAfter}
                resultMetadataText={
                  isFr
                    ? `${formatBytes(repairResult.sizeAfter)} · Structure restaurée`
                    : `${formatBytes(repairResult.sizeAfter)} · Restored structure`
                }
                downloadBtnLabel={
                  tc?.downloadRepaired ??
                  (isFr ? 'Télécharger le PDF réparé' : 'Download repaired PDF')
                }
                downloadBtnColor="#FF6B35"
                resetBtnLabel={
                  tc?.convertAnother ??
                  (isFr ? 'Réparer un autre document' : 'Repair another PDF')
                }
                onDownload={handleDownload}
                onReset={handleReset}
              />
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>

      <NextActionModal
        toolId="pdf-repair"
        isOpen={isNextActionOpen}
        onClose={() => setIsNextActionOpen(false)}
        resultBlob={repairResult?.blob}
        resultFilename={repairResult?.filename}
      />
    </ToolPageLayout>
  );
}
