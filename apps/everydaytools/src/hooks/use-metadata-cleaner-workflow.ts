import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { trackToolUsed, trackToolError } from '@/lib/analytics';
import { consumeHandoffFile } from '@/lib/file-handoff';
import { inspectFileMetadata, type InspectionResult } from '@/lib/metadata-inspector';
import {
  type CleanResult,
  getSourceDropzoneFormat,
  getFileTargetFormat,
  filterInspectionTags,
  computeTelemetryDetails,
  cleanPdfMetadata,
  cleanImageMetadata,
} from '@/lib/metadata-cleaner-logic';
import { formatTransformedFilename } from '@/lib/output-naming';
import { downloadBlob } from '@/lib/download';
import { useMetadataFilePreview } from './use-metadata-file-preview';

export function useMetadataCleanerWorkflow(isFr: boolean) {
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [inspection, setInspection] = useState<InspectionResult | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'sensitive'>('all');

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CleanResult | null>(null);
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const file = files[0] ?? null;
  const { previewUrl, isPreviewLoading, imageDims } = useMetadataFilePreview(file);

  // Auto-consume handoff file from previous workflow step (React 19 StrictMode guarded)
  const hasConsumedHandoffRef = useRef(false);
  useEffect(() => {
    if (hasConsumedHandoffRef.current) return;
    hasConsumedHandoffRef.current = true;
    const staged = consumeHandoffFile();
    if (staged) {
      setFiles([staged]);
      setActiveFilter('all');
      setResult(null);
      setError(null);
    }
  }, []);

  // Inspect metadata live on file change
  useEffect(() => {
    setActiveFilter('all');
    if (!file) {
      setInspection(null);
      return;
    }

    let isMounted = true;
    setIsInspecting(true);

    inspectFileMetadata(file, isFr)
      .then((res) => {
        if (isMounted) {
          setInspection(res);
          setIsInspecting(false);
          if (res.sensitiveTagsCount === 0) {
            setActiveFilter('all');
          }
        }
      })
      .catch(() => {
        if (isMounted) {
          setInspection(null);
          setIsInspecting(false);
          setActiveFilter('all');
        }
      });

    return () => {
      isMounted = false;
    };
  }, [file, isFr]);

  const handleReset = useCallback(() => {
    setFiles([]);
    setResult(null);
    setError(null);
    setIsProcessing(false);
    setInspection(null);
    setActiveFilter('all');
    setIsNextActionOpen(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && files.length > 0 && !isProcessing) {
        handleReset();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [files.length, isProcessing, handleReset]);

  const handleClean = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);
    trackToolUsed('metadata-cleaner', 'privacy');

    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      let blob: Blob;

      if (ext === 'pdf') {
        blob = await cleanPdfMetadata(file);
      } else {
        blob = await cleanImageMetadata(file, isFr);
      }

      const outputFilename = formatTransformedFilename(file.name, 'cleaned', { extension: ext });
      downloadBlob(blob, outputFilename);

      const cleanRes: CleanResult = {
        blob,
        filename: outputFilename,
        sizeBefore: file.size,
        sizeAfter: blob.size,
        tagsBeforeCount: inspection?.totalTags || 0,
      };
      setResult(cleanRes);
      return cleanRes;
    } catch (e) {
      trackToolError('metadata-cleaner', 'general-error');
      setError(
        e instanceof Error
          ? e.message
          : isFr
          ? 'Une erreur est survenue lors du nettoyage'
          : 'An error occurred during cleaning'
      );
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    downloadBlob(result.blob, result.filename);
    setTimeout(() => {
      setIsNextActionOpen(true);
    }, 450);
  };

  const handleOpenMoreActions = async () => {
    if (result) {
      setIsNextActionOpen(true);
      return;
    }
    const res = await handleClean();
    if (res) {
      setIsNextActionOpen(true);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      setFiles([droppedFile]);
      setActiveFilter('all');
      setResult(null);
      setError(null);
    }
  };

  const telemetryDetails = useMemo(() => {
    return computeTelemetryDetails(file, imageDims, inspection?.pageCount);
  }, [file, imageDims, inspection]);

  const visibleTags = useMemo(() => {
    if (!inspection) return [];
    return filterInspectionTags(inspection.tags, activeFilter);
  }, [inspection, activeFilter]);

  const targetFormat = useMemo(() => {
    if (!file) return getSourceDropzoneFormat(isFr);
    return getFileTargetFormat(file, isFr);
  }, [file, isFr]);

  const handleFileSelect = useCallback((selectedFile: File) => {
    setFiles([selectedFile]);
    setActiveFilter('all');
    setResult(null);
    setError(null);
  }, []);

  return {
    files,
    file,
    isDragging,
    handleFileSelect,
    isInspecting,
    inspection,
    activeFilter,
    previewUrl,
    isPreviewLoading,
    isProcessing,
    error,
    result,
    isNextActionOpen,
    targetFormat,
    telemetryDetails,
    visibleTags,
    setFiles,
    setActiveFilter,
    setIsNextActionOpen,
    handleReset,
    handleClean,
    handleDownload,
    handleOpenMoreActions,
    handleDragOver,
    handleDragLeave,
    handleDrop,
  };
}
