import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  calculateUpscaleDimensions,
  calculateMegapixels,
  getUpscaleOutputFilename,
  type UpscaleDimensions,
} from '@/lib/image-upscale-logic';

export interface UseImageUpscaleStateOptions {
  inputFile: File | null;
  onResetLoupe?: () => void;
  isFr?: boolean;
}

export function useImageUpscaleState({
  inputFile,
  onResetLoupe,
}: UseImageUpscaleStateOptions) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);

  const [scale, setScale] = useState<2 | 4>(2);
  const [sharpen, setSharpen] = useState<boolean>(true);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [previewUrl, resultUrl]);

  useEffect(() => {
    if (!inputFile) {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setPreviewUrl(null);
      setResultUrl(null);
      setResultBlob(null);
      setOrigDims(null);
      setScale(2);
      setSharpen(true);
      setIsNextActionOpen(false);
      onResetLoupe?.();
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl(null);
    setResultBlob(null);
    setIsNextActionOpen(false);
    onResetLoupe?.();

    const url = URL.createObjectURL(inputFile);
    setPreviewUrl(url);

    const img = new Image();
    img.onload = () => {
      setOrigDims({
        w: img.naturalWidth || img.width || 800,
        h: img.naturalHeight || img.height || 600,
      });
    };
    img.onerror = () => {
      setOrigDims(null);
    };
    img.src = url;
  }, [inputFile, onResetLoupe]);

  const handleResultReceived = useCallback((blob: Blob) => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    const url = URL.createObjectURL(blob);
    setResultBlob(blob);
    setResultUrl(url);
  }, [resultUrl]);

  const handleBackToEditor = useCallback(() => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl(null);
    setResultBlob(null);
    setIsNextActionOpen(false);
  }, [resultUrl]);

  const handleResetState = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setPreviewUrl(null);
    setResultUrl(null);
    setResultBlob(null);
    setOrigDims(null);
    setScale(2);
    setSharpen(true);
    setIsNextActionOpen(false);
    onResetLoupe?.();
  }, [previewUrl, resultUrl, onResetLoupe]);

  const outputFilename = useMemo(() => {
    if (!inputFile) return 'image_2x.png';
    return getUpscaleOutputFilename(inputFile.name, scale);
  }, [inputFile, scale]);

  const targetDims: UpscaleDimensions = useMemo(() => {
    if (!origDims) {
      return { origW: 0, origH: 0, targetW: 0, targetH: 0, scale };
    }
    return calculateUpscaleDimensions(origDims.w, origDims.h, scale);
  }, [origDims, scale]);

  const sourceMp = useMemo(() => {
    if (!origDims) return '';
    return calculateMegapixels(origDims.w, origDims.h);
  }, [origDims]);

  const handleDownload = useCallback(() => {
    if (!resultUrl) return;
    const a = document.createElement('a');
    a.href = resultUrl;
    a.download = outputFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setTimeout(() => {
      setIsNextActionOpen(true);
    }, 450);
  }, [resultUrl, outputFilename]);

  return {
    previewUrl,
    resultUrl,
    resultBlob,
    origDims,
    scale,
    setScale,
    sharpen,
    setSharpen,
    targetDims,
    sourceMp,
    outputFilename,
    isNextActionOpen,
    setIsNextActionOpen,
    handleResultReceived,
    handleDownload,
    handleBackToEditor,
    handleResetState,
  };
}
