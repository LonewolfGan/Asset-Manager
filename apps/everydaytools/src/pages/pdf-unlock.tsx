import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import {
  ConversionDropzone,
  NextActionModal,
} from '@/components/conversion';
import { PdfUnlockWorkbench, type PdfUnlockWorkflow } from '@/components/pdf-unlock';
import { usePdfUnlockOptions } from '@/hooks/use-pdf-unlock-options';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createPdfUnlockEngine } from '@/engine/engines/pdf-unlock-engine';
import { downloadBlob } from '@/lib/download';
import { formatBytes } from '@/lib/utils';
import { getPdfUnlockSourceFormat } from '@/lib/pdf-unlock-logic';

export default function PdfUnlock() {
  const { t, isFr } = useLocale();
  const tc = t.pdfUnlock;

  const [isDragging, setIsDragging] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const sourceFormat = useMemo(() => getPdfUnlockSourceFormat(isFr), [isFr]);

  const opts = usePdfUnlockOptions({ isFr });

  const engine = useMemo(
    () =>
      createPdfUnlockEngine({
        password: opts.password,
        isFr,
      }),
    [opts.password, isFr]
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
    engine,
    acceptedMimeTypes: ['application/pdf', '.pdf'],
    maxFileSizeBytes: 50 * 1024 * 1024,
    toolSlug: 'pdf-unlock',
    category: 'pdf',
    autoConsumeHandoff: true,
  });

  const handleReset = useCallback(() => {
    handleWorkflowReset();
    opts.resetOptions();
    setIsNextActionOpen(false);
  }, [handleWorkflowReset, opts]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && inputFile && !isProcessing) handleReset();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inputFile, isProcessing, handleReset]);

  const handleConvertInPlace = useCallback(async () => {
    const res = await handleExecute();
    if (res?.data) {
      downloadBlob(res.data, res.filename || 'unlocked.pdf');
    }
  }, [handleExecute]);

  const handleOpenMoreActions = useCallback(async () => {
    if (!inputFile) return;
    if (result?.data) {
      setIsNextActionOpen(true);
      return;
    }
    const res = await handleExecute();
    if (res?.data) {
      setIsNextActionOpen(true);
    }
  }, [inputFile, result, handleExecute]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files?.[0];
      if (dropped) handleFileSelect(dropped);
    },
    [handleFileSelect]
  );

  const workbenchWorkflow = useMemo<PdfUnlockWorkflow>(
    () => ({
      file: inputFile,
      password: opts.password,
      showPassword: opts.showPassword,
      isProcessing,
      isSuccess: Boolean(result),
      unlockedBlob: result?.data ?? null,
      error: opts.error ?? error,
      setPassword: opts.setPassword,
      setShowPassword: opts.setShowPassword,
      handleReset,
      handleConvert: handleConvertInPlace,
      setError,
    }),
    [
      inputFile,
      opts.password,
      opts.showPassword,
      isProcessing,
      result,
      opts.error,
      error,
      opts.setPassword,
      opts.setShowPassword,
      handleReset,
      handleConvertInPlace,
      setError,
    ]
  );

  const title =
    t.tools['pdf-unlock']?.title ?? (isFr ? 'Déverrouiller le PDF' : 'Unlock PDF');
  const description =
    t.tools['pdf-unlock']?.description ??
    (isFr
      ? 'Supprimez les restrictions d’impression, de copie et d’édition, ou déchiffrez un document PDF protégé.'
      : 'Remove printing, copying, and editing restrictions, or decrypt a password-protected PDF document.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.pdf, title]}
      title={title}
      description={description}
      seoSlug="pdf-unlock"
    >
      <ToolWorkspace noGrid>
        <div className="w-full">
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-between gap-3 text-sm max-w-3xl mx-auto"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle size={18} className="shrink-0 text-red-500" />
                  <span className="font-medium">{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-xs font-semibold uppercase tracking-wider opacity-70 hover:opacity-100 transition-opacity px-2 py-1"
                >
                  {isFr ? 'Fermer' : 'Close'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {!inputFile && !result && !isProcessing && (
              <div className="w-full max-w-5xl mx-auto">
                <ConversionDropzone
                  sourceFormat={sourceFormat}
                  title={
                    isFr
                      ? 'Glissez-déposez votre document PDF'
                      : 'Drag and drop your PDF document'
                  }
                  description={
                    tc.note ??
                    (isFr
                      ? 'ou cliquez pour parcourir vos dossiers et supprimer les restrictions de droits ou le mot de passe.'
                      : 'or click to browse your folders and remove permission restrictions or password.')
                  }
                  buttonLabel={isFr ? 'Sélectionner un fichier' : 'Select a file'}
                  isDragging={isDragging}
                  onFileSelected={handleFileSelect}
                  onDragOver={handleDragOver}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                />
              </div>
            )}

            {inputFile && (
              <PdfUnlockWorkbench
                workflow={workbenchWorkflow}
                isFr={isFr}
                unlockBtnLabel={tc.unlockBtn}
                passwordLabel={tc.passwordLabel}
                passwordPlaceholder={tc.passwordPlaceholder}
                passwordHelp={tc.passwordHelp}
                unlockingLabel={tc.unlocking}
                onOpenMoreActions={handleOpenMoreActions}
              />
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>

      <NextActionModal
        isOpen={isNextActionOpen}
        onClose={() => setIsNextActionOpen(false)}
        toolId="pdf-unlock"
        resultBlob={result?.data}
        resultFilename={result?.filename}
      />
    </ToolPageLayout>
  );
}
