import { useState, useEffect, useCallback, useRef } from 'react';
import { trackToolUsed, trackToolError } from '@/lib/analytics';
import { toast } from '@/hooks/use-toast';
import { downloadBlob } from '@/lib/download';
import { consumeHandoffFile } from '@/lib/file-handoff';
import { safeRevokeObjectUrl } from '@/lib/object-url';
import { formatConvertedFilename, formatBatchZipFilename } from '@/lib/output-naming';
import {
  type FileResult,
  extForMime,
  getFormatInfo,
  createZipPackage,
} from '@/lib/image-convert-logic';
import { imageConvertEngine } from '@/engine/engines/image-convert-engine';

export interface UseImageBatchConvertOptions {
  fromLabel: string;
  fromExts: string[];
  fromMimes: string[];
  toMime: string;
  slug: string;
  isFr: boolean;
  trackUsed?: (toolSlug: string, category: string) => void;
  trackError?: (toolSlug: string, errorType: string) => void;
}

export function useImageBatchConvert({
  fromLabel,
  fromExts,
  fromMimes,
  toMime,
  slug,
  isFr,
  trackUsed,
  trackError,
}: UseImageBatchConvertOptions) {
  const toExt = extForMime(toMime);
  const sourceFormat = getFormatInfo(fromExts[0] || fromLabel, fromLabel, isFr);
  const targetFormat = getFormatInfo(toMime, toExt.toUpperCase(), isFr);

  const [files, setFiles] = useState<FileResult[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [quality, setQuality] = useState(90);

  const isPdfOutput = toExt === 'pdf' || toMime === 'application/pdf';
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);
  const [downloadedPdf, setDownloadedPdf] = useState<{ blob: Blob; filename: string } | null>(null);
  const [downloadedImage, setDownloadedImage] = useState<{ blob: Blob; filename: string } | null>(null);

  const showQuality = ['image/jpeg', 'image/webp', 'image/avif'].includes(toMime);

  const filesRef = useRef(files);
  filesRef.current = files;

  // Clean up object URLs strictly on unmount
  useEffect(() => {
    return () => {
      filesRef.current.forEach((f) => {
        safeRevokeObjectUrl(f.originalUrl);
        safeRevokeObjectUrl(f.compressedUrl);
      });
    };
  }, []);

  const validateAndAddFiles = useCallback(
    (incoming: FileList | File[]) => {
      const valid: FileResult[] = [];
      Array.from(incoming).forEach((f) => {
        const m = f.type.toLowerCase();
        const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
        const isValid =
          fromMimes.some((fm) => m === fm) ||
          fromExts.some((fe) => fe.replace('.', '').toLowerCase() === ext) ||
          f.type.startsWith('image/');

        if (!isValid) {
          toast({
            variant: 'destructive',
            title: isFr ? 'Format non supporté' : 'Unsupported format',
            description: isFr
              ? `Le fichier "${f.name}" n'est pas au format ${fromLabel}.`
              : `File "${f.name}" is not in ${fromLabel} format.`,
          });
          return;
        }
        if (f.size > 50 * 1024 * 1024) {
          toast({
            variant: 'destructive',
            title: isFr ? 'Fichier trop volumineux' : 'File too large',
            description: isFr
              ? `Le fichier "${f.name}" dépasse la limite maximale de 50 Mo.`
              : `File "${f.name}" exceeds the 50 MB limit.`,
          });
          return;
        }
        valid.push({
          id: crypto.randomUUID(),
          file: f,
          originalUrl: URL.createObjectURL(f),
          status: 'pending',
        });
      });

      if (valid.length > 0) {
        setFiles((prev) => [...prev, ...valid].slice(0, 20));
      }
    },
    [fromExts, fromLabel, fromMimes, isFr]
  );

  // Check for pending handoff file from previous workflow step
  useEffect(() => {
    const staged = consumeHandoffFile();
    if (staged) {
      validateAndAddFiles([staged]);
    }
  }, [validateAndAddFiles]);

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => {
      const f = prev.find((x) => x.id === id);
      if (f) {
        safeRevokeObjectUrl(f.originalUrl);
        safeRevokeObjectUrl(f.compressedUrl);
      }
      return prev.filter((x) => x.id !== id);
    });
  }, []);

  const handleResetAll = useCallback(() => {
    files.forEach((f) => {
      safeRevokeObjectUrl(f.originalUrl);
      safeRevokeObjectUrl(f.compressedUrl);
    });
    setFiles([]);
    setIsProcessing(false);
    setIsNextActionOpen(false);
    setDownloadedPdf(null);
    setDownloadedImage(null);
  }, [files]);

  const processAll = async () => {
    if (files.length === 0 || isProcessing) return;
    setIsProcessing(true);
    const updated = [...files];

    for (let i = 0; i < updated.length; i++) {
      if (updated[i].status === 'done') continue;
      updated[i] = { ...updated[i], status: 'processing' };
      setFiles([...updated]);

      try {
        const result = await imageConvertEngine.execute(
          {
            file: updated[i].file,
            toMime,
            quality: quality / 100,
          },
          { isFr }
        );

        const blob = result.data.blob;
        const compressedUrl = URL.createObjectURL(blob);
        updated[i] = {
          ...updated[i],
          status: 'done',
          blob,
          compressedUrl,
          resultSize: blob.size,
        };
        if (trackUsed) trackUsed(slug, 'images');
        else trackToolUsed(slug, 'images');
      } catch (err) {
        if (trackError) trackError(slug, 'general-error');
        else trackToolError(slug, 'general-error');
        const msg = err instanceof Error ? err.message : isFr ? 'Échec de la conversion' : 'Conversion failed';
        updated[i] = {
          ...updated[i],
          status: 'error',
          error: msg,
        };
        toast({
          variant: 'destructive',
          title: isFr ? 'Erreur de conversion' : 'Conversion error',
          description: msg,
        });
      }
      setFiles([...updated]);
    }
    setIsProcessing(false);
  };

  const downloadOne = useCallback(
    (entry: FileResult) => {
      if (!entry.blob) return;
      if (trackUsed) trackUsed(slug, 'images');
      else trackToolUsed(slug, 'images');

    const filename = formatConvertedFilename(entry.file.name, toExt);
    downloadBlob(entry.blob, filename);

      if (isPdfOutput) {
        setDownloadedPdf({ blob: entry.blob, filename });
        setTimeout(() => setIsNextActionOpen(true), 450);
      } else {
        setDownloadedImage({ blob: entry.blob, filename });
        setTimeout(() => setIsNextActionOpen(true), 450);
      }
    },
    [trackUsed, slug, toExt, isPdfOutput]
  );

  const downloadAllZip = useCallback(async () => {
    if (trackUsed) trackUsed(slug, 'images');
    else trackToolUsed(slug, 'images');

    const done = files.filter((f): f is FileResult & { blob: Blob } => f.status === 'done' && !!f.blob);
    if (done.length === 0) return;

    if (done.length === 1) {
      downloadOne(done[0]);
      return;
    }

    const zipBlob = await createZipPackage(done, toExt);
    const filename = formatBatchZipFilename(`${fromLabel.toLowerCase()}-to-${toExt}`, 'converted');
    downloadBlob(zipBlob, filename);
  }, [files, fromLabel, toExt, trackUsed, slug, downloadOne]);

  const isSingle = files.length === 1;
  const singleFile = isSingle ? files[0] : null;
  const allDone = files.length > 0 && files.every((f) => f.status === 'done');
  const doneCount = files.filter((f) => f.status === 'done').length;

  return {
    toExt,
    sourceFormat,
    targetFormat,
    isPdfOutput,
    showQuality,
    files,
    isProcessing,
    quality,
    setQuality,
    isSingle,
    singleFile,
    allDone,
    doneCount,
    validateAndAddFiles,
    removeFile,
    handleResetAll,
    processAll,
    downloadOne,
    downloadAllZip,
    isNextActionOpen,
    setIsNextActionOpen,
    downloadedPdf,
    downloadedImage,
  };
}
