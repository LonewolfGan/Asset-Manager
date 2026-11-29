import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  type ConversionFormat,
} from '@/components/conversion';
import type { ToolResult } from '@/engine/tool-contract';

export interface PptxToImagesScenesProps {
  isStaged: boolean;
  isCompleted: boolean;
  isProcessing: boolean;
  sourceFormat: ConversionFormat;
  targetFormat: ConversionFormat;
  stagedFile: File | null;
  isDragging: boolean;
  setIsDragging: (d: boolean) => void;
  onFileSelected: (f: File) => void;
  optionsSlot: React.ReactNode;
  onConvert: () => void;
  onReset: () => void;
  result: ToolResult<Blob> | null;
  onDownload: () => void;
  onOpenNextActions: () => void;
  isFr: boolean;
}

export function PptxToImagesScenes({
  isStaged,
  isCompleted,
  isProcessing,
  sourceFormat,
  targetFormat,
  stagedFile,
  isDragging,
  setIsDragging,
  onFileSelected,
  optionsSlot,
  onConvert,
  onReset,
  result,
  onDownload,
  onOpenNextActions,
  isFr,
}: PptxToImagesScenesProps) {
  return (
    <AnimatePresence mode="wait">
      {/* SCÈNE 1 : SÉLECTION DE LA PRÉSENTATION POWERPOINT */}
      {!isStaged && !isProcessing && !isCompleted && (
        <ConversionDropzone
          key="dropzone"
          sourceFormat={sourceFormat}
          title={
            isFr
              ? 'Glissez-déposez votre présentation PowerPoint'
              : 'Drag & drop your PowerPoint presentation'
          }
          description={
            isFr
              ? 'ou cliquez pour parcourir vos dossiers et extraire chaque diapositive en images haute définition (PNG ou JPG) dans une archive ZIP.'
              : 'or click to browse your folders and extract every slide as high-definition images (PNG or JPG) in a ZIP archive.'
          }
          buttonLabel={
            isFr ? 'Sélectionner un fichier PowerPoint' : 'Select a PowerPoint file'
          }
          isDragging={isDragging}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) onFileSelected(f);
          }}
          onFileSelected={onFileSelected}
          accept=".pptx,.ppt,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-powerpoint"
        />
      )}

      {/* SCÈNE 2 : STAGING & CONFIGURATION DE L'EXTRACTION */}
      {isStaged && !isProcessing && !isCompleted && stagedFile && (
        <ConversionStaging
          key="staging"
          sourceFile={stagedFile}
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          convertBtnLabel={isFr ? 'Extraire les images (ZIP)' : 'Extract images (ZIP)'}
          changeFileBtnLabel={isFr ? 'Changer de fichier' : 'Change file'}
          onConvert={onConvert}
          onReset={onReset}
          optionsSlot={optionsSlot}
        />
      )}

      {/* SCÈNE 3 : CONDUIT CINÉTIQUE */}
      {isProcessing && (
        <ConversionConduit
          key="conduit"
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          fileName={stagedFile?.name}
          statusLabel={
            isFr
              ? 'Rendu vectoriel et extraction des diapositives en images haute définition...'
              : 'Vector rendering and extracting slides into high-definition images...'
          }
        />
      )}

      {/* SCÈNE 4 : RÉSULTAT DE L'ARCHIVE ZIP */}
      {isCompleted && result && (
        <ConversionResult
          key="result"
          targetFormat={targetFormat}
          resultFileName={result.filename}
          resultFileSize={result.data.size}
          downloadBtnLabel={
            isFr ? 'Télécharger l’archive ZIP' : 'Download ZIP archive'
          }
          resetBtnLabel={
            isFr ? 'Convertir une autre présentation' : 'Convert another presentation'
          }
          onReset={onReset}
          onDownload={onDownload}
          extraActions={
            <button
              type="button"
              onClick={onOpenNextActions}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.07] dark:hover:bg-white/[0.10] text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isFr ? 'Continuer avec...' : 'Continue with...'}
            </button>
          }
        />
      )}
    </AnimatePresence>
  );
}
