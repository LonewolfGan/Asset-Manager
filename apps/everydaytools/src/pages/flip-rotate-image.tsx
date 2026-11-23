import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { useFileDrop } from '@/hooks/use-file-drop';
import { downloadBlob } from '@/lib/download';
import {
  ConversionDropzone,
  ImageNextActionModal,
} from '@/components/conversion';
import { FlipRotateWorkbench } from '@/components/flip-rotate';
import {
  IMAGE_FORMAT,
  FORMAT_OPTIONS,
} from '@/lib/flip-rotate-format-logic';
import {
  ACCEPTED_FLIP_ROTATE_MIMES,
  MAX_FLIP_ROTATE_BYTES,
  getOutputFilename,
} from '@/lib/flip-rotate-logic';
import { createFlipRotateEngine } from '@/engine/engines/flip-rotate-engine';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { useFlipRotateState } from '@/hooks/use-flip-rotate-state';

export default function FlipRotateImage() {
  const { t, isFr } = useLocale();
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [exportedResult, setExportedResult] = useState<{ blob: Blob; filename: string } | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const {
    rotation,
    flipH,
    flipV,
    outputFormat,
    previewUrl,
    currentDims,
    hasTransform,
    imgRef,
    isDraggingRotation,
    setOutputFormat,
    rotateLeft,
    rotateRight,
    rotate180,
    toggleFlipH,
    toggleFlipV,
    handleResetTransform,
    handleResetState,
    handleRotatePointerDown,
    handleRotatePointerMove,
    handleRotatePointerUp,
  } = useFlipRotateState(selectedFile);

  const engine = useMemo(
    () => createFlipRotateEngine({ rotation, flipH, flipV, outputFormat, isFr }),
    [rotation, flipH, flipV, outputFormat, isFr]
  );

  const {
    inputFile,
    isProcessing,
    error,
    handleFileSelect: selectFileWorkflow,
    handleExecute,
    handleReset: resetWorkflow,
  } = useToolWorkflow<File, Blob>({
    engine,
    acceptedMimeTypes: ACCEPTED_FLIP_ROTATE_MIMES,
    maxFileSizeBytes: MAX_FLIP_ROTATE_BYTES,
    toolSlug: 'flip-rotate-image',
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

  // Sync handoff auto-consumed file
  React.useEffect(() => {
    if (inputFile && inputFile !== selectedFile) {
      setSelectedFile(inputFile);
    }
  }, [inputFile, selectedFile]);

  const { isDragging, handleDragOver, handleDragLeave, handleDrop } = useFileDrop({
    onFileSelected: handleFileSelect,
  });

  const handleFullReset = useCallback(() => {
    resetWorkflow();
    setSelectedFile(null);
    handleResetState();
    setIsNextActionOpen(false);
    setExportedResult(null);
  }, [resetWorkflow, handleResetState]);

  const handleDownload = useCallback(async () => {
    if (!activeFile) return;

    const res = await handleExecute();

    if (res?.data) {
      const ext = FORMAT_OPTIONS.find((o) => o.value === outputFormat)?.ext ?? 'png';
      const filename = res.filename || getOutputFilename(activeFile.name, ext);
      downloadBlob(res.data, filename);
      setExportedResult({ blob: res.data, filename });
      setTimeout(() => {
        setIsNextActionOpen(true);
      }, 450);
    }
  }, [activeFile, handleExecute, outputFormat]);

  const titleText =
    t.tools?.['flip-rotate-image']?.title ??
    (isFr ? 'Pivoter et retourner une image' : 'Rotate & Flip Image');
  const descText =
    t.tools?.['flip-rotate-image']?.description ??
    (isFr
      ? "Ajustez l'orientation libre ou par crans et l'effet miroir avec prévisualisation en temps réel."
      : 'Adjust free or fixed orientation and mirror flip with real-time preview.');

  return (
    <ToolPageLayout
      breadcrumb={[
        t.nav?.breadcrumb?.home ?? (isFr ? 'Accueil' : 'Home'),
        isFr ? 'Outils Image' : 'Image Tools',
        titleText,
      ]}
      title={titleText}
      description={descText}
      seoSlug="flip-rotate-image"
    >
      <ToolWorkspace noGrid>
        <div className="w-full space-y-6">
          <AnimatePresence mode="wait">
            {/* Scène 1 : Dropzone canonique */}
            {!activeFile && (
              <motion.div
                key="dropzone-screen"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="w-full max-w-5xl mx-auto"
              >
                <ConversionDropzone
                  sourceFormat={IMAGE_FORMAT}
                  title={titleText}
                  description={
                    isFr
                      ? 'Déposez votre fichier pour modifier son orientation et son axe miroir.'
                      : 'Drop your file to adjust its orientation and mirror flip.'
                  }
                  buttonLabel={isFr ? 'Parcourir les fichiers' : 'Browse files'}
                  accept={ACCEPTED_FLIP_ROTATE_MIMES.join(',')}
                  multiple={false}
                  isDragging={isDragging}
                  onFileSelected={handleFileSelect}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                />
              </motion.div>
            )}

            {/* Scène 2 : Atelier studio pleine largeur */}
            {activeFile && (
              <FlipRotateWorkbench
                file={activeFile}
                previewUrl={previewUrl || ''}
                imgRef={imgRef}
                currentDims={currentDims}
                rotation={rotation}
                flipH={flipH}
                flipV={flipV}
                outputFormat={outputFormat}
                hasTransform={hasTransform}
                isDraggingRotation={isDraggingRotation}
                isProcessing={isProcessing}
                error={error}
                isFr={isFr}
                onFullReset={handleFullReset}
                onRotateLeft={rotateLeft}
                onRotateRight={rotateRight}
                onRotate180={rotate180}
                onToggleFlipH={toggleFlipH}
                onToggleFlipV={toggleFlipV}
                onFormatChange={setOutputFormat}
                onResetTransform={handleResetTransform}
                onDownload={handleDownload}
                onRotatePointerDown={handleRotatePointerDown}
                onRotatePointerMove={handleRotatePointerMove}
                onRotatePointerUp={handleRotatePointerUp}
              />
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>

      <ImageNextActionModal
        toolId="flip-rotate-image"
        isOpen={isNextActionOpen}
        onClose={() => setIsNextActionOpen(false)}
        resultBlob={exportedResult?.blob}
        resultFilename={exportedResult?.filename}
      />
    </ToolPageLayout>
  );
}
