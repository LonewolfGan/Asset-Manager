import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  type OutputFormat,
  resolveDefaultOutputFormat,
} from '@/lib/flip-rotate-format-logic';
import { getSwappedDimensions } from '@/lib/flip-rotate-logic';
import { useManualRotationDrag } from './use-manual-rotation-drag';

export function useFlipRotateState(inputFile: File | null) {
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('image/png');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [originalDims, setOriginalDims] = useState<{ w: number; h: number } | null>(null);

  // Manual interactive rotation drag
  const {
    imgRef,
    isDraggingRotation,
    handleRotatePointerDown,
    handleRotatePointerMove,
    handleRotatePointerUp,
  } = useManualRotationDrag(rotation, setRotation);

  // Load preview and compute natural dimensions when inputFile changes
  useEffect(() => {
    if (!inputFile) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(null);
      setOriginalDims(null);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      return;
    }

    const url = URL.createObjectURL(inputFile);
    setPreviewUrl(url);
    setOutputFormat(resolveDefaultOutputFormat(inputFile.type));

    const img = new Image();
    img.onload = () => {
      setOriginalDims({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.src = url;

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [inputFile]);

  // Discrete rotation triggers
  const rotateLeft = useCallback(() => setRotation((r) => r - 90), []);
  const rotateRight = useCallback(() => setRotation((r) => r + 90), []);
  const rotate180 = useCallback(() => setRotation((r) => r + 180), []);

  const toggleFlipH = useCallback(() => setFlipH((v) => !v), []);
  const toggleFlipV = useCallback(() => setFlipV((v) => !v), []);

  const handleResetTransform = useCallback(() => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
  }, []);

  const handleResetState = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setOriginalDims(null);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
  }, [previewUrl]);

  // Keyboard navigation shortcuts
  useEffect(() => {
    if (!inputFile) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowLeft' || e.key === '[') {
        e.preventDefault();
        rotateLeft();
      } else if (e.key === 'ArrowRight' || e.key === ']') {
        e.preventDefault();
        rotateRight();
      } else if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        toggleFlipH();
      } else if (e.key.toLowerCase() === 'v') {
        e.preventDefault();
        toggleFlipV();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleResetTransform();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputFile, rotateLeft, rotateRight, toggleFlipH, toggleFlipV, handleResetTransform]);

  const hasTransform = rotation !== 0 || flipH || flipV;
  const currentDims = useMemo(
    () => (originalDims ? getSwappedDimensions(originalDims.w, originalDims.h, rotation) : null),
    [originalDims, rotation]
  );

  return {
    rotation,
    flipH,
    flipV,
    outputFormat,
    previewUrl,
    originalDims,
    currentDims,
    hasTransform,
    imgRef,
    isDraggingRotation,
    setRotation,
    setFlipH,
    setFlipV,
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
  };
}
