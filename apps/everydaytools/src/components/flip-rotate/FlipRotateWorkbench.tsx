import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import type { OutputFormat } from '@/lib/flip-rotate-format-logic';
import { FlipRotateStudioHeader } from './FlipRotateStudioHeader';
import { FlipRotateActionDock } from './FlipRotateActionDock';
import { FlipRotateCanvas } from './FlipRotateCanvas';

export interface FlipRotateWorkbenchProps {
  file: File;
  previewUrl: string;
  imgRef: React.RefObject<HTMLImageElement | null>;
  currentDims: { w: number; h: number; isSwapped: boolean } | null;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  outputFormat: OutputFormat;
  hasTransform: boolean;
  isDraggingRotation: boolean;
  isProcessing: boolean;
  error: string | null;
  isFr: boolean;
  onFullReset: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onRotate180: () => void;
  onToggleFlipH: () => void;
  onToggleFlipV: () => void;
  onFormatChange: (fmt: OutputFormat) => void;
  onResetTransform: () => void;
  onDownload: () => void;
  onOpenMoreActions?: () => void;
  onRotatePointerDown: (e: React.PointerEvent) => void;
  onRotatePointerMove: (e: React.PointerEvent) => void;
  onRotatePointerUp: (e: React.PointerEvent) => void;
}

export function FlipRotateWorkbench({
  file,
  previewUrl,
  imgRef,
  currentDims,
  rotation,
  flipH,
  flipV,
  outputFormat,
  hasTransform,
  isDraggingRotation,
  isProcessing,
  error,
  isFr,
  onFullReset,
  onRotateLeft,
  onRotateRight,
  onRotate180,
  onToggleFlipH,
  onToggleFlipV,
  onFormatChange,
  onResetTransform,
  onDownload,
  onOpenMoreActions,
  onRotatePointerDown,
  onRotatePointerMove,
  onRotatePointerUp,
}: FlipRotateWorkbenchProps) {
  return (
    <motion.div
      key="studio-screen"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
      className="w-full space-y-6"
    >
      {/* 1. Header Studio avec Métadonnées et ActionDock intégré */}
      <FlipRotateStudioHeader
        file={file}
        currentDims={currentDims}
        rotation={rotation}
        hasTransform={hasTransform}
        onFullReset={onFullReset}
        onResetTransform={onResetTransform}
        isFr={isFr}
      >
        <FlipRotateActionDock
          flipH={flipH}
          flipV={flipV}
          outputFormat={outputFormat}
          isProcessing={isProcessing}
          onRotateLeft={onRotateLeft}
          onRotateRight={onRotateRight}
          onRotate180={onRotate180}
          onToggleFlipH={onToggleFlipH}
          onToggleFlipV={onToggleFlipV}
          onDownload={onDownload}
          onOpenMoreActions={onOpenMoreActions}
          onSelectFormat={onFormatChange}
          isFr={isFr}
        />
      </FlipRotateStudioHeader>

      {/* 2. Canevas Surface 0 avec fond dot-grid et poignée de rotation */}
      <FlipRotateCanvas
        previewUrl={previewUrl}
        imgRef={imgRef}
        rotation={rotation}
        flipH={flipH}
        flipV={flipV}
        isDraggingRotation={isDraggingRotation}
        currentDims={currentDims}
        isFr={isFr}
        onRotatePointerDown={onRotatePointerDown}
        onRotatePointerMove={onRotatePointerMove}
        onRotatePointerUp={onRotatePointerUp}
      />

      {/* 3. Bannière d'erreur éventuelle */}
      {error && (
        <div className="p-3.5 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 flex items-center gap-3 text-red-600 dark:text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </motion.div>
  );
}
