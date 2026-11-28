import { useState, useCallback, useMemo } from 'react';
import {
  type CropRect,
  getDefaultCropRect,
  adjustCropWithRatio,
  getAspectRatioLabel,
  computeSwapOrientation,
  centerCropRect,
  maximizeCropRect,
} from '../lib/image-crop-logic';

export function useImageCropState(origW: number, origH: number) {
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 100, h: 100 });
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);

  const resetCropToImage = useCallback((nw: number, nh: number) => {
    setCrop(getDefaultCropRect(nw, nh, null));
    setAspectRatio(null);
  }, []);

  const handleSelectAspectPreset = useCallback(
    (presetRatio: number | null) => {
      setAspectRatio(presetRatio);
      if (origW <= 0 || origH <= 0 || presetRatio === null) return;
      setCrop(adjustCropWithRatio(crop, presetRatio, origW, origH));
    },
    [crop, origW, origH]
  );

  const handleSwapOrientation = useCallback(() => {
    const swapped = computeSwapOrientation(crop, aspectRatio, origW, origH);
    if (!swapped) return;
    setAspectRatio(swapped.aspectRatio);
    setCrop(swapped.crop);
  }, [crop, aspectRatio, origW, origH]);

  const handleCenterCrop = useCallback(() => {
    if (origW <= 0 || origH <= 0) return;
    setCrop(centerCropRect(crop, origW, origH));
  }, [crop, origW, origH]);

  const handleMaximizeCrop = useCallback(() => {
    if (origW <= 0 || origH <= 0) return;
    setCrop(maximizeCropRect(origW, origH, aspectRatio));
  }, [origW, origH, aspectRatio]);

  const handleResetCrop = useCallback(() => {
    if (origW <= 0 || origH <= 0) return;
    setAspectRatio(null);
    setCrop(getDefaultCropRect(origW, origH, null));
  }, [origW, origH]);

  const isModified = useMemo(() => {
    if (origW <= 0 || origH <= 0) return false;
    const def = getDefaultCropRect(origW, origH, null);
    return (
      aspectRatio !== null ||
      Math.abs(crop.x - def.x) > 1 ||
      Math.abs(crop.y - def.y) > 1 ||
      Math.abs(crop.w - def.w) > 1 ||
      Math.abs(crop.h - def.h) > 1
    );
  }, [origW, origH, aspectRatio, crop]);

  const originalRatioLabel = useMemo(() => getAspectRatioLabel(origW, origH), [origW, origH]);
  const croppedRatioLabel = useMemo(() => getAspectRatioLabel(crop.w, crop.h), [crop.w, crop.h]);
  const surfaceRetainedPct = useMemo(() => {
    if (origW <= 0 || origH <= 0) return 100;
    return Math.max(1, Math.min(100, Math.round((crop.w * crop.h * 100) / (origW * origH))));
  }, [crop.w, crop.h, origW, origH]);

  const resetCropState = useCallback(() => {
    setCrop({ x: 0, y: 0, w: 100, h: 100 });
    setAspectRatio(null);
  }, []);

  return {
    crop,
    setCrop,
    aspectRatio,
    resetCropToImage,
    handleSelectAspectPreset,
    handleSwapOrientation,
    handleCenterCrop,
    handleMaximizeCrop,
    handleResetCrop,
    isModified,
    originalRatioLabel,
    croppedRatioLabel,
    surfaceRetainedPct,
    resetCropState,
  };
}
