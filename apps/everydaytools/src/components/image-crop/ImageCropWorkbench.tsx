import React from 'react';
import { IMAGE_FORMAT, type CropRect } from '../../lib/image-crop-logic';
import { CropStudioHeader } from './CropStudioHeader';
import type { CropOutputFormat } from './CropActionDock';
import { ImageCropCanvas } from './ImageCropCanvas';
import { ImageCropInspector } from './ImageCropInspector';

export interface ImageCropWorkbenchProps {
  file: File;
  origW: number;
  origH: number;
  isModified?: boolean;
  isProcessing: boolean;
  isFr?: boolean;
  onFullReset: () => void;
  onResetCrop?: () => void;
  onProcessCrop: (format?: CropOutputFormat) => void;
  imgObj: HTMLImageElement | null;
  crop: CropRect;
  setCrop: (crop: CropRect) => void;
  aspectRatio: number | null;
  onCenterCrop: () => void;
  onMaximizeCrop: () => void;
  onSelectAspectPreset: (ratio: number | null) => void;
  onSwapOrientation: () => void;
  croppedRatioLabel: string;
  surfaceRetainedPct: number;
  onOpenMoreActions?: () => void;
}

export function ImageCropWorkbench({
  file,
  origW,
  origH,
  isProcessing,
  isFr = true,
  onFullReset,
  onProcessCrop,
  imgObj,
  crop,
  setCrop,
  aspectRatio,
  onCenterCrop,
  onMaximizeCrop,
  onSelectAspectPreset,
  onSwapOrientation,
  croppedRatioLabel,
  surfaceRetainedPct,
  onOpenMoreActions,
}: ImageCropWorkbenchProps) {
  const canCrop = !isProcessing && crop.w > 0 && crop.h > 0;

  return (
    <div className="w-full space-y-6">
      <CropStudioHeader
        file={file}
        origW={origW}
        origH={origH}
        imageFormat={IMAGE_FORMAT}
        onFullReset={onFullReset}
        onCenterCrop={onCenterCrop}
        onMaximizeCrop={onMaximizeCrop}
        isProcessing={isProcessing}
        disabled={!canCrop}
        onCropWithFormat={(fmt) => onProcessCrop(fmt)}
        onFastCrop={() => onProcessCrop('png')}
        onOpenMoreActions={onOpenMoreActions}
        isFr={isFr}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <ImageCropCanvas
          imgObj={imgObj}
          crop={crop}
          setCrop={setCrop}
          origW={origW}
          origH={origH}
          aspectRatio={aspectRatio}
          isProcessing={isProcessing}
          croppedRatioLabel={croppedRatioLabel}
          surfaceRetainedPct={surfaceRetainedPct}
        />

        <ImageCropInspector
          aspectRatio={aspectRatio}
          onSelectAspectPreset={onSelectAspectPreset}
          onSwapOrientation={onSwapOrientation}
          crop={crop}
          setCrop={setCrop}
          origW={origW}
          origH={origH}
          croppedRatioLabel={croppedRatioLabel}
          surfaceRetainedPct={surfaceRetainedPct}
        />
      </div>
    </div>
  );
}
