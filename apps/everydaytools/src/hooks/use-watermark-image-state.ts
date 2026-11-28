import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  type WatermarkConfig,
  DEFAULT_WATERMARK_CONFIG,
  type NinePointPosition,
  type OutputFormat,
  FONT_OPTIONS,
  type FontOption,
  COLOR_SWATCHES,
} from '@/lib/watermark-logic';
import { useWatermarkCanvas } from './use-watermark-canvas';

export function useWatermarkImageState(inputFile: File | null) {
  const [config, setConfig] = useState<WatermarkConfig>({ ...DEFAULT_WATERMARK_CONFIG });
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('png');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imgElement, setImgElement] = useState<HTMLImageElement | null>(null);
  const [originalDims, setOriginalDims] = useState<{ w: number; h: number } | null>(null);
  const [isHoldingOriginal, setIsHoldingOriginal] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);

  // Hook dédié canvas & observateur de taille
  const { canvasRef, viewportContainerRef, redrawCanvas } = useWatermarkCanvas({
    imgElement,
    config,
    isHoldingOriginal,
    previewUrl,
  });

  // Sync preview and auto font size with inputFile
  useEffect(() => {
    if (!inputFile) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(null);
      setImgElement(null);
      setOriginalDims(null);
      setConfig({ ...DEFAULT_WATERMARK_CONFIG });
      setIsHoldingOriginal(false);
      setIsExportMenuOpen(false);
      return;
    }

    const url = URL.createObjectURL(inputFile);
    setPreviewUrl(url);

    const img = new Image();
    img.onload = () => {
      setImgElement(img);
      setOriginalDims({ w: img.naturalWidth, h: img.naturalHeight });

      const autoFontSize = Math.max(
        18,
        Math.min(160, Math.round(Math.min(img.naturalWidth, img.naturalHeight) * 0.055))
      );
      setConfig((prev) => ({
        ...prev,
        fontSize: autoFontSize,
      }));
    };
    img.src = url;

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [inputFile]);

  const handleResetConfig = useCallback(() => {
    const autoFontSize = imgElement
      ? Math.max(
          18,
          Math.min(160, Math.round(Math.min(imgElement.naturalWidth, imgElement.naturalHeight) * 0.055))
        )
      : DEFAULT_WATERMARK_CONFIG.fontSize;
    setConfig({
      ...DEFAULT_WATERMARK_CONFIG,
      fontSize: autoFontSize,
    });
  }, [imgElement]);

  const handleResetState = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setImgElement(null);
    setOriginalDims(null);
    setConfig({ ...DEFAULT_WATERMARK_CONFIG });
    setIsHoldingOriginal(false);
    setIsExportMenuOpen(false);
  }, [previewUrl]);

  const handleTogglePosition = useCallback((posId: NinePointPosition) => {
    setConfig((prev) => {
      const exists = prev.positions.includes(posId);
      if (exists) {
        if (prev.positions.length <= 1) return prev;
        return { ...prev, positions: prev.positions.filter((p) => p !== posId) };
      } else {
        return { ...prev, positions: [...prev.positions, posId] };
      }
    });
  }, []);

  // Keyboard navigation shortcuts
  useEffect(() => {
    if (!inputFile) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) {
          setIsHoldingOriginal(true);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleResetConfig();
      } else if (e.key === 'Escape') {
        if (isExportMenuOpen) {
          e.preventDefault();
          setIsExportMenuOpen(false);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setIsHoldingOriginal(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [inputFile, handleResetConfig, isExportMenuOpen]);

  const hasModifications = useMemo(() => {
    return (
      config.text !== DEFAULT_WATERMARK_CONFIG.text ||
      config.mode !== DEFAULT_WATERMARK_CONFIG.mode ||
      config.positions.join(',') !== DEFAULT_WATERMARK_CONFIG.positions.join(',') ||
      config.color !== DEFAULT_WATERMARK_CONFIG.color ||
      config.opacity !== DEFAULT_WATERMARK_CONFIG.opacity ||
      config.fontId !== DEFAULT_WATERMARK_CONFIG.fontId ||
      config.hasShadow !== DEFAULT_WATERMARK_CONFIG.hasShadow ||
      config.rotation !== DEFAULT_WATERMARK_CONFIG.rotation
    );
  }, [config]);

  const selectedFont: FontOption = useMemo(() => {
    return FONT_OPTIONS.find((f) => f.id === config.fontId) || FONT_OPTIONS[0];
  }, [config.fontId]);

  return {
    config,
    outputFormat,
    previewUrl,
    imgElement,
    originalDims,
    isHoldingOriginal,
    isExportMenuOpen,
    canvasRef,
    viewportContainerRef,
    redrawCanvas,
    hasModifications,
    selectedFont,
    colorSwatches: COLOR_SWATCHES,
    setConfig,
    setOutputFormat,
    setIsHoldingOriginal,
    setIsExportMenuOpen,
    handleResetConfig,
    handleResetState,
    handleTogglePosition,
  };
}
