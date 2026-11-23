import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import { useLocale } from '@/hooks/use-locale';
import { useFileDrop } from '@/hooks/use-file-drop';
import { downloadBlob } from '@/lib/download';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { ConversionDropzone } from '../components/conversion/ConversionDropzone';
import { ImageNextActionModal } from '../components/conversion/ImageNextActionModal';
import { ImageCropWorkbench } from '../components/image-crop/ImageCropWorkbench';
import { ImageCropResultShowcase } from '../components/image-crop/ImageCropResultShowcase';
import {
  IMAGE_FORMAT,
  MAX_IMAGE_CROP_BYTES,
  ACCEPTED_CROP_MIMES,
  type CropResult,
} from '../lib/image-crop-logic';
import {
  createImageCropEngine,
  type ImageCropMetadata,
} from '@/engine/engines/image-crop-engine';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { useImageCropState } from '../hooks/use-image-crop-state';

export default function ImageCrop() {
  const { t, isFr } = useLocale();
  const isFrRef = useRef(isFr);
  isFrRef.current = isFr;

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultPreviewUrl, setResultPreviewUrl] = useState<string | null>(null);
  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const cropState = useImageCropState(origW, origH);
  const { crop, resetCropToImage, resetCropState } = cropState;

  const engine = useMemo(
    () => createImageCropEngine({ crop, isFr }),
    [crop, isFr]
  );

  const {
    inputFile,
    result,
    isProcessing,
    error,
    handleFileSelect,
    handleExecute,
    handleReset: resetWorkflow,
    setResult,
    setError,
  } = useToolWorkflow<File, Blob>({
    engine,
    acceptedMimeTypes: ACCEPTED_CROP_MIMES,
    maxFileSizeBytes: MAX_IMAGE_CROP_BYTES,
    toolSlug: 'image-crop',
    category: 'image',
    autoConsumeHandoff: true,
  });

  const { isDragging, handleDragOver, handleDragLeave, handleDrop } = useFileDrop({
    onFileSelected: handleFileSelect,
  });

  useEffect(() => {
    if (!inputFile) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setImgObj(null);
      setOrigW(0);
      setOrigH(0);
      return;
    }
    const objectUrl = URL.createObjectURL(inputFile);
    setPreviewUrl(objectUrl);
    const img = new Image();
    img.onload = () => {
      const nw = img.naturalWidth || 800;
      const nh = img.naturalHeight || 600;
      setImgObj(img);
      setOrigW(nw);
      setOrigH(nh);
      resetCropToImage(nw, nh);
    };
    img.onerror = () => {
      setError(
        isFrRef.current
          ? 'Impossible de lire les dimensions de cette image.'
          : 'Unable to read the dimensions of this image.'
      );
    };
    img.src = objectUrl;
    return () => URL.revokeObjectURL(objectUrl);
  }, [inputFile, setError, resetCropToImage]);

  useEffect(() => {
    if (!result?.data) {
      if (resultPreviewUrl) URL.revokeObjectURL(resultPreviewUrl);
      setResultPreviewUrl(null);
      return;
    }
    const resUrl = URL.createObjectURL(result.data);
    setResultPreviewUrl(resUrl);
    return () => URL.revokeObjectURL(resUrl);
  }, [result?.data]);

  const cropResult: CropResult | null = useMemo(() => {
    if (!result?.data || !inputFile) return null;
    const meta = (result.metadata ?? engine.lastMetadata) as ImageCropMetadata | null;
    const outputFilename = inputFile.name.replace(/\.(png|jpe?g|webp|avif)$/i, '_cropped.$1');
    const finalFilename = meta?.filename ?? (outputFilename !== inputFile.name ? outputFilename : `cropped_${inputFile.name}`);
    return {
      blob: result.data,
      filename: finalFilename,
      sizeBefore: inputFile.size,
      sizeAfter: result.data.size,
      finalW: meta?.finalW ?? Math.round(crop.w),
      finalH: meta?.finalH ?? Math.round(crop.h),
    };
  }, [result?.data, result?.metadata, inputFile, engine.lastMetadata, crop.w, crop.h]);

  const handleDownload = useCallback(() => {
    if (!cropResult) return;
    downloadBlob(cropResult.blob, cropResult.filename);
    setTimeout(() => setIsNextActionOpen(true), 450);
  }, [cropResult]);

  const handleFullReset = useCallback(() => {
    resetWorkflow();
    setImgObj(null);
    setOrigW(0);
    setOrigH(0);
    resetCropState();
    setIsNextActionOpen(false);
  }, [resetWorkflow, resetCropState]);

  const handleBackToEditor = useCallback(() => {
    setResult(null);
  }, [setResult]);

  const titleText = t.tools?.['image-crop']?.title ?? (isFr ? 'Recadrer une image' : 'Crop Image');
  const descText =
    t.tools?.['image-crop']?.description ??
    (isFr
      ? 'Atelier photographique de recadrage précis avec ratios prédéfinis et vue studio cinématique.'
      : 'Precise photo cropping studio with aspect ratios and cinematic workbench.');

  return (
    <ToolPageLayout
      breadcrumb={[
        t.nav?.breadcrumb?.home ?? (isFr ? 'Accueil' : 'Home'),
        isFr ? 'Outils Image' : 'Image Tools',
        titleText,
      ]}
      title={titleText}
      description={descText}
      seoSlug="image-crop"
    >
      <ToolWorkspace noGrid>
        <div className="w-full">
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-between gap-3 text-sm max-w-5xl mx-auto shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle size={18} className="shrink-0 text-red-500" />
                  <span className="font-medium">{error}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-xs font-semibold uppercase tracking-wider opacity-70 hover:opacity-100 transition-opacity px-2 py-1 cursor-pointer"
                >
                  {isFr ? 'Fermer' : 'Close'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {!inputFile && (
              <motion.div
                key="dropzone-scene"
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
                      ? 'Glissez-déposez votre image ici (JPEG, PNG, WebP, AVIF) ou cliquez pour parcourir votre appareil.'
                      : 'Drag and drop your image here (JPEG, PNG, WebP, AVIF) or click to browse your device.'
                  }
                  buttonLabel={isFr ? 'Sélectionner une image' : 'Select an image'}
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  isDragging={isDragging}
                  onFileSelected={handleFileSelect}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                />
              </motion.div>
            )}

            {inputFile && !cropResult && (
              <motion.div
                key="studio-scene"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="w-full space-y-6"
              >
                <ImageCropWorkbench
                  file={inputFile}
                  origW={origW}
                  origH={origH}
                  isModified={cropState.isModified}
                  isProcessing={isProcessing}
                  isFr={isFr}
                  onFullReset={handleFullReset}
                  onResetCrop={cropState.handleResetCrop}
                  onProcessCrop={handleExecute}
                  imgObj={imgObj}
                  crop={cropState.crop}
                  setCrop={cropState.setCrop}
                  aspectRatio={cropState.aspectRatio}
                  onCenterCrop={cropState.handleCenterCrop}
                  onMaximizeCrop={cropState.handleMaximizeCrop}
                  onSelectAspectPreset={cropState.handleSelectAspectPreset}
                  onSwapOrientation={cropState.handleSwapOrientation}
                  croppedRatioLabel={cropState.croppedRatioLabel}
                  surfaceRetainedPct={cropState.surfaceRetainedPct}
                />
              </motion.div>
            )}

            {inputFile && cropResult && !isProcessing && (
              <motion.div
                key="result-scene"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
                className="w-full"
              >
                <ImageCropResultShowcase
                  result={cropResult}
                  resultPreviewUrl={resultPreviewUrl}
                  origW={origW}
                  origH={origH}
                  originalRatioLabel={cropState.originalRatioLabel}
                  onDownload={handleDownload}
                  onBackToEditor={handleBackToEditor}
                  onFullReset={handleFullReset}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>

      <ImageNextActionModal
        toolId="image-crop"
        isOpen={isNextActionOpen}
        onClose={() => setIsNextActionOpen(false)}
        resultBlob={cropResult?.blob}
        resultFilename={cropResult?.filename}
      />
    </ToolPageLayout>
  );
}
