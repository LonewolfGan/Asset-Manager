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
import { createWordToMarkdownEngine } from '@/engine/engines/word-to-markdown-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateWordFile,
} from '@/lib/word-to-markdown-logic';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';
import { useLocale } from '@/hooks/use-locale';

export default function WordToMarkdown() {
  const { t, isFr } = useLocale();
  const tc = (t.wordToMarkdown ?? {}) as Record<string, string>;

  const [isDragging, setIsDragging] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);

  const engine = useMemo(
    () =>
      createWordToMarkdownEngine({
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
    toolSlug: 'word-to-markdown',
    category: 'documents',
    acceptedMimeTypes: [
      '.docx',
      '.doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
    ],
    maxFileSizeBytes: 30 * 1024 * 1024,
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
  const markdownText = (result?.metadata?.markdown as string) ?? '';

  const pageTitle =
    t.tools?.['word-to-markdown']?.title ?? (isFr ? 'Word en Markdown' : 'Word to Markdown');
  const pageDesc =
    t.tools?.['word-to-markdown']?.description ??
    (isFr
      ? 'Convertissez vos fichiers Word (.docx, .doc) en syntaxe Markdown propre et lisible.'
      : 'Convert Word (.docx, .doc) files to clean, readable Markdown.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.documents, pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="word-to-markdown"
          isFr={isFr}
          getCurrentFile={() => activeFile}
          getCurrentText={() => markdownText}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="word-to-markdown"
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
                    ? 'ou cliquez pour parcourir vos dossiers et convertir en syntaxe Markdown épurée (.md).'
                    : 'or click to browse your folders and convert to clean Markdown syntax (.md).'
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
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Convertir en Markdown' : 'Convert to Markdown')}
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
                resultMetadataText={`${markdownText ? markdownText.split('\n').length : 0} ${isFr ? 'lignes' : 'lines'} · ${markdownText.length} ${isFr ? 'caractères' : 'chars'}`}
                downloadBtnLabel={tc.downloadMd ?? (isFr ? 'Télécharger le fichier Markdown' : 'Download Markdown file')}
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
                      <span>{isFr ? 'Aperçu Markdown' : 'Markdown preview'}</span>
                    </button>

                    <CopyButton
                      text={markdownText}
                      label={tc.copyMd ?? (isFr ? 'Copier le Markdown' : 'Copy Markdown')}
                      copiedLabel={tc.copiedMd ?? (isFr ? 'Copié !' : 'Copied!')}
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
              text={markdownText}
              onDownload={handleDownload}
              downloadLabel={tc.downloadMd ?? (isFr ? 'Télécharger le fichier Markdown' : 'Download Markdown file')}
              copyLabel={tc.copyMd ?? (isFr ? 'Copier le Markdown' : 'Copy Markdown')}
              copiedLabel={tc.copiedMd ?? (isFr ? 'Copié !' : 'Copied!')}
              formatTag="Markdown · UTF-8"
            />
          )}

          {result && (
            <DocumentNextActionModal
              toolId="word-to-markdown"
              isOpen={isNextActionOpen}
              onClose={() => setIsNextActionOpen(false)}
              resultBlob={result.data}
              resultFilename={result.filename}
              formatType="md"
            />
          )}
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
