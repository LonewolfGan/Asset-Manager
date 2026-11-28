import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { ConversionDropzone, ImageNextActionModal, type ConversionFormat } from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useWatermarkWorkflow } from '@/hooks/use-watermark-workflow';
import { WatermarkStudioHeader } from '@/components/watermark-image/WatermarkStudioHeader';
import { WatermarkCanvasViewport } from '@/components/watermark-image/WatermarkCanvasViewport';
import { WatermarkControlPanel } from '@/components/watermark-image/WatermarkControlPanel';

const SOURCE_IMAGE_FORMAT: ConversionFormat = {
  name: 'Image',
  extension: 'png',
  icon: '/icons/image.svg',
  color: '#FF6B35',
  subLabel: 'PNG, JPEG, WebP, AVIF, TIFF',
};

export default function WatermarkImage() {
  const { t, isFr } = useLocale();

  const {
    file,
    previewUrl,
    originalDims,
    isDragging,
    setIsDragging,
    config,
    setConfig,
    isHoldingOriginal,
    setIsHoldingOriginal,
    isExporting,
    error,
    exportedResult,
    isNextActionOpen,
    setIsNextActionOpen,
    canvasRef,
    viewportContainerRef,
    handleFiles,
    handleFullReset,
    handleTogglePosition,
    handleExportWithFormat,
    selectedFont,
    colorSwatches,
  } = useWatermarkWorkflow(isFr);

  const titleText =
    t.tools?.['watermark-image']?.title ??
    (isFr ? 'Ajouter un Filigrane à une Image' : 'Add Watermark to Image');
  const descText =
    t.tools?.['watermark-image']?.description ??
    (isFr
      ? 'Studio de protection et marquage visuel haute fidélité. Signature typographique, matrice multi-points et trame diagonale antivol.'
      : 'High-fidelity visual protection and watermarking studio. Typographic signature, multi-point matrix, and anti-theft diagonal pattern.');

  return (
    <ToolPageLayout
      breadcrumb={[
        t.nav?.breadcrumb?.home ?? (isFr ? 'Accueil' : 'Home'),
        isFr ? 'Outils Image' : 'Image Tools',
        titleText,
      ]}
      title={titleText}
      description={descText}
      seoSlug="watermark-image"
    >
      <ToolWorkspace noGrid={true}>
        <div className="w-full">
          <AnimatePresence mode="wait">
            {/* Scène 1 : Dropzone Canonique Standardisée (Règle 23) */}
            {!file && (
              <motion.div
                key="upload-scene"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-5xl mx-auto"
              >
                <ConversionDropzone
                  sourceFormat={SOURCE_IMAGE_FORMAT}
                  title={
                    isFr
                      ? 'Glissez une image pour ouvrir le studio de filigrane'
                      : 'Drop an image to open the watermark studio'
                  }
                  description={
                    isFr
                      ? 'Ajoutez une signature typographique ©, une mention légale ou une trame diagonale antivol avec rendu haute résolution.'
                      : 'Add a typographic signature ©, legal notice or anti-theft diagonal pattern in high resolution.'
                  }
                  buttonLabel={isFr ? 'Sélectionner une image' : 'Select an image'}
                  accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/tiff"
                  multiple={false}
                  isDragging={isDragging}
                  onFilesSelected={handleFiles}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files?.length) {
                      handleFiles(Array.from(e.dataTransfer.files));
                    }
                  }}
                />
              </motion.div>
            )}

            {/* Scène 2 : L'Atelier Studio de Marquage (Règle 35 : Pleine Largeur) */}
            {file && previewUrl && (
              <motion.div
                key="watermark-studio"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="w-full space-y-4"
              >
                {/* Header Studio unifié avec Métadonnées, Comparateur et Action Dock */}
                <WatermarkStudioHeader
                  file={file}
                  originalDims={originalDims}
                  sourceFormatIcon={SOURCE_IMAGE_FORMAT.icon}
                  onFullReset={handleFullReset}
                  isHoldingOriginal={isHoldingOriginal}
                  onToggleOriginal={() => setIsHoldingOriginal((prev) => !prev)}
                  isExporting={isExporting}
                  onExportWithFormat={handleExportWithFormat}
                  onFastExport={() => handleExportWithFormat('png')}
                  isFr={isFr}
                />

                {/* Split Workbench : Viewport interactif & Contrôles */}
                <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <WatermarkCanvasViewport
                    canvasRef={canvasRef}
                    viewportContainerRef={viewportContainerRef}
                    error={error}
                    isFr={isFr}
                  />

                  <WatermarkControlPanel
                    config={config}
                    setConfig={setConfig}
                    onTogglePosition={handleTogglePosition}
                    selectedFont={selectedFont}
                    colorSwatches={colorSwatches}
                    isFr={isFr}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>

      <ImageNextActionModal
        toolId="watermark-image"
        isOpen={isNextActionOpen}
        onClose={() => setIsNextActionOpen(false)}
        resultBlob={exportedResult?.blob}
        resultFilename={exportedResult?.filename}
      />
    </ToolPageLayout>
  );
}
