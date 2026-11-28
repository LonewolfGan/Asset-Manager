import React, { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import {
  ConversionDropzone,
  NextActionModal,
  ImageNextActionModal,
} from '@/components/conversion';
import { MetadataCleanerWorkbench } from '@/components/metadata-cleaner';
import { getSourceDropzoneFormat } from '@/lib/metadata-cleaner-logic';
import { useMetadataCleanerWorkflow } from '@/hooks/use-metadata-cleaner-workflow';

export default function MetadataCleaner() {
  const { t, locale } = useLocale();
  const isFr = locale === 'FR';

  const {
    file,
    isDragging,
    inspection,
    activeFilter,
    isInspecting,
    isProcessing,
    error,
    previewUrl,
    isPreviewLoading,
    telemetryDetails,
    visibleTags,
    targetFormat,
    isNextActionOpen,
    result,
    setActiveFilter,
    setIsNextActionOpen,
    handleReset,
    handleClean,
    handleOpenMoreActions,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileSelect,
  } = useMetadataCleanerWorkflow(isFr);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && file && !isProcessing) {
        handleReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [file, isProcessing, handleReset]);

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
          {!file && (
            <div key="scene-dropzone" className="w-full max-w-5xl mx-auto">
              <ConversionDropzone
                sourceFormat={getSourceDropzoneFormat(isFr)}
                title={isFr ? 'Déposez une image ou un PDF à nettoyer' : 'Drop an image or PDF to clean'}
                description={isFr ? "Supprimez les coordonnées GPS, l'appareil photo, les dates et les identifiants d'auteur." : 'Purge GPS coordinates, camera model, timestamps, and author tags.'}
                buttonLabel={isFr ? 'Sélectionner un fichier' : 'Select file'}
                accept=".pdf,.jpg,.jpeg,.png,.webp,.tiff,.tif,application/pdf,image/*"
                multiple={false}
                isDragging={isDragging}
                onFileSelected={handleFileSelect}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              />
            </div>
          )}

          {file && (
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
              onOpenMoreActions={handleOpenMoreActions}
              onFilterChange={setActiveFilter}
            />
          )}
        </AnimatePresence>
      </ToolWorkspace>

      {targetFormat.extension === 'pdf' ? (
        <NextActionModal
          toolId="metadata-cleaner"
          isOpen={isNextActionOpen}
          onClose={() => setIsNextActionOpen(false)}
          resultBlob={result?.blob}
          resultFilename={result?.filename}
        />
      ) : (
        <ImageNextActionModal
          toolId="metadata-cleaner"
          isOpen={isNextActionOpen}
          onClose={() => setIsNextActionOpen(false)}
          resultBlob={result?.blob}
          resultFilename={result?.filename}
        />
      )}
    </ToolPageLayout>
  );
}
