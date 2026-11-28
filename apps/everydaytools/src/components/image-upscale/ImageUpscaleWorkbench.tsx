import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { UpscaleDimensions } from '@/lib/image-upscale-logic';
import type { LoupePosition } from '@/hooks/use-image-upscale-loupe';
import { ImageUpscaleStudioHeader } from './ImageUpscaleStudioHeader';
import { ImageUpscaleActionDock } from './ImageUpscaleActionDock';
import { ImageUpscaleCanvas } from './ImageUpscaleCanvas';
import { ImageUpscaleResultView } from './ImageUpscaleResultView';

export interface ImageUpscaleWorkbenchProps {
  file: File;
  previewUrl: string | null;
  resultUrl: string | null;
  resultBlob: Blob | null;
  origDims: { w: number; h: number } | null;
  targetDims: UpscaleDimensions;
  sourceMp?: string;
  outputFilename: string;
  scale: 2 | 4;
  onScaleChange: (scale: 2 | 4) => void;
  sharpen?: boolean;
  onSharpenChange?: (checked: boolean) => void;
  isProcessing: boolean;
  stageImageRef: React.RefObject<HTMLImageElement | null>;
  isLoupeActive: boolean;
  loupePos: LoupePosition | null;
  onToggleLoupe: () => void;
  onStagePointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onStagePointerLeave: () => void;
  onUpscale: () => void;
  onDownload: () => void;
  onFullReset: () => void;
  onBackToEditor: () => void;
  isFr: boolean;
}

export function ImageUpscaleWorkbench({
  file,
  previewUrl,
  resultUrl,
  origDims,
  targetDims,
  scale,
  onScaleChange,
  isProcessing,
  stageImageRef,
  isLoupeActive,
  loupePos,
  onToggleLoupe,
  onStagePointerMove,
  onStagePointerLeave,
  onUpscale,
  onDownload,
  onFullReset,
  onBackToEditor,
  isFr,
}: ImageUpscaleWorkbenchProps) {
  const [viewMode, setViewMode] = useState<'split' | 'side-by-side' | 'single'>('split');
  const isResult = Boolean(resultUrl);

  return (
    <div className="w-full flex flex-col gap-4">
      {/* ─── SURFACE 0 : EN-TÊTE DU STUDIO AVEC ACTION DOCK INTÉGRÉ ─── */}
      <ImageUpscaleStudioHeader
        file={file}
        origDims={origDims}
        targetDims={targetDims}
        scale={scale}
        isResult={isResult}
        onFullReset={onFullReset}
        onBackToEditor={onBackToEditor}
        isFr={isFr}
      >
        <ImageUpscaleActionDock
          isResult={isResult}
          scale={scale}
          onScaleChange={onScaleChange}
          origDims={origDims}
          isLoupeActive={isLoupeActive}
          onToggleLoupe={onToggleLoupe}
          isProcessing={isProcessing}
          onUpscale={onUpscale}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onDownload={onDownload}
          isFr={isFr}
        />
      </ImageUpscaleStudioHeader>

      {/* ─── ZONE CENTRALE : ATELIER CANEVAS OU VUE RÉSULTAT ─── */}
      <AnimatePresence mode="wait">
        {!isResult ? (
          <motion.div
            key="staging-canvas"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
            className="w-full"
          >
            <ImageUpscaleCanvas
              previewUrl={previewUrl}
              stageImageRef={stageImageRef}
              isLoupeActive={isLoupeActive}
              loupePos={loupePos}
              isProcessing={isProcessing}
              scale={scale}
              targetDims={targetDims}
              onPointerMove={onStagePointerMove}
              onPointerLeave={onStagePointerLeave}
              isFr={isFr}
            />
          </motion.div>
        ) : (
          <motion.div
            key="result-view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
            className="w-full"
          >
            <ImageUpscaleResultView
              viewMode={viewMode}
              previewUrl={previewUrl}
              resultUrl={resultUrl}
              origDims={origDims}
              targetDims={targetDims}
              scale={scale}
              isFr={isFr}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
