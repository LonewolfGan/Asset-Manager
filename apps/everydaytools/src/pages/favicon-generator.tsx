import React, { useMemo, useEffect, useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { useFileDrop } from '@/hooks/use-file-drop';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { createFaviconGeneratorEngine } from '@/engine/engines/favicon-generator-engine';
import { useFaviconState, type FaviconWorkflowResult } from '@/hooks/use-favicon-state';
import { ConversionDropzone, type ConversionFormat } from '@/components/conversion';
import { FaviconTopBar } from '@/components/favicon-generator/FaviconTopBar';
import { FaviconControlBar } from '@/components/favicon-generator/FaviconControlBar';
import { FaviconAlerts } from '@/components/favicon-generator/FaviconAlerts';
import { FaviconBrowserPreview } from '@/components/favicon-generator/FaviconBrowserPreview';
import { FaviconMobilePreview } from '@/components/favicon-generator/FaviconMobilePreview';
import { FaviconSearchPreview } from '@/components/favicon-generator/FaviconSearchPreview';
import { FaviconSizesGrid } from '@/components/favicon-generator/FaviconSizesGrid';
import { FaviconCodePanel } from '@/components/favicon-generator/FaviconCodePanel';
import {
  ACCEPTED_FAVICON_MIMES,
  MAX_FAVICON_IMAGE_BYTES,
} from '@/lib/favicon-logic';
import { downloadBlob } from '@/lib/download';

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

  const [cachedResult, setCachedResult] = useState<FaviconWorkflowResult | null>(null);
  const [stagedFile, setStagedFile] = useState<File | null>(null);

  const state = useFaviconState(stagedFile, isFr);

  const engine = useMemo(
    () =>
      createFaviconGeneratorEngine({
        padding: state.padding,
        bgColor: state.bgColor,
        shape: state.previewShape,
        isFr,
      }),
    [state.padding, state.bgColor, state.previewShape, isFr]
  );

  const {
    inputFile: file,
    isProcessing,
    error,
    handleFileSelect: handleWorkflowFileSelect,
    handleExecute,
    handleReset: resetWorkflow,
  } = useToolWorkflow<File, Blob>({
    engine,
    toolSlug: 'favicon-generator',
    category: 'image',
    acceptedMimeTypes: ACCEPTED_FAVICON_MIMES,
    maxFileSizeBytes: MAX_FAVICON_IMAGE_BYTES,
    autoConsumeHandoff: true,
  });

  useEffect(() => {
    if (file && file !== stagedFile) {
      setStagedFile(file);
    }
  }, [file, stagedFile]);

  const handleFileSelect = useCallback(
    (selectedFile: File) => {
      setStagedFile(selectedFile);
      return handleWorkflowFileSelect(selectedFile);
    },
    [handleWorkflowFileSelect]
  );

  const { isDragging, handleDragOver, handleDragLeave, handleDrop } = useFileDrop({
    onFileSelected: handleFileSelect,
    accept: ACCEPTED_FAVICON_MIMES,
  });

  const rawBase = file ? file.name.replace(/\.[^.]+$/, '') || 'favicon' : 'favicon';
  const zipFilename = `${rawBase}_favicons.zip`;

  const handleGenerateZip = useCallback(async () => {
    if (!stagedFile) return;
    try {
      const res = await handleExecute(stagedFile);
      if (res?.data) {
        downloadBlob(res.data, zipFilename);
        setCachedResult({
          blob: res.data,
          filename: zipFilename,
          sizeBefore: stagedFile.size,
          sizeAfter: res.data.size,
        });
      }
    } catch {
      // Error is caught and surfaced via useToolWorkflow error
    }
  }, [handleExecute, stagedFile, zipFilename]);

  const handleDownloadCachedZip = useCallback(() => {
    if (cachedResult?.blob) {
      downloadBlob(cachedResult.blob, cachedResult.filename);
    }
  }, [cachedResult]);

  const handleFullReset = useCallback(() => {
    setStagedFile(null);
    state.resetState();
    setCachedResult(null);
    resetWorkflow();
  }, [state, resetWorkflow]);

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
                className="w-full space-y-6"
              >
                <FaviconTopBar
                  file={file}
                  dimensions={state.dimensions}
                  stageView={state.stageView}
                  onStageViewChange={state.setStageView}
                  isModified={state.isModified}
                  isProcessing={isProcessing}
                  onFullReset={handleFullReset}
                  onResetAdjustments={state.handleResetAdjustments}
                  onGenerateZip={handleGenerateZip}
                  isFr={isFr}
                  sourceFormatIcon={SOURCE_IMAGE_FORMAT.icon}
                />

                <FaviconAlerts
                  error={error}
                  result={cachedResult}
                  onRetry={handleGenerateZip}
                  onDownloadCachedZip={handleDownloadCachedZip}
                  isFr={isFr}
                />

                <div className="w-full space-y-4">
                  <FaviconControlBar
                    previewShape={state.previewShape}
                    onShapeChange={state.setPreviewShape}
                    padding={state.padding}
                    onPaddingChange={state.setPadding}
                    bgColor={state.bgColor}
                    onBgColorChange={state.setBgColor}
                    stageView={state.stageView}
                    browserTheme={state.browserTheme}
                    onBrowserThemeChange={state.setBrowserTheme}
                    isFr={isFr}
                  />

                  <div className="w-full min-h-[440px] rounded-2xl bg-zinc-100/60 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-white/10 p-6 sm:p-10 flex flex-col justify-center items-center shadow-xs">
                    {state.stageView === 'browser' && (
                      <FaviconBrowserPreview compositedUrl={state.compositedUrl} browserTheme={state.browserTheme} isFr={isFr} />
                    )}
                    {state.stageView === 'mobile' && (
                      <FaviconMobilePreview compositedUrl={state.compositedUrl} isFr={isFr} />
                    )}
                    {state.stageView === 'search' && (
                      <FaviconSearchPreview compositedUrl={state.compositedUrl} isFr={isFr} />
                    )}
                    {state.stageView === 'manifest' && (
                      <FaviconSizesGrid compositedUrl={state.compositedUrl} onDownloadSingle={state.handleDownloadSingle} isFr={isFr} />
                    )}
                    {state.stageView === 'code' && (
                      <FaviconCodePanel
                        activeCodeTab={state.activeCodeTab}
                        onTabChange={state.setActiveCodeTab}
                        activeCodeSnippet={state.activeCodeSnippet}
                        onDownloadManifestFile={state.handleDownloadManifestFile}
                        isFr={isFr}
                      />
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
