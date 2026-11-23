import { useState, useEffect, useMemo, useCallback } from 'react';
import { inspectFileMetadata, type InspectionResult } from '@/lib/metadata-inspector';
import {
  getSourceDropzoneFormat,
  getFileTargetFormat,
  filterInspectionTags,
  computeTelemetryDetails,
} from '@/lib/metadata-cleaner-logic';
import { useMetadataFilePreview } from './use-metadata-file-preview';

export interface UseMetadataCleanerStateOptions {
  file: File | null;
  isFr: boolean;
}

export function useMetadataCleanerState({ file, isFr }: UseMetadataCleanerStateOptions) {
  const [isInspecting, setIsInspecting] = useState(false);
  const [inspection, setInspection] = useState<InspectionResult | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'sensitive'>('all');
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const { previewUrl, isPreviewLoading, imageDims } = useMetadataFilePreview(file);

  // Inspect metadata live on file change
  useEffect(() => {
    setActiveFilter('all');
    if (!file) {
      setInspection(null);
      return undefined;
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

  const resetState = useCallback(() => {
    setInspection(null);
    setActiveFilter('all');
    setIsNextActionOpen(false);
  }, []);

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

  return {
    isInspecting,
    inspection,
    activeFilter,
    isNextActionOpen,
    previewUrl,
    isPreviewLoading,
    imageDims,
    telemetryDetails,
    visibleTags,
    targetFormat,
    setActiveFilter,
    setIsNextActionOpen,
    resetState,
  };
}
