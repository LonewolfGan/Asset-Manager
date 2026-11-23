import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import {
  ConversionDropzone,
  ImageNextActionModal,
  type ConversionFormat,
} from '@/components/conversion';
import { useLocale } from '@/hooks/use-locale';
import { useFileDrop } from '@/hooks/use-file-drop';
import { downloadBlob } from '@/lib/download';
import { WatermarkWorkbench } from '@/components/watermark-image';
import {
  ACCEPTED_WATERMARK_IMAGE_MIMES,
  MAX_WATERMARK_IMAGE_BYTES,
  getWatermarkedFilename,
  type OutputFormat,
} from '@/lib/watermark-logic';
import { createWatermarkImageEngine } from '@/engine/engines/watermark-image-engine';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { useWatermarkImageState } from '@/hooks/use-watermark-image-state';

const SOURCE_IMAGE_FORMAT: ConversionFormat = {
  name: 'Image',
  extension: 'png',
  icon: '/icons/image.svg',
  color: '#FF6B35',
  subLabel: 'PNG, JPEG, WebP, AVIF, TIFF',
};

export default function WatermarkImage() {
  const { t, isFr } = useLocale();
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [exportedResult, setExportedResult] = useState<{ blob: Blob; filename: string } | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const {
    config,
    outputFormat,
    previewUrl,
    originalDims,
    isHoldingOriginal,
    isExportMenuOpen,
    canvasRef,
    viewportContainerRef,
    hasModifications,
    selectedFont,
    colorSwatches,
    setConfig,
    setOutputFormat,
    setIsHoldingOriginal,
    setIsExportMenuOpen,
    handleResetConfig,
    handleResetState,
    handleTogglePosition,
  } = useWatermarkImageState(selectedFile);

  const engine = useMemo(
    () => createWatermarkImageEngine({ config, outputFormat, quality: 0.94, isFr }),
    [config, outputFormat, isFr]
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
    acceptedMimeTypes: ACCEPTED_WATERMARK_IMAGE_MIMES,
    maxFileSizeBytes: MAX_WATERMARK_IMAGE_BYTES,
    toolSlug: 'watermark-image',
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
    async (fmt: OutputFormat) => {
      if (!activeFile) return;
      engine.defaultOptions.outputFormat = fmt;
      setOutputFormat(fmt);
      setIsExportMenuOpen(false);

      const res = await handleExecute();

      if (res?.data) {
        const filename = res.filename || getWatermarkedFilename(activeFile.name, fmt);
        downloadBlob(res.data, filename);
        setExportedResult({ blob: res.data, filename });
        setTimeout(() => {
          setIsNextActionOpen(true);
        }, 450);
      }
    },
    [activeFile, engine, handleExecute, setOutputFormat, setIsExportMenuOpen]
  );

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
                  accept={ACCEPTED_WATERMARK_IMAGE_MIMES.join(',')}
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
              <WatermarkWorkbench
                file={activeFile}
                originalDims={originalDims}
                config={config}
                setConfig={setConfig}
                onTogglePosition={handleTogglePosition}
                selectedFont={selectedFont}
                colorSwatches={colorSwatches}
                hasModifications={hasModifications}
                isHoldingOriginal={isHoldingOriginal}
                setIsHoldingOriginal={setIsHoldingOriginal}
                isExportMenuOpen={isExportMenuOpen}
                setIsExportMenuOpen={setIsExportMenuOpen}
                isExporting={isExporting}
                error={error}
                canvasRef={canvasRef}
                viewportContainerRef={viewportContainerRef}
                isFr={isFr}
                onFullReset={handleFullReset}
                onResetConfig={handleResetConfig}
                onExportWithFormat={handleExportWithFormat}
              />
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
