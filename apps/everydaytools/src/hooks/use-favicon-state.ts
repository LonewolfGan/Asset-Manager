import { useState, useEffect, useCallback, useMemo } from 'react';
import type { IconShape } from '@/lib/favicon-logic';
import {
  generateHtmlSnippet,
  generateWebManifestSnippet,
  generateNextJsSnippet,
  buildClientIco,
} from '@/lib/favicon-logic';
import { renderCompositedCanvas, canvasToPngBytes } from '@/lib/favicon-canvas-renderer';
import { downloadBlob } from '@/lib/download';

export type StageView = 'browser' | 'mobile' | 'search' | 'manifest' | 'code';

export interface FaviconWorkflowResult {
  blob: Blob;
  filename: string;
  sizeBefore: number;
  sizeAfter: number;
}

export function useFaviconState(file: File | null, isFr: boolean = true) {
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [imageElement, setImageElement] = useState<HTMLImageElement | null>(null);

  const [padding, setPadding] = useState<number>(10);
  const [bgColor, setBgColor] = useState<string>('transparent');
  const [previewShape, setPreviewShape] = useState<IconShape>('squircle');
  const [stageView, setStageView] = useState<StageView>('browser');
  const [browserTheme, setBrowserTheme] = useState<'light' | 'dark'>('light');
  const [activeCodeTab, setActiveCodeTab] = useState<'html' | 'manifest' | 'nextjs'>('html');

  const [compositedUrl, setCompositedUrl] = useState<string>('');
  const [compositedBlob, setCompositedBlob] = useState<Blob | null>(null);

  const isModified = padding !== 10 || bgColor !== 'transparent' || previewShape !== 'squircle';

  useEffect(() => {
    if (!file) {
      setImageElement(null);
      setDimensions(null);
      setCompositedUrl('');
      setCompositedBlob(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      setImageElement(img);
      URL.revokeObjectURL(objectUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setImageElement(null);
    };
    img.src = objectUrl;

    return () => { URL.revokeObjectURL(objectUrl); };
  }, [file]);

  useEffect(() => {
    if (!imageElement) {
      setCompositedUrl('');
      setCompositedBlob(null);
      return;
    }

    let isCancelled = false;
    const canvas = renderCompositedCanvas(imageElement, padding, bgColor, previewShape, 128);

    canvas.toBlob((blob) => {
      if (isCancelled || !blob) return;
      const nextUrl = URL.createObjectURL(blob);
      setCompositedUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
      setCompositedBlob(blob);
    }, 'image/png');

    return () => {
      isCancelled = true;
    };
  }, [imageElement, padding, bgColor, previewShape]);

  useEffect(() => {
    return () => {
      if (compositedUrl) URL.revokeObjectURL(compositedUrl);
    };
  }, [compositedUrl]);

  const handleResetAdjustments = useCallback(() => {
    setPadding(10);
    setBgColor('transparent');
    setPreviewShape('squircle');
  }, []);

  const resetState = useCallback(() => {
    handleResetAdjustments();
    setStageView('browser');
    setBrowserTheme('light');
    setActiveCodeTab('html');
    setDimensions(null);
    setImageElement(null);
    setCompositedUrl('');
    setCompositedBlob(null);
  }, [handleResetAdjustments]);

  const activeCodeSnippet = useMemo(() => {
    if (activeCodeTab === 'html') return generateHtmlSnippet(bgColor, isFr);
    if (activeCodeTab === 'manifest') return generateWebManifestSnippet(bgColor, isFr);
    return generateNextJsSnippet();
  }, [activeCodeTab, bgColor, isFr]);

  const handleDownloadSingle = useCallback(
    async (size: number, filenameOrIsIco?: string | boolean) => {
      if (!imageElement) return;

      const isIco = typeof filenameOrIsIco === 'string' ? filenameOrIsIco.endsWith('.ico') : Boolean(filenameOrIsIco);

      if (isIco) {
        const c16 = renderCompositedCanvas(imageElement, padding, bgColor, previewShape, 16, true);
        const c32 = renderCompositedCanvas(imageElement, padding, bgColor, previewShape, 32, true);
        const c48 = renderCompositedCanvas(imageElement, padding, bgColor, previewShape, 48, true);

        const [b16, b32, b48] = await Promise.all([
          canvasToPngBytes(c16),
          canvasToPngBytes(c32),
          canvasToPngBytes(c48),
        ]);

        const icoBlob = buildClientIco([
          { size: 16, bytes: b16 },
          { size: 32, bytes: b32 },
          { size: 48, bytes: b48 },
        ]);
        downloadBlob(icoBlob, typeof filenameOrIsIco === 'string' ? filenameOrIsIco : 'favicon.ico');
        return;
      }

      const canvas = renderCompositedCanvas(imageElement, padding, bgColor, previewShape, size, size <= 48);
      canvas.toBlob((blob) => {
        if (!blob) return;
        let filename = typeof filenameOrIsIco === 'string' ? filenameOrIsIco : `favicon-${size}x${size}.png`;
        if (typeof filenameOrIsIco !== 'string') {
          if (size === 180) filename = 'apple-touch-icon.png';
          if (size === 192) filename = 'android-chrome-192x192.png';
          if (size === 512) filename = 'android-chrome-512x512.png';
        }
        downloadBlob(blob, filename);
      }, 'image/png');
    },
    [imageElement, padding, bgColor, previewShape]
  );

  const handleDownloadManifestFile = useCallback(() => {
    const content = generateWebManifestSnippet(bgColor, isFr);
    const blob = new Blob([content], { type: 'application/json' });
    downloadBlob(blob, 'site.webmanifest');
  }, [bgColor, isFr]);

  const executeOptions = useMemo(
    () => ({ padding, bgColor, shape: previewShape, isFr }),
    [padding, bgColor, previewShape, isFr]
  );

  return {
    dimensions,
    imageElement,
    padding,
    setPadding,
    bgColor,
    setBgColor,
    previewShape,
    setPreviewShape,
    stageView,
    setStageView,
    browserTheme,
    setBrowserTheme,
    activeCodeTab,
    setActiveCodeTab,
    compositedUrl,
    compositedBlob,
    isModified,
    activeCodeSnippet,
    executeOptions,
    handleResetAdjustments,
    resetState,
    handleDownloadSingle,
    handleDownloadManifestFile,
  };
}
