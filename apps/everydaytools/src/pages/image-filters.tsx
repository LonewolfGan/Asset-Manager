import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { useFileDrop } from '@/hooks/use-file-drop';
import { downloadBlob } from '@/lib/download';
import {
  ConversionDropzone,
  ImageNextActionModal,
  type ConversionFormat,
} from '@/components/conversion';
import { FiltersTopBar } from '@/components/image-filters/FiltersTopBar';
import { FiltersViewport } from '@/components/image-filters/FiltersViewport';
import { FiltersConsoleSection } from '@/components/image-filters/FiltersConsoleSection';
import {
  ACCEPTED_IMAGE_FILTERS_MIMES,
  MAX_IMAGE_FILTERS_BYTES,
  getFilteredFilename,
} from '@/lib/image-filters-logic';
import type { OutputFormat } from '@/lib/image-filters-export';
import { createImageFiltersEngine } from '@/engine/engines/image-filters-engine';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { useImageFiltersState } from '@/hooks/use-image-filters-state';

const IMAGE_FORMAT: ConversionFormat = {
  name: 'Image',
  extension: 'png',
  icon: '/icons/image.svg',
  color: '#FF6B35',
  subLabel: 'PNG, JPEG, WebP, AVIF, TIFF',
};

export default function ImageFilters() {
  const { t, isFr } = useLocale();
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [exportedResult, setExportedResult] = useState<{ blob: Blob; filename: string } | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const {
    previewUrl,
    originalDims,
    settings,
    activePresetId,
    presetIntensity,
    consoleTab,
    setConsoleTab,
    viewMode,
    setViewMode,
    isHoldingOriginal,
    setIsHoldingOriginal,
    isExportMenuOpen,
    setIsExportMenuOpen,
    outputFormat,
    setOutputFormat,
    filmstripRef,
    scrollState,
    setFilmstripRef,
    updateScrollState,
    scrollFilmstrip,
    cssFilterString,
    formatOptions,
    hasModifications,
    handleSelectPreset,
    handleIntensityChange,
    handleAdjustChannel,
    handleResetChannel,
    handleResetAll,
    handleResetState,
  } = useImageFiltersState(selectedFile, isFr);

  const engine = useMemo(
    () =>
      createImageFiltersEngine({
        settings,
        presetId: activePresetId,
        presetIntensity,
        outputFormat,
        quality: 0.95,
        isFr,
      }),
    [settings, activePresetId, presetIntensity, outputFormat, isFr]
  );

  const {
    inputFile,
    isProcessing: isExporting,
    error,
    handleFileSelect: selectFileWorkflow,
    handleExecute,
    handleReset: resetWorkflow,
  } = useToolWorkflow<File, Blob>({
    engine,
    acceptedMimeTypes: ACCEPTED_IMAGE_FILTERS_MIMES,
    maxFileSizeBytes: MAX_IMAGE_FILTERS_BYTES,
    toolSlug: 'image-filters',
    category: 'image',
    autoConsumeHandoff: true,
  });

  const handleFileSelect = useCallback(
    (file: File) => {
      setSelectedFile(file);
      selectFileWorkflow(file);
    },
    [selectFileWorkflow]
  );

  const activeFile = inputFile || selectedFile;

  useEffect(() => {
    if (inputFile && inputFile !== selectedFile) {
      setSelectedFile(inputFile);
    }
  }, [inputFile, selectedFile]);

  const { isDragging, handleDragOver, handleDragLeave, handleDrop } = useFileDrop({
    onFileSelected: handleFileSelect,
  });

  const handleFiles = useCallback(
    (files: File[]) => {
      if (files.length > 0) {
        handleFileSelect(files[0]);
      }
    },
    [handleFileSelect]
  );

  const handleFullReset = useCallback(() => {
    resetWorkflow();
    setSelectedFile(null);
    handleResetState();
    setIsNextActionOpen(false);
    setExportedResult(null);
  }, [resetWorkflow, handleResetState]);

  const handleExportWithFormat = useCallback(
    async (format: OutputFormat) => {
      if (!activeFile) return;
      engine.defaultOptions.outputFormat = format;
      setOutputFormat(format);
      setIsExportMenuOpen(false);

      const res = await handleExecute();

      if (res?.data) {
        const targetExt = formatOptions.find((f) => f.value === format)?.ext || 'png';
        const outName = res.filename || getFilteredFilename(activeFile.name, activePresetId, targetExt);
        downloadBlob(res.data, outName);
        setExportedResult({ blob: res.data, filename: outName });
        setTimeout(() => {
          setIsNextActionOpen(true);
        }, 450);
      }
    },
    [activeFile, activePresetId, engine, formatOptions, handleExecute, setOutputFormat, setIsExportMenuOpen]
  );

  const titleText =
    t.tools?.['image-filters']?.title ??
    (isFr ? 'Filtres & Effets de Couleur' : 'Filters & Color Effects');
  const descText =
    t.tools?.['image-filters']?.description ??
    (isFr
      ? "Studio de color grading photographique haute fidélité avec 27 presets esthétiques en temps réel et console d'ajustements tactiles."
      : 'High-fidelity photographic color grading studio with 27 real-time aesthetic presets and tactile adjustment console.');

  return (
    <ToolPageLayout
      breadcrumb={[
        t.nav?.breadcrumb?.home ?? (isFr ? 'Accueil' : 'Home'),
        isFr ? 'Outils Image' : 'Image Tools',
        titleText,
      ]}
      title={titleText}
      description={descText}
      seoSlug="image-filters"
    >
      <ToolWorkspace noGrid={true}>
        <div className="w-full">
          <AnimatePresence mode="wait">
            {!activeFile && (
              <motion.div
                key="upload-scene"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="w-full max-w-5xl mx-auto"
              >
                <ConversionDropzone
                  sourceFormat={IMAGE_FORMAT}
                  title={
                    isFr
                      ? 'Glissez une photo pour ouvrir le studio de filtres'
                      : 'Drop a photo to open the filter studio'
                  }
                  description={
                    isFr
                      ? 'Explorez 27 presets argentiques, vintage, cinéma et noir & blanc avec console tactile.'
                      : 'Explore 27 legendary film, vintage, cinema, and black & white presets with tactile console.'
                  }
                  buttonLabel={isFr ? 'Sélectionner une photo' : 'Select a photo'}
                  accept={ACCEPTED_IMAGE_FILTERS_MIMES.join(',')}
                  multiple={false}
                  isDragging={isDragging}
                  onFilesSelected={handleFiles}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                />
              </motion.div>
            )}

            {activeFile && previewUrl && (
              <motion.div
                key="darkroom-studio"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="w-full space-y-4"
              >
                <FiltersTopBar
                  file={activeFile}
                  originalDims={originalDims}
                  imageFormat={IMAGE_FORMAT}
                  viewMode={viewMode}
                  onViewModeChange={setViewMode}
                  hasModifications={hasModifications}
                  onResetAll={handleResetAll}
                  onFullReset={handleFullReset}
                  isExportMenuOpen={isExportMenuOpen}
                  setIsExportMenuOpen={setIsExportMenuOpen}
                  isExporting={isExporting}
                  onExportWithFormat={handleExportWithFormat}
                  formatOptions={formatOptions}
                  isFr={isFr}
                />

                <FiltersViewport
                  previewUrl={previewUrl}
                  cssFilterString={cssFilterString}
                  viewMode={viewMode}
                  isHoldingOriginal={isHoldingOriginal}
                  setIsHoldingOriginal={setIsHoldingOriginal}
                  error={error}
                  isFr={isFr}
                />

                <FiltersConsoleSection
                  consoleTab={consoleTab}
                  setConsoleTab={setConsoleTab}
                  previewUrl={previewUrl}
                  activePresetId={activePresetId}
                  presetIntensity={presetIntensity}
                  onSelectPreset={handleSelectPreset}
                  onIntensityChange={handleIntensityChange}
                  filmstripRef={setFilmstripRef}
                  scrollState={scrollState}
                  onScrollFilmstrip={scrollFilmstrip}
                  onUpdateScrollState={updateScrollState}
                  settings={settings}
                  onAdjustChannel={handleAdjustChannel}
                  onResetChannel={handleResetChannel}
                  isFr={isFr}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>

      <ImageNextActionModal
        isOpen={isNextActionOpen}
        onClose={() => setIsNextActionOpen(false)}
        toolId="image-filters"
        resultBlob={exportedResult?.blob}
        resultFilename={exportedResult?.filename}
      />
    </ToolPageLayout>
  );
}
