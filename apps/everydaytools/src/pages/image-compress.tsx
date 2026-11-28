import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { useFileDrop } from '@/hooks/use-file-drop';
import {
  ConversionDropzone,
  ImageNextActionModal,
  type ConversionFormat,
} from '@/components/conversion';
import { ProcessingAperture } from '@/components/conversion/ProcessingAperture';
import {
  type Level,
  type CompressResultData,
  getCompressionPresets,
  calculateCompressionGain,
  MAX_IMAGE_COMPRESS_BYTES,
  ALLOWED_IMAGE_COMPRESS_MIMES,
} from '@/lib/image-compress-logic';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import {
  createImageCompressEngine,
  type ImageCompressMetadata,
} from '@/engine/engines/image-compress-engine';
import {
  ImageCompressWorkbench,
  ImageCompressResultView,
} from '@/components/image-compress';
import { formatBytes } from '@/lib/utils';

const IMAGE_FORMAT: ConversionFormat = {
  name: 'Image',
  extension: 'jpg',
  icon: '/icons/image.svg',
  color: '#FF6B35',
  subLabel: 'JPEG, PNG, WebP, AVIF',
};

export default function ImageCompress() {
  const { t, isFr } = useLocale();
  const presets = useMemo(() => getCompressionPresets(isFr), [isFr]);

  const [level, setLevel] = useState<Level>('balanced');
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const engine = useMemo(
    () => createImageCompressEngine({ level, isFr }),
    [level, isFr]
  );

  const {
    inputFile,
    result,
    isProcessing,
    error,
    handleFileSelect,
    handleExecute,
    handleReset: resetWorkflow,
    setError,
  } = useToolWorkflow<File, Blob>({
    engine,
    acceptedMimeTypes: [
      ...ALLOWED_IMAGE_COMPRESS_MIMES,
      '.jpg',
      '.jpeg',
      '.png',
      '.webp',
      '.avif',
    ],
    maxFileSizeBytes: MAX_IMAGE_COMPRESS_BYTES,
    toolSlug: 'image-compress',
    category: 'images',
    autoConsumeHandoff: true,
  });

  const compressResult: CompressResultData | null = useMemo(() => {
    if (!result?.data || !inputFile) return null;
    const meta = result.metadata as ImageCompressMetadata | undefined;
    const sizeBefore = meta?.sizeBefore ?? result.originalSize ?? inputFile.size;
    const sizeAfter = meta?.sizeAfter ?? result.resultSize ?? result.data.size;
    const gain = meta?.gain ?? calculateCompressionGain(sizeBefore, sizeAfter);

    return {
      blob: result.data,
      filename: result.filename,
      sizeBefore,
      sizeAfter,
      gain,
    };
  }, [result, inputFile]);

  const { isDragging, handleDragOver, handleDragLeave, handleDrop } = useFileDrop({
    onFileSelected: handleFileSelect,
    accept: 'image/jpeg,image/png,image/webp,image/avif',
  });

  const handleReset = useCallback(() => {
    resetWorkflow();
    setIsNextActionOpen(false);
  }, [resetWorkflow]);

  return (
    <ToolPageLayout
      breadcrumb={[
        t.nav.breadcrumb.home,
        isFr ? 'Outils Image' : 'Image Tools',
        t.tools['image-compress']?.title ?? (isFr ? 'Compresser une image' : 'Compress Image'),
      ]}
      title={t.tools['image-compress']?.title ?? (isFr ? 'Compresser une image' : 'Compress Image')}
      description={
        t.tools['image-compress']?.description ??
        (isFr
          ? 'Réduisez la taille de votre image tout en conservant une excellente netteté visuelle.'
          : 'Reduce your image file size while keeping high visual clarity.')
      }
      seoSlug="image-compress"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          {/* Error Banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                className="mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-between gap-3 text-sm"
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
            {/* Scène 1 : Dropzone Pleine Largeur */}
            {!inputFile && !compressResult && !isProcessing && (
              <ConversionDropzone
                sourceFormat={IMAGE_FORMAT}
                title={t.tools['image-compress']?.title ?? (isFr ? 'Compresser une image' : 'Compress Image')}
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
            )}

            {/* Scène 2 : L'atelier de calibrage */}
            {inputFile && !compressResult && !isProcessing && (
              <ImageCompressWorkbench
                key="staging-atelier"
                file={inputFile}
                format={IMAGE_FORMAT}
                presets={presets}
                level={level}
                isFr={isFr}
                onLevelChange={setLevel}
                onReset={handleReset}
                onCompress={() => handleExecute()}
              />
            )}

            {/* Scène 3 : Aperture optique cinétique centralisée avec télémétrie fluide */}
            {isProcessing && (
              <div key="processing-aperture" className="w-full py-20 flex justify-center">
                <ProcessingAperture
                  formatIcon={IMAGE_FORMAT.icon}
                  formatColor={IMAGE_FORMAT.color}
                  formatAlt="Image"
                  stageLabel={isFr ? 'Compression en cours' : 'Compressing'}
                  title={
                    inputFile
                      ? isFr
                        ? `Optimisation : ${formatBytes(inputFile.size)}`
                        : `Optimizing: ${formatBytes(inputFile.size)}`
                      : isFr
                      ? 'Réduction du poids en cours...'
                      : 'Reducing file size...'
                  }
                  detail={
                    inputFile
                      ? isFr
                        ? `Poids source : ${formatBytes(inputFile.size)}`
                        : `Original size: ${formatBytes(inputFile.size)}`
                      : undefined
                  }
                />
              </div>
            )}

            {/* Scène 4 : Résultat monumental */}
            {compressResult && !isProcessing && (
              <ImageCompressResultView
                key="result-showcase"
                result={compressResult}
                formatIcon={IMAGE_FORMAT.icon}
                isFr={isFr}
                t={t}
                onReset={handleReset}
                onOpenNextAction={() => setIsNextActionOpen(true)}
              />
            )}
          </AnimatePresence>
        </div>
      </ToolWorkspace>

      <ImageNextActionModal
        isOpen={isNextActionOpen}
        onClose={() => setIsNextActionOpen(false)}
        toolId="image-compress"
        resultBlob={compressResult?.blob}
        resultFilename={compressResult?.filename}
      />
    </ToolPageLayout>
  );
}
