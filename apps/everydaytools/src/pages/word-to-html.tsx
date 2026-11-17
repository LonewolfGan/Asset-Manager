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
  DocumentNextActionModal,
  ReciprocalTitle,
} from '@/components/conversion';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createWordToHtmlEngine } from '@/engine/engines/word-to-html-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateWordFile,
} from '@/lib/word-to-html-logic';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';
import { useLocale } from '@/hooks/use-locale';

export default function WordToHtml() {
  const { t, isFr } = useLocale();
  const tc = (t.wordToHtml ?? {}) as Record<string, string>;

  const [isDragging, setIsDragging] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);

  const engine = useMemo(
    () =>
      createWordToHtmlEngine({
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
    toolSlug: 'word-to-html',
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
        title: isFr ? 'Erreur de conversion' : 'Conversion error',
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
  const htmlText = (result?.metadata?.html as string) ?? '';

  const pageTitle =
    t.tools?.['word-to-html']?.title ?? (isFr ? 'Word en HTML' : 'Word to HTML');
  const pageDesc =
    t.tools?.['word-to-html']?.description ??
    (isFr
      ? 'Convertissez vos documents Word (.docx, .doc) en code HTML5 propre et prêt pour le web.'
      : 'Convert Word (.docx, .doc) documents to clean, web-ready HTML5 code.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.documents, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="word-to-html"
          isFr={isFr}
          getCurrentFile={() => activeFile}
          getCurrentText={() => htmlText}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="word-to-html"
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
                    ? 'ou cliquez pour parcourir vos dossiers et convertir en code HTML5 épuré (.html).'
                    : 'or click to browse your folders and convert to clean HTML5 code (.html).'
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
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Convertir en HTML' : 'Convert to HTML')}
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
                  (tc.converting ?? (isFr ? 'Conversion en cours...' : 'Converting...'))
                }
              />
            )}

            {result && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename}
                resultFileSize={result.resultSize}
                resultMetadataText={`${htmlText ? htmlText.split('\n').length : 0} ${isFr ? 'lignes' : 'lines'} · ${htmlText.length} ${isFr ? 'caractères' : 'chars'}`}
                downloadBtnLabel={tc.downloadHtml ?? (isFr ? 'Télécharger le fichier HTML' : 'Download HTML file')}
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
                      <span>{isFr ? 'Aperçu du code' : 'Code preview'}</span>
                    </button>

                    <CopyButton
                      text={htmlText}
                      label={tc.copyHtml ?? (isFr ? 'Copier le HTML' : 'Copy HTML')}
                      copiedLabel={tc.copiedHtml ?? (isFr ? 'Copié !' : 'Copied!')}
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
              text={htmlText}
              onDownload={handleDownload}
              downloadLabel={tc.downloadHtml ?? (isFr ? 'Télécharger le fichier HTML' : 'Download HTML file')}
              copyLabel={tc.copyHtml ?? (isFr ? 'Copier le HTML' : 'Copy HTML')}
              copiedLabel={tc.copiedHtml ?? (isFr ? 'Copié !' : 'Copied!')}
              formatTag="HTML5 · UTF-8"
            />
          )}

          {result && (
            <DocumentNextActionModal
              toolId="word-to-html"
              isOpen={isNextActionOpen}
              onClose={() => setIsNextActionOpen(false)}
              resultBlob={result.data}
              resultFilename={result.filename}
              formatType="html"
            />
          )}
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
