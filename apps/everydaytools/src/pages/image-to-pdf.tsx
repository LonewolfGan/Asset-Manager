import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import ToolPageLayout from '@/components/ToolPageLayout';
import { ToolWorkspace } from '@/components/ToolContent';
import { useLocale } from '@/hooks/use-locale';
import { toast } from '@/hooks/use-toast';
import { useToolWorkflow } from '@/engine/use-tool-workflow';
import { imageToPdfEngine } from '@/engine/engines/image-to-pdf-engine';
import { useFileDrop } from '@/hooks/use-file-drop';
import { consumeHandoffFile } from '@/lib/file-handoff';
import {
  getSourceImagesFormat,
  getTargetPdfFormat,
  filterValidImageFiles,
  validateImageFiles,
  buildCombinedPdfFilename,
  cleanErrorMessage,
  type PageSizeOption,
  type PageOrientation,
  type PageMarginOption,
} from '@/lib/image-to-pdf-logic';
import { ImageToPdfScenes } from '@/components/image-to-pdf';
import { ReciprocalTitle, NextActionModal } from '@/components/conversion';

export default function ImageToPdf() {
  const { t, locale } = useLocale();
  const isFr = locale === 'FR';

  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('fit');
  const [orientation, setOrientation] = useState<PageOrientation>('auto');
  const [margin, setMargin] = useState<PageMarginOption>('none');
  const [outputFilename, setOutputFilename] = useState<string>(
    isFr ? 'images_combine.pdf' : 'combined_images.pdf'
  );
  const [isNextActionOpen, setIsNextActionOpen] = useState(false);

  const sourceFormat = useMemo(() => getSourceImagesFormat(), []);
  const targetPdfFormat = useMemo(() => getTargetPdfFormat(isFr), [isFr]);
  const totalSize = useMemo(() => files.reduce((acc, f) => acc + f.size, 0), [files]);

  const customEngine = useMemo(() => {
    return {
      ...imageToPdfEngine,
      execute: (inputFiles: File[], options?: any) =>
        imageToPdfEngine.execute(inputFiles, {
          pageSize,
          orientation,
          margin,
          outputFilename,
          isFr,
          ...options,
        }),
    };
  }, [pageSize, orientation, margin, outputFilename, isFr]);

  const {
    isProcessing,
    progress,
    result,
    handleExecute,
    handleReset: resetWorkflow,
  } = useToolWorkflow<File[], Blob>({
    engine: customEngine,
    toolSlug: 'image-to-pdf',
    category: 'image',
    autoConsumeHandoff: false,
    onError: (err) => {
      toast({
        variant: 'destructive',
        title: isFr ? 'Erreur de conversion' : 'Conversion error',
        description: cleanErrorMessage(err, isFr),
      });
    },
  });

  const handleFilesSelected = useCallback(
    (selectedFiles: File[]) => {
      const { validFiles, invalidCount } = filterValidImageFiles(selectedFiles);
      if (invalidCount > 0) {
        toast({
          variant: 'destructive',
          title: isFr ? 'Format non supporté' : 'Unsupported format',
          description: isFr
            ? 'Certains fichiers ont été ignorés car ils ne sont pas des images valides.'
            : 'Some files were ignored because they are not valid images.',
        });
      }

      const validation = validateImageFiles(validFiles);
      if (!validation.valid) {
        if (validation.error === 'files_too_large') {
          toast({
            variant: 'destructive',
            title: isFr ? 'Fichiers trop volumineux' : 'Files too large',
            description: isFr
              ? 'La taille cumulée des images dépasse la limite de 100 Mo.'
              : 'Cumulative image size exceeds the 100 MB limit.',
          });
        }
        return;
      }

      setFiles(validFiles);
      setOutputFilename(buildCombinedPdfFilename(validFiles, isFr));
    },
    [isFr]
  );

  const handleAddFiles = useCallback(
    (newFiles: File[]) => {
      const { validFiles, invalidCount } = filterValidImageFiles(newFiles);
      if (invalidCount > 0) {
        toast({
          variant: 'destructive',
          title: isFr ? 'Format non supporté' : 'Unsupported format',
          description: isFr
            ? 'Certains fichiers ont été ignorés car ils ne sont pas des images valides.'
            : 'Some files were ignored because they are not valid images.',
        });
      }

      setFiles((prev) => {
        const combined = [...prev, ...validFiles];
        const validation = validateImageFiles(combined);
        if (!validation.valid && validation.error === 'files_too_large') {
          toast({
            variant: 'destructive',
            title: isFr ? 'Fichiers trop volumineux' : 'Files too large',
            description: isFr
              ? 'La taille cumulée des images dépasse la limite de 100 Mo.'
              : 'Cumulative image size exceeds the 100 MB limit.',
          });
          return prev;
        }
        setOutputFilename(buildCombinedPdfFilename(combined, isFr));
        return combined;
      });
    },
    [isFr]
  );

  const handleRemoveFile = useCallback(
    (index: number) => {
      setFiles((prev) => {
        const next = prev.filter((_, i) => i !== index);
        setOutputFilename(buildCombinedPdfFilename(next, isFr));
        return next;
      });
    },
    [isFr]
  );

  const handleReset = useCallback(() => {
    resetWorkflow();
    setFiles([]);
    setOutputFilename(isFr ? 'images_combine.pdf' : 'combined_images.pdf');
    setIsNextActionOpen(false);
  }, [resetWorkflow, isFr]);

  const { isDragging, handleDragOver, handleDragLeave, handleDrop } = useFileDrop({
    onFilesSelected: handleFilesSelected,
    accept: 'image/*,.jpg,.jpeg,.png,.webp,.avif,.gif,.tiff,.bmp,.heic,.heif,.svg',
  });

  useEffect(() => {
    const staged = consumeHandoffFile();
    if (staged) {
      handleFilesSelected([staged]);
    }
  }, [handleFilesSelected]);

  const handleConvert = useCallback(async () => {
    if (files.length === 0 || isProcessing) return;
    await handleExecute(files);
  }, [files, isProcessing, handleExecute]);

  const handleDownload = useCallback(() => {
    if (!result?.data) return;
    const url = URL.createObjectURL(result.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setIsNextActionOpen(true);
  }, [result]);

  const title = t.tools['image-to-pdf']?.title ?? 'Image to PDF';
  const desc =
    t.tools['image-to-pdf']?.description ??
    'Combine multiple JPG, PNG, WEBP, and HEIC images into a single PDF document.';

  return (
    <ToolPageLayout
      breadcrumb={[t.nav.breadcrumb.home, t.nav.breadcrumb.image, title]}
      title={
        <ReciprocalTitle
          currentSlug="image-to-pdf"
          isFr={isFr}
          fallbackTitle={title}
        />
      }
      description={desc}
      seoSlug="image-to-pdf"
    >
      <ToolWorkspace noGrid>
        <div className="w-full max-w-5xl mx-auto">
          <AnimatePresence mode="wait">
            <ImageToPdfScenes
              files={files}
              totalSize={totalSize}
              isProcessing={isProcessing}
              progress={progress}
              result={result}
              isDragging={isDragging}
              sourceFormat={sourceFormat}
              targetPdfFormat={targetPdfFormat}
              outputFilename={outputFilename}
              isFr={isFr}
              optionsProps={{
                pageSize,
                onPageSizeChange: setPageSize,
                orientation,
                onOrientationChange: setOrientation,
                margin,
                onMarginChange: setMargin,
              }}
              onFilesSelected={handleFilesSelected}
              onAddFiles={handleAddFiles}
              onRemoveFile={handleRemoveFile}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onConvert={handleConvert}
              onDownload={handleDownload}
              onReset={handleReset}
              onOutputFilenameChange={setOutputFilename}
            />
          </AnimatePresence>

          <NextActionModal
            toolId="image-to-pdf"
            isOpen={isNextActionOpen}
            onClose={() => setIsNextActionOpen(false)}
            resultBlob={result?.data ?? null}
            resultFilename={result?.filename ?? outputFilename}
          />
        </div>
      </ToolWorkspace>
    </ToolPageLayout>
  );
}
