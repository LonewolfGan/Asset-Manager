import React, { useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { useFileDrop } from '@/hooks/use-file-drop';
import { ConversionDropzone, type ConversionFormat } from '@/components/conversion';
import { useFaviconWorkflow } from '@/hooks/use-favicon-workflow';
import { FaviconStudioWorkbench } from '@/components/favicon-generator/FaviconStudioWorkbench';

const SOURCE_IMAGE_FORMAT: ConversionFormat = {
  name: 'Image',
  extension: 'png',
  icon: '/icons/image.svg',
  color: '#FF6B35',
  subLabel: 'PNG, SVG, JPG, WebP, AVIF',
};

export default function FaviconGenerator() {
  const { t, locale } = useLocale();
  const isFr = locale === 'FR';

  const {
    file,
    dimensions,
    stageView,
    setStageView,
    previewShape,
    setPreviewShape,
    padding,
    setPadding,
    bgColor,
    setBgColor,
    browserTheme,
    setBrowserTheme,
    compositedUrl,
    isProcessing,
    error,
    result,
    activeCodeTab,
    setActiveCodeTab,
    isModified,
    handleFiles,
    handleResetAdjustments,
    handleFullReset,
    handleGenerateZip,
    handleDownloadSingle,
    handleDownloadCachedZip,
    activeCodeSnippet,
    htmlSnippet,
    webmanifestSnippet,
    handleDownloadManifestFile,
  } = useFaviconWorkflow(isFr);

  const handleFileSelect = useCallback(
    (selectedFile: File) => {
      handleFiles([selectedFile]);
    },
    [handleFiles]
  );

  const { isDragging, handleDragOver, handleDragLeave, handleDrop } = useFileDrop({
    onFileSelected: handleFileSelect,
    accept: 'image/png,image/jpeg,image/webp,image/svg+xml,image/avif',
  });

  const pageTitle = t.tools?.['favicon-generator']?.title ?? (isFr ? 'Générateur de Favicon' : 'Favicon Generator');
  const pageDesc =
    t.tools?.['favicon-generator']?.description ??
    (isFr
      ? "Atelier de conception et calibration d'icônes web. Générez vos packs de favicons multi-résolutions (.ico, PNG Retina, Apple Touch et manifestes PWA)."
      : 'Web icon studio. Generate complete multi-resolution favicon packs (.ico, Retina PNG, Apple Touch, and PWA manifests).');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.image, pageTitle]}
      title={pageTitle}
      description={pageDesc}
      seoSlug="favicon-generator"
    >
      <ToolWorkspace noGrid={true}>
        <div className="w-full">
          <AnimatePresence mode="wait">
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
                  title={isFr ? 'Glissez votre logo ou icône pour générer tous vos favicons' : 'Drag and drop your logo or icon to generate all favicons'}
                  description={isFr ? 'Résolution recommandée de 512×512 px minimum au format PNG, SVG, JPG, WebP ou AVIF.' : 'Recommended resolution 512×512 px minimum in PNG, SVG, JPG, WebP or AVIF.'}
                  buttonLabel={isFr ? 'Sélectionner une image' : 'Select an image'}
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,image/avif"
                  multiple={false}
                  isDragging={isDragging}
                  onFileSelected={handleFileSelect}
                  onFilesSelected={(files) => files[0] && handleFileSelect(files[0])}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                />
              </motion.div>
            )}

            {file && (
              <motion.div
                key="favicon-studio"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="w-full"
              >
                <FaviconStudioWorkbench
                  file={file}
                  dimensions={dimensions}
                  stageView={stageView}
                  onStageViewChange={setStageView}
                  previewShape={previewShape}
                  onShapeChange={setPreviewShape}
                  padding={padding}
                  onPaddingChange={setPadding}
                  bgColor={bgColor}
                  onBgColorChange={setBgColor}
                  browserTheme={browserTheme}
                  onBrowserThemeChange={setBrowserTheme}
                  compositedUrl={compositedUrl}
                  isProcessing={isProcessing}
                  error={error}
                  result={result}
                  isModified={isModified}
                  onResetAdjustments={handleResetAdjustments}
                  onFullReset={handleFullReset}
                  onGenerateZip={handleGenerateZip}
                  onDownloadSingle={handleDownloadSingle}
                  onDownloadCachedZip={handleDownloadCachedZip}
                  activeCodeTab={activeCodeTab}
                  onTabChange={setActiveCodeTab}
                  activeCodeSnippet={activeCodeSnippet}
                  htmlSnippet={htmlSnippet}
                  webmanifestSnippet={webmanifestSnippet}
                  handleDownloadManifestFile={handleDownloadManifestFile}
                  isFr={isFr}
                  sourceFormatIcon={SOURCE_IMAGE_FORMAT.icon}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
