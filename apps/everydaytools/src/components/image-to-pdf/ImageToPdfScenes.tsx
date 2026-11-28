import React from 'react';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  type ConversionFormat,
} from '@/components/conversion';
import { ImageToPdfFileList } from './ImageToPdfFileList';
import {
  ImageToPdfOptionsComponent,
  type ImageToPdfOptionsProps,
} from './ImageToPdfOptions';
import type { ToolProgress, ToolResult } from '@/engine/tool-contract';

export interface ImageToPdfScenesProps {
  files: File[];
  totalSize: number;
  isProcessing: boolean;
  progress: ToolProgress;
  result: ToolResult<Blob> | null;
  isDragging: boolean;
  sourceFormat: ConversionFormat;
  targetPdfFormat: ConversionFormat;
  outputFilename: string;
  isFr: boolean;
  optionsProps: Omit<ImageToPdfOptionsProps, 'isFr' | 'disabled' | 'outputFilename' | 'onOutputFilenameChange'>;
  onFilesSelected: (files: File[]) => void;
  onAddFiles: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onConvert: () => void;
  onDownload: () => void;
  onReset: () => void;
  onOutputFilenameChange: (name: string) => void;
}

export function ImageToPdfScenes({
  files,
  totalSize,
  isProcessing,
  progress,
  result,
  isDragging,
  sourceFormat,
  targetPdfFormat,
  outputFilename,
  isFr,
  optionsProps,
  onFilesSelected,
  onAddFiles,
  onRemoveFile,
  onDragOver,
  onDragLeave,
  onDrop,
  onConvert,
  onDownload,
  onReset,
  onOutputFilenameChange,
}: ImageToPdfScenesProps) {
  // Scene 1: Dropzone
  if (files.length === 0 && !result && !isProcessing) {
    return (
      <ConversionDropzone
        sourceFormat={sourceFormat}
        title={
          isFr
            ? 'Convertir et combiner des images en PDF'
            : 'Convert and combine images to PDF'
        }
        description={
          isFr
            ? 'Glissez-déposez vos images (JPG, PNG, WebP, HEIC, AVIF, TIFF, BMP) pour générer un document PDF haute résolution.'
            : 'Drag and drop your images (JPG, PNG, WebP, HEIC, AVIF, TIFF, BMP) to generate a high-resolution PDF document.'
        }
        buttonLabel={isFr ? 'Sélectionner des images' : 'Select images'}
        accept="image/*,.jpg,.jpeg,.png,.webp,.avif,.gif,.tiff,.bmp,.heic,.heif,.svg"
        multiple={true}
        isDragging={isDragging}
        onFilesSelected={onFilesSelected}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      />
    );
  }

  // Scene 3: Processing Conduit
  if (isProcessing) {
    return (
      <ConversionConduit
        sourceFormat={sourceFormat}
        targetFormat={targetPdfFormat}
        fileName={
          files.length === 1
            ? files[0].name
            : `${files.length} images`
        }
        statusLabel={
          progress.message ||
          (isFr
            ? `Assemblage de ${files.length} image(s) dans le PDF (${progress.percent}%)...`
            : `Assembling ${files.length} image(s) into PDF (${progress.percent}%)...`)
        }
      />
    );
  }

  // Scene 4: Result Card
  if (result && !isProcessing) {
    const pageCount = (result.metadata?.pageCount as number) || files.length || 1;
    return (
      <ConversionResult
        targetFormat={targetPdfFormat}
        resultFileName={result.filename}
        resultFileSize={result.resultSize}
        downloadBtnLabel={
          isFr
            ? `Télécharger le PDF (${pageCount} ${pageCount === 1 ? 'page' : 'pages'})`
            : `Download PDF (${pageCount} ${pageCount === 1 ? 'page' : 'pages'})`
        }
        resetBtnLabel={isFr ? "Convertir d'autres images" : 'Convert more images'}
        onDownload={onDownload}
        onReset={onReset}
      />
    );
  }

  // Scene 2: Staging with File List & Options
  const stagedFile = React.useMemo(() => {
    if (files.length === 0) return null;
    const f = new File(
      [''],
      files.length === 1 ? files[0].name : `${files.length} images`,
      { type: files[0].type || 'image/jpeg' }
    );
    Object.defineProperty(f, 'size', { value: totalSize });
    return f;
  }, [files, totalSize]);

  return (
    <ConversionStaging
      sourceFormat={sourceFormat}
      targetFormat={targetPdfFormat}
      sourceFile={stagedFile!}
      targetFileName={outputFilename}
      targetSubLabel={`${files.length} ${files.length === 1 ? 'image' : 'images'}`}
      convertBtnLabel={
        files.length === 1
          ? isFr
            ? 'Convertir en PDF'
            : 'Convert to PDF'
          : isFr
          ? `Combiner les ${files.length} images en PDF`
          : `Combine ${files.length} images into PDF`
      }
      changeFileBtnLabel={isFr ? 'Recommencer' : 'Start over'}
      onConvert={onConvert}
      onReset={onReset}
      optionsSlot={
        <div className="space-y-4">
          <ImageToPdfFileList
            files={files}
            totalSize={totalSize}
            onRemoveFile={onRemoveFile}
            onAddFiles={onAddFiles}
            isFr={isFr}
          />
          <ImageToPdfOptionsComponent
            pageSize={optionsProps.pageSize}
            onPageSizeChange={optionsProps.onPageSizeChange}
            orientation={optionsProps.orientation}
            onOrientationChange={optionsProps.onOrientationChange}
            margin={optionsProps.margin}
            onMarginChange={optionsProps.onMarginChange}
            outputFilename={outputFilename}
            onOutputFilenameChange={onOutputFilenameChange}
            isFr={isFr}
          />
        </div>
      }
    />
  );
}
