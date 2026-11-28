import React, { useState, useEffect } from 'react';
import { useLocale } from '@/hooks/use-locale';
import type { CropRect } from '../../lib/image-crop-logic';
import { CropDimensionInputs } from './CropDimensionInputs';
import { CropRatioMatrix } from './CropRatioMatrix';

export interface ImageCropInspectorProps {
  aspectRatio: number | null;
  onSelectAspectPreset: (ratio: number | null) => void;
  onSwapOrientation: () => void;
  crop: CropRect;
  setCrop?: (crop: CropRect) => void;
  origW?: number;
  origH?: number;
  croppedRatioLabel?: string;
  surfaceRetainedPct?: number;
}

export function ImageCropInspector({
  aspectRatio,
  onSelectAspectPreset,
  onSwapOrientation,
  crop,
  setCrop,
  origW = 1920,
  origH = 1080,
  croppedRatioLabel,
  surfaceRetainedPct,
}: ImageCropInspectorProps) {
  const { isFr } = useLocale();
  const [isRatioLocked, setIsRatioLocked] = useState(aspectRatio !== null);

  useEffect(() => {
    if (aspectRatio !== null) {
      setIsRatioLocked(true);
    }
  }, [aspectRatio]);

  const handleDimensionChange = (newW: number, newH: number) => {
    if (!setCrop) return;
    const maxW = origW > 0 ? origW : newW;
    const maxH = origH > 0 ? origH : newH;
    const newX = Math.max(0, Math.min(Math.round(crop.x + (crop.w - newW) / 2), maxW - newW));
    const newY = Math.max(0, Math.min(Math.round(crop.y + (crop.h - newH) / 2), maxH - newH));
    setCrop({
      x: newX,
      y: newY,
      w: newW,
      h: newH,
    });
  };

  return (
    <div
      data-testid="crop-inspector"
      className="lg:col-span-4 xl:col-span-3 space-y-6"
    >
      {/* 1. Dimensions numériques directes avec cadenas */}
      <CropDimensionInputs
        crop={crop}
        origW={origW}
        origH={origH}
        aspectRatio={aspectRatio}
        isRatioLocked={isRatioLocked}
        onDimensionChange={handleDimensionChange}
        onToggleRatioLock={setIsRatioLocked}
        isFr={isFr}
      />

      {/* 2. Matrice de ratios sculptée avec glyphes géométriques & switch orientation */}
      <CropRatioMatrix
        aspectRatio={aspectRatio}
        onSelectRatio={onSelectAspectPreset}
        onSwapOrientation={onSwapOrientation}
        isFr={isFr}
      />
    </div>
  );
}
