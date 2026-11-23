import React, { useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import {
  ConversionDropzone,
  ConversionResult,
  NextActionModal,
  ImageNextActionModal,
} from '@/components/conversion';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { useFileDrop } from '@/hooks/use-file-drop';
import { metadataCleanerEngine } from '@/engine/engines/metadata-cleaner-engine';
import { MetadataCleanerWorkbench } from '@/components/metadata-cleaner';
import { useMetadataCleanerState } from '@/hooks/use-metadata-cleaner-state';
import { getSourceDropzoneFormat, buildResultMetadataText } from '@/lib/metadata-cleaner-logic';

export default function MetadataCleaner() {
  const { t, locale } = useLocale();
  const isFr = locale === 'FR';

  const workflow = useToolWorkflow<File, Blob>({
    toolSlug: 'metadata-cleaner',
    category: 'privacy',
    engine: metadataCleanerEngine,
    autoConsumeHandoff: true,
  });

  const {
    inputFile: file,
    result,
    isProcessing,
    error,
    handleFileSelect,
    handleExecute,
    handleReset: resetWorkflow,
  } = workflow;

  const {
    isInspecting,
    inspection,
    activeFilter,
    isNextActionOpen,
    previewUrl,
    isPreviewLoading,
    telemetryDetails,
    visibleTags,
    targetFormat,
    setActiveFilter,
    setIsNextActionOpen,
    resetState,
  } = useMetadataCleanerState({ file, isFr });

  const handleReset = useCallback(() => {
    resetWorkflow();
    resetState();
  }, [resetWorkflow, resetState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && file && !isProcessing) {
        handleReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [file, isProcessing, handleReset]);

  const { isDragging, handleDragOver, handleDragLeave, handleDrop } = useFileDrop({
    onFileSelected: (f) => {
      handleFileSelect(f);
      resetState();
    },
  });

  const handleClean = useCallback(async () => {
    if (!file) return;
    try {
      await handleExecute();
    } catch {
      // Error is surfaced via workflow.error
    }
  }, [file, handleExecute]);

  const handleDownload = useCallback(() => {
    if (!result) return;
    const url = URL.createObjectURL(result.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setTimeout(() => setIsNextActionOpen(true), 450);
  }, [result, setIsNextActionOpen]);

  const title = t.tools['metadata-cleaner']?.title ?? (isFr ? 'Nettoyeur de métadonnées' : 'Metadata Cleaner');
  const desc = t.tools['metadata-cleaner']?.description ?? (isFr
    ? 'Supprimez les données cachées EXIF, GPS et métadonnées de vos documents et photos.'
    : 'Purge hidden EXIF, GPS, and metadata from your documents and photos.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.privacy, title]}
      title={title}
      description={desc}
      seoSlug="metadata-cleaner"
    >
      <ToolWorkspace noGrid={true}>
        <AnimatePresence mode="wait">
          {!file && !result && (
            <div key="scene-dropzone" className="w-full max-w-5xl mx-auto">
              <ConversionDropzone
                sourceFormat={getSourceDropzoneFormat(isFr)}
                title={isFr ? 'Déposez une image ou un PDF à nettoyer' : 'Drop an image or PDF to clean'}
                description={isFr ? "Supprimez les coordonnées GPS, l'appareil photo, les dates et les identifiants d'auteur." : 'Purge GPS coordinates, camera model, timestamps, and author tags.'}
                buttonLabel={isFr ? 'Sélectionner un fichier' : 'Select file'}
                accept=".pdf,.jpg,.jpeg,.png,.webp,.tiff,.tif,application/pdf,image/*"
                multiple={false}
                isDragging={isDragging}
                onFileSelected={(f) => {
                  handleFileSelect(f);
                  resetState();
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              />
            </div>
          )}

          {file && !result && (
            <MetadataCleanerWorkbench
              file={file}
              telemetryDetails={telemetryDetails}
              isProcessing={isProcessing}
              error={error}
              previewUrl={previewUrl}
              isPreviewLoading={isPreviewLoading}
              targetFormat={targetFormat}
              inspection={inspection}
              visibleTags={visibleTags}
              activeFilter={activeFilter}
              isInspecting={isInspecting}
              isFr={isFr}
              onReset={handleReset}
              onClean={handleClean}
              onFilterChange={setActiveFilter}
            />
          )}

          {result && (
            <div key="scene-result" className="w-full">
              <ConversionResult
                targetFormat={targetFormat}
                resultFileName={result.filename}
                resultFileSize={result.resultSize ?? result.data.size}
                resultMetadataText={buildResultMetadataText(
                  result.originalSize ?? file?.size ?? 0,
                  result.resultSize ?? result.data.size,
                  isFr
                )}
                downloadBtnLabel={isFr ? 'Télécharger le fichier' : 'Download file'}
                resetBtnLabel={isFr ? 'Nettoyer un autre fichier' : 'Clean another file'}
                onDownload={handleDownload}
                onReset={handleReset}
                downloadBtnColor={targetFormat.color}
              />
            </div>
          )}
        </AnimatePresence>
      </ToolWorkspace>

      {targetFormat.extension === 'pdf' ? (
        <NextActionModal
          toolId="metadata-cleaner"
          isOpen={isNextActionOpen}
          onClose={() => setIsNextActionOpen(false)}
          resultBlob={result?.data}
          resultFilename={result?.filename}
        />
      ) : (
        <ImageNextActionModal
          toolId="metadata-cleaner"
          isOpen={isNextActionOpen}
          onClose={() => setIsNextActionOpen(false)}
          resultBlob={result?.data}
          resultFilename={result?.filename}
        />
      )}
    </ToolPageLayout>
  );
}
