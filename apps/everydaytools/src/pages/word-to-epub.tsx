import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { Eye } from 'lucide-react';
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
import {
  createWordToEpubEngine,
  type WordToEpubMetadata,
} from '@/engine/engines/word-to-epub-engine';
import {
  getSourceFormat,
  getTargetFormat,
  validateWordFile,
} from '@/lib/word-to-epub-logic';
import { downloadBlob } from '@/lib/download';
import { toast } from '@/hooks/use-toast';
import { useLocale } from '@/hooks/use-locale';

export default function WordToEpub() {
  const { t, isFr } = useLocale();
  const tc = (t.wordToEpub ?? {}) as Record<string, string>;

  const [isDragging, setIsDragging] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const sourceFormat = useMemo(() => getSourceFormat(isFr), [isFr]);
  const targetFormat = useMemo(() => getTargetFormat(isFr), [isFr]);

  const engine = useMemo(
    () =>
      createWordToEpubEngine({
        isFr,
        title: currentFile?.name.replace(/\.(docx?|doc)$/i, '').trim(),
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
    toolSlug: 'word-to-epub',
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
          title: validation.errorTitle || (isFr ? 'Fichier non supporté' : 'Unsupported file'),
          description: validation.errorDesc || validation.error,
        });
        return;
      }
      setCurrentFile(file);
      handleFileSelect(file);
    },
    [handleFileSelect, isFr]
  );

  useEffect(() => {
    if (inputFile) {
      setCurrentFile(inputFile);
    }
  }, [inputFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const droppedFile = e.dataTransfer.files?.[0];
      if (droppedFile) {
        validateAndSetFile(droppedFile);
      }
    },
    [validateAndSetFile]
  );

  const handleReset = useCallback(() => {
    setCurrentFile(null);
    handleWorkflowReset();
    setPreviewOpen(false);
    setIsNextActionOpen(false);
  }, [handleWorkflowReset]);

  const handleDownload = useCallback(() => {
    if (!result?.data || !result.filename) return;
    downloadBlob(result.data, result.filename);
  }, [result]);

  const metadata = result?.metadata as WordToEpubMetadata | undefined;
  const pageTitle = t.tools?.['word-to-epub']?.title ?? (isFr ? 'Word en EPUB' : 'Word to EPUB');
  const pageDesc =
    t.tools?.['word-to-epub']?.description ??
    (isFr
      ? 'Transformez vos manuscrits Word en livres numériques EPUB pour liseuses et smartphones.'
      : 'Turn your Word manuscripts into EPUB e-books for any device.');

  const metadataSummary = useMemo(() => {
    if (!metadata?.stats) return undefined;
    const lines = metadata.stats.lines || 0;
    const chars = metadata.stats.characters || 0;
    return `${lines} ${isFr ? 'lignes' : 'lines'} · ${chars} ${isFr ? 'caractères' : 'chars'}`;
  }, [metadata, isFr]);

  return (
    <ToolPageLayout
      breadcrumb={[t.nav?.breadcrumb?.home ?? 'Accueil', t.nav?.breadcrumb?.documents ?? 'Documents', pageTitle]}
      title={
        <ReciprocalTitle
          currentSlug="word-to-epub"
          isFr={isFr}
          getCurrentFile={() => currentFile}
          fallbackTitle={pageTitle}
        />
      }
      description={pageDesc}
      seoSlug="word-to-epub"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            {/* ─── SCENE 1 : ARCHITECTURAL DOUBLE-BEZEL UPLOAD BOX ─── */}
            {!currentFile && !result && !isProcessing && (
              <ConversionDropzone
                sourceFormat={sourceFormat}
                title={isFr ? 'Glissez-déposez votre document Word' : 'Drag and drop your Word document'}
                description={
                  isFr
                    ? 'ou cliquez pour parcourir vos dossiers et compiler un livre électronique EPUB (.epub).'
                    : 'or click to browse your folders and compile an EPUB e-book (.epub).'
                }
                buttonLabel={isFr ? 'Sélectionner un fichier' : 'Select a file'}
                isDragging={isDragging}
                onFileSelected={validateAndSetFile}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              />
            )}

            {/* ─── SCENE 2 : STANDARDIZED ARCHITECTURAL STAGING ─── */}
            {currentFile && !result && !isProcessing && (
              <ConversionStaging
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                sourceFile={currentFile}
                convertBtnLabel={tc.convertBtn ?? (isFr ? 'Convertir en EPUB' : 'Convert to EPUB')}
                changeFileBtnLabel={tc.convertAnother ?? (isFr ? 'Changer de fichier' : 'Change file')}
                onConvert={handleExecute}
                onReset={handleReset}
              />
            )}

            {/* ─── SCENE 3 : UNIFIED KINETIC CONDUIT ─── */}
            {isProcessing && (
              <ConversionConduit
                sourceFormat={sourceFormat}
                targetFormat={targetFormat}
                fileName={currentFile?.name}
                statusLabel={
                  progress?.message ??
                  (tc.converting ?? (isFr ? 'Compilation du livre électronique EPUB en cours...' : 'Compiling EPUB e-book...'))
                }
              />
            )}

            {/* ─── SCENE 4 : HEROIC UNBOXED RESULT ─── */}
            {result && !isProcessing && (
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename}
                resultFileSize={result.data.size}
                resultMetadataText={metadataSummary}
                downloadBtnLabel={tc.downloadEpub ?? (isFr ? 'Télécharger le livre EPUB' : 'Download EPUB e-book')}
                resetBtnLabel={tc.convertAnother ?? (isFr ? 'Convertir un autre document' : 'Convert another document')}
                onDownload={handleDownload}
                onReset={handleReset}
                extraActions={
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(true)}
                      className="h-12 px-6 rounded-full border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-base active:scale-[0.98] transition-[background-color,border-color,transform] duration-150 flex items-center gap-2.5 shadow-sm cursor-pointer"
                    >
                      <Eye size={16} strokeWidth={2.2} />
                      <span>{isFr ? 'Aperçu du contenu du livre' : 'Preview book content'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsNextActionOpen(true)}
                      className="h-12 px-6 rounded-full border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-base active:scale-[0.98] transition-[background-color,border-color,transform] duration-150 flex items-center gap-2.5 shadow-sm cursor-pointer"
                    >
                      <span>{isFr ? 'Actions suivantes' : 'Next actions'}</span>
                    </button>
                  </div>
                }
              />
            )}
          </AnimatePresence>

          {/* Dedicated Text Preview Dialog */}
          {result && (
            <TextPreviewDialog
              open={previewOpen}
              onOpenChange={setPreviewOpen}
              filename={result.filename}
              text={metadata?.textOutput ?? ''}
              onDownload={handleDownload}
              downloadLabel={tc.downloadEpub ?? (isFr ? 'Télécharger le livre EPUB' : 'Download EPUB e-book')}
              copyLabel={isFr ? 'Copier le texte' : 'Copy text'}
              copiedLabel={isFr ? 'Copié !' : 'Copied!'}
              formatTag="EPUB Text · UTF-8"
            />
          )}

          {/* Continuum Modal */}
          {result && (
            <DocumentNextActionModal
              toolId="word-to-epub"
              isOpen={isNextActionOpen}
              onClose={() => setIsNextActionOpen(false)}
              resultBlob={result.data}
              resultFilename={result.filename}
              formatType="epub"
            />
          )}
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
