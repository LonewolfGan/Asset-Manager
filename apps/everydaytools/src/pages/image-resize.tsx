import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { useFileDrop } from '@/hooks/use-file-drop';
import { downloadBlob } from '@/lib/download';
import { ConversionDropzone, ImageNextActionModal } from '@/components/conversion';
import {
  type ResizeResult,
  IMAGE_FORMAT,
  getStandardPresets,
  validateResizeDimensions,
  MAX_IMAGE_RESIZE_BYTES,
} from '@/lib/image-resize-logic';
import { useImageResizeDimensions } from '@/hooks/use-image-resize-dimensions';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  createImageResizeEngine,
  type ImageResizeMetadata,
} from '@/engine/engines/image-resize-engine';
import { ImageResizeWorkbench } from '@/components/image-resize/ImageResizeWorkbench';
import { ImageResizeResultScene } from '@/components/image-resize/ImageResizeResultScene';

const ACCEPTED_MIMES = [
  'image/jpeg', 'image/png', 'image/webp', 'image/avif',
  '.jpg', '.jpeg', '.png', '.webp', '.avif',
];

export default function ImageResize() {
  const { t, isFr } = useLocale();
  const standardPresets = useMemo(() => getStandardPresets(isFr), [isFr]);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultPreviewUrl, setResultPreviewUrl] = useState<string | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const dimensions = useImageResizeDimensions(origW, origH);

  const engine = useMemo(
    () => createImageResizeEngine({
      targetW: dimensions.targetW, targetH: dimensions.targetH,
      mode: dimensions.mode, percentage: dimensions.percentage, isFr,
    }),
    [dimensions.targetW, dimensions.targetH, dimensions.mode, dimensions.percentage, isFr]
  );

  const {
    inputFile, result, isProcessing, error,
    handleFileSelect, handleExecute, handleReset: resetWorkflow,
    setResult, setError,
  } = useToolWorkflow<File, Blob>({
    engine,
    acceptedMimeTypes: ACCEPTED_MIMES,
    maxFileSizeBytes: MAX_IMAGE_RESIZE_BYTES,
    toolSlug: 'image-resize',
    category: 'image',
    autoConsumeHandoff: true,
  });

  const { setDimensionsFromImage } = dimensions;

  // Keep previewUrl and natural dimensions reactive to inputFile
  useEffect(() => {
    if (!inputFile) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setOrigW(0);
      setOrigH(0);
      return;
    }
    const objectUrl = URL.createObjectURL(inputFile);
    setPreviewUrl(objectUrl);
    const img = new Image();
    img.onload = () => {
      const nw = img.naturalWidth || 1000;
      const nh = img.naturalHeight || 1000;
      setOrigW(nw);
      setOrigH(nh);
      setDimensionsFromImage(nw, nh);
    };
    img.onerror = () => {
      setError(isFr ? 'Impossible de lire les dimensions de cette image.' : 'Unable to read the dimensions of this image.');
    };
    img.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [inputFile, isFr, setError, setDimensionsFromImage]);

  // Keep result preview URL reactive to completed result
  useEffect(() => {
    if (!result?.data) {
      if (resultPreviewUrl) URL.revokeObjectURL(resultPreviewUrl);
      setResultPreviewUrl(null);
      return;
    }
    const resUrl = URL.createObjectURL(result.data);
    setResultPreviewUrl(resUrl);
    return () => URL.revokeObjectURL(resUrl);
  }, [result]);

  const resizeResult: ResizeResult | null = useMemo(() => {
    if (!result?.data || !inputFile) return null;
    const meta = result.metadata as ImageResizeMetadata | undefined;
    return {
      blob: result.data,
      filename: result.filename,
      sizeBefore: (meta?.sizeBefore as number) ?? result.originalSize ?? inputFile.size,
      sizeAfter: (meta?.sizeAfter as number) ?? result.resultSize ?? result.data.size,
      finalW: (meta?.finalW as number) ?? dimensions.targetW,
      finalH: (meta?.finalH as number) ?? dimensions.targetH,
    };
  }, [result, inputFile, dimensions.targetW, dimensions.targetH]);

  const { isDragging, handleDragOver, handleDragLeave, handleDrop } = useFileDrop({
    onFileSelected: handleFileSelect,
    accept: 'image/jpeg,image/png,image/webp,image/avif',
  });

  const handleProcessResize = useCallback(() => {
    const dimValidation = validateResizeDimensions(dimensions.targetW, dimensions.targetH);
    if (!dimValidation.valid) {
      setError(isFr ? 'Les dimensions doivent être comprises entre 1 et 10 000 px.' : 'Dimensions must be between 1 and 10,000 px.');
      return;
    }
    handleExecute();
  }, [dimensions.targetW, dimensions.targetH, handleExecute, setError, isFr]);

  const handleDownload = useCallback(() => {
    if (!resizeResult) return;
    downloadBlob(resizeResult.blob, resizeResult.filename);
    setTimeout(() => setIsNextActionOpen(true), 450);
  }, [resizeResult]);

  const handleFullReset = useCallback(() => {
    resetWorkflow();
    setIsNextActionOpen(false);
  }, [resetWorkflow]);

  const handleBackToEditor = useCallback(() => setResult(null), [setResult]);

  const titleText = t.tools?.['image-resize']?.title ?? (isFr ? 'Redimensionner une image' : 'Resize Image');
  const descText = t.tools?.['image-resize']?.description ?? (isFr
    ? 'Redimensionnez vos images en pixels ou en pourcentage avec un atelier visuel réactif en direct.'
    : 'Resize your images in pixels or percentage with a live reactive visual workbench.');

  return (
    <ToolPageLayout
      breadcrumb={[t.nav?.breadcrumb?.home ?? (isFr ? 'Accueil' : 'Home'), isFr ? 'Outils Image' : 'Image Tools', titleText]}
      title={titleText}
      description={descText}
      seoSlug="image-resize"
    >
      <ToolWorkspace noGrid>
        <div className="w-full">
          {/* Alerte Erreur */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-between gap-3 text-sm max-w-5xl mx-auto shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle size={18} className="shrink-0 text-red-500" />
                  <span className="font-medium">{error}</span>
                </div>
                <button
                  type="button" onClick={() => setError(null)}
                  className="text-xs font-semibold uppercase tracking-wider opacity-70 hover:opacity-100 transition-opacity px-2 py-1 cursor-pointer"
                >
                  {isFr ? 'Fermer' : 'Close'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {/* SCÈNE 1 : DROPZONE CANONIQUE */}
            {!inputFile && (
              <motion.div
                key="dropzone-scene" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }} className="w-full max-w-5xl mx-auto"
              >
                <ConversionDropzone
                  sourceFormat={IMAGE_FORMAT} title={titleText}
                  description={isFr ? 'Glissez-déposez votre image ici (JPEG, PNG, WebP, AVIF) ou cliquez pour parcourir votre appareil.' : 'Drag and drop your image here (JPEG, PNG, WebP, AVIF) or click to browse your device.'}
                  buttonLabel={isFr ? 'Sélectionner une image' : 'Select an image'}
                  accept="image/jpeg,image/png,image/webp,image/avif" isDragging={isDragging}
                  onFileSelected={handleFileSelect} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
                />
              </motion.div>
            )}

            {/* SCÈNE 2 : L'ATELIER STUDIO OUVERT */}
            {inputFile && !resizeResult && (
              <ImageResizeWorkbench
                key="studio-scene" file={inputFile} previewUrl={previewUrl}
                origW={origW} origH={origH} mode={dimensions.mode} onModeChange={dimensions.setMode}
                width={dimensions.width} height={dimensions.height}
                onWidthChange={dimensions.handleWidthChange} onHeightChange={dimensions.handleHeightChange}
                lockRatio={dimensions.lockRatio} onToggleLockRatio={() => dimensions.setLockRatio(!dimensions.lockRatio)}
                percentage={dimensions.percentage} onPercentageChange={dimensions.handlePercentageChange}
                selectedPresetId={dimensions.selectedPresetId} standardPresets={standardPresets}
                onPresetSelect={dimensions.handlePresetSelect} onResetDimensions={dimensions.handleResetDimensions}
                targetW={dimensions.targetW} targetH={dimensions.targetH} isModified={dimensions.isModified}
                visualScaleFactor={dimensions.visualScaleFactor} targetRatioLabel={dimensions.targetRatioLabel}
                isProcessing={isProcessing} onFullReset={handleFullReset} onProcessResize={handleProcessResize} isFr={isFr}
              />
            )}

            {/* SCÈNE 3 : SCÈNE DE RÉSULTAT COMPACTE & DIRECTE */}
            {inputFile && resizeResult && !isProcessing && (
              <ImageResizeResultScene
                key="result-scene" result={resizeResult} resultPreviewUrl={resultPreviewUrl}
                origW={origW} origH={origH} originalRatioLabel={dimensions.originalRatioLabel}
                onDownload={handleDownload} onBackToEditor={handleBackToEditor} onFullReset={handleFullReset} isFr={isFr}
              />
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>

      <ImageNextActionModal
        toolId="image-resize" isOpen={isNextActionOpen} onClose={() => setIsNextActionOpen(false)}
        resultBlob={resizeResult?.blob} resultFilename={resizeResult?.filename}
      />
    </ToolPageLayout>
  );
}
