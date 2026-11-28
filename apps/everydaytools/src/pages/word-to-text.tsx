import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { Eye, Sparkles } from 'lucide-react';
import { CopyButton } from '@/components/ui/copy-button';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  TextPreviewDialog,
  ReciprocalTitle,
  DocumentNextActionModal,
} from '@/components/conversion';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createWordToTextEngine } from '@/engine/engines/word-to-text-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateWordFile,
} from '@/lib/word-to-text-logic';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';
import { useLocale } from '@/hooks/use-locale';

export default function WordToText() {
  const { t, isFr } = useLocale();
  const tc = (t.wordToText ?? {}) as Record<string, string>;

  const [isDragging, setIsDragging] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);

  const engine = useMemo(
    () =>
      createWordToTextEngine({
        isFr,
        baseName: currentFile?.name.replace(/\.(docx?|doc)$/i, ''),
      }),
    [currentFile?.name, isFr]
  );

  const {
    inputFile,
    result,
    isProcessing,
    progress,
    handleFileSelect,
    handleExecute,
    handleReset: handleWorkflowReset,
  } = useToolWorkflow<File, Blob>({
    engine,
    toolSlug: 'word-to-text',
    category: 'documents',
    acceptedMimeTypes: [
      '.docx',
      '.doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
    ],
    maxFileSizeBytes: 50 * 1024 * 1024,
    autoConsumeHandoff: true,
    onError: (err) => {
      toast({
        variant: 'destructive',
        title: isFr ? 'Erreur d’extraction' : 'Extraction error',
        description: typeof err === 'string' ? err : err.message,
      });
    },
  });

  const validateAndSetFile = useCallback(
    (file: File) => {
      const validation = validateWordFile(file, isFr);
      if (!validation.isValid) {
        toast({
          variant: 'destructive',
          title: validation.errorTitle || (isFr ? 'Format non supporté' : 'Unsupported format'),
          description: validation.errorDesc,
        });
        return;
      }
      setCurrentFile(file);
      handleFileSelect(file);
    },
    [handleFileSelect, isFr]
  );

  const handleReset = useCallback(() => {
    setCurrentFile(null);
    setPreviewOpen(false);
    setIsNextActionOpen(false);
    handleWorkflowReset();
  }, [handleWorkflowReset]);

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
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        validateAndSetFile(e.dataTransfer.files[0]);
      }
    },
    [validateAndSetFile]
  );

  const handleDownload = useCallback(() => {
    if (result?.data && result.filename) {
      downloadBlob(result.data, result.filename);
      setTimeout(() => setIsNextActionOpen(true), 450);
    }
  }, [result]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag === 'input' || activeTag === 'textarea') return;
        handleReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isProcessing, handleReset]);

  const activeFile = inputFile ?? currentFile;
  const textOutput = (result?.metadata?.textOutput as string) ?? '';

  const pageTitle =
    t.tools?.['word-to-text']?.title ?? (isFr ? 'Word en Texte' : 'Word to Text');
  const pageDesc =
    t.tools?.['word-to-text']?.description ??
    (isFr
      ? 'Extrayez le texte brut de documents Word (.docx, .doc) en toute sécurité.'
      : 'Extract plain text from Microsoft Word (.docx, .doc) documents securely.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.documents, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="word-to-text"
          isFr={isFr}
          getCurrentFile={() => activeFile}
          getCurrentText={() => textOutput}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="word-to-text"
      hideRelatedTools
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            {!activeFile && !result && !isProcessing && (
              <ConversionDropzone
                sourceFormat={sourceFormat}
                title={isFr ? 'Glissez-déposez votre document Word' : 'Drag & drop your Word document'}
                description={
                  isFr
                    ? 'ou cliquez pour parcourir vos dossiers et extraire le texte brut épuré (.txt).'
                    : 'or click to browse your files and extract clean plain text (.txt).'
                }
                buttonLabel={isFr ? 'Sélectionner un fichier Word' : 'Select Word file'}
                isDragging={isDragging}
                onFileSelected={validateAndSetFile}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              />
            )}

            {activeFile && !result && !isProcessing && (
              <ConversionStaging
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                sourceFile={activeFile}
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Extraire le texte' : 'Extract text')}
                changeFileBtnLabel={tc.convertAnother ?? (isFr ? 'Changer de fichier' : 'Change file')}
                onConvert={handleExecute}
                onReset={handleReset}
              />
            )}

            {isProcessing && (
              <ConversionConduit
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                fileName={activeFile?.name}
                statusLabel={
                  progress.message ||
                  (tc.converting ?? (isFr ? 'Extraction du texte brut en cours...' : 'Extracting plain text...'))
                }
              />
            )}

            {result && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename}
                resultFileSize={result.resultSize}
                downloadBtnLabel={tc.downloadTxt ?? (isFr ? 'Télécharger le fichier texte' : 'Download text file')}
                resetBtnLabel={tc.convertAnother ?? (isFr ? 'Convertir un autre document' : 'Convert another document')}
                onDownload={handleDownload}
                onReset={handleReset}
                extraActions={
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(true)}
                      className="h-12 px-6 rounded-full border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-base active:scale-[0.98] transition-[transform,background-color,border-color] duration-150 flex items-center gap-2.5 shadow-sm cursor-pointer"
                    >
                      <Eye size={16} strokeWidth={2.2} />
                      <span>{isFr ? 'Aperçu du texte' : 'Preview text'}</span>
                    </button>

                    <CopyButton
                      text={textOutput}
                      label={tc.copyText ?? (isFr ? 'Copier le texte' : 'Copy text')}
                      copiedLabel={tc.copiedText ?? (isFr ? 'Copié !' : 'Copied!')}
                      variant="pill"
                      className="h-12 px-6 text-sm font-sans"
                    />

                    <button
                      type="button"
                      onClick={() => setIsNextActionOpen(true)}
                      className="h-12 px-6 rounded-full border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-base active:scale-[0.98] transition-[transform,background-color,border-color] duration-150 flex items-center gap-2.5 shadow-sm cursor-pointer"
                    >
                      <Sparkles size={16} strokeWidth={2.2} className="text-amber-500" />
                      <span>{isFr ? 'Actions suivantes' : 'Next actions'}</span>
                    </button>
                  </div>
                }
              />
            )}
          </AnimatePresence>

          {result && (
            <TextPreviewDialog
              open={previewOpen}
              onOpenChange={setPreviewOpen}
              filename={result.filename}
              text={textOutput}
              onDownload={handleDownload}
              downloadLabel={tc.downloadTxt ?? (isFr ? 'Télécharger le fichier TXT' : 'Download TXT file')}
              copyLabel={tc.copyText ?? (isFr ? 'Copier le texte' : 'Copy text')}
              copiedLabel={tc.copiedText ?? (isFr ? 'Copié !' : 'Copied!')}
              formatTag="TXT · UTF-8"
            />
          )}

          {result && (
            <DocumentNextActionModal
              toolId="word-to-text"
              isOpen={isNextActionOpen}
              onClose={() => setIsNextActionOpen(false)}
              resultBlob={result.data}
              resultFilename={result.filename}
              formatType="txt"
            />
          )}
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
