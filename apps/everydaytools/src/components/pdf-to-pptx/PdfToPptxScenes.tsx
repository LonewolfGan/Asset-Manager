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

export interface PdfToPptxScenesProps {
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

export function PdfToPptxScenes({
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
}: PdfToPptxScenesProps) {
  return (
    <AnimatePresence mode="wait">
      {/* SCÈNE 1 : DÉPÔT INITIAL DU DOCUMENT PDF */}
      {!isStaged && !isProcessing && !isCompleted && (
        <ConversionDropzone
          key="dropzone"
          sourceFormat={sourceFormat}
          title={
            isFr
              ? 'Glissez-déposez votre document PDF'
              : 'Drag & drop your PDF document'
          }
          description={
            isFr
              ? 'ou cliquez pour parcourir vos dossiers et convertir vos diapositives en présentation PowerPoint éditable (.pptx).'
              : 'or click to browse your folders and convert your slides into an editable PowerPoint presentation (.pptx).'
          }
          buttonLabel={
            isFr ? 'Sélectionner un document PDF' : 'Select a PDF file'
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
          accept=".pdf,application/pdf"
        />
      )}

      {/* SCÈNE 2 : STAGING & CONFIGURATION DE LA PRÉSENTATION */}
      {isStaged && !isProcessing && !isCompleted && stagedFile && (
        <ConversionStaging
          key="staging"
          sourceFile={stagedFile}
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          convertBtnLabel={
            isFr ? 'Convertir en PowerPoint (.pptx)' : 'Convert to PowerPoint (.pptx)'
          }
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
              ? 'Rédaction sémantique et reconstruction des diapositives PowerPoint...'
              : 'Semantic redaction and reconstructing PowerPoint presentation slides...'
          }
        />
      )}

      {/* SCÈNE 4 : RÉSULTAT DE LA PRÉSENTATION POWERPOINT */}
      {isCompleted && result && (
        <ConversionResult
          key="result"
          targetFormat={targetFormat}
          resultFileName={result.filename}
          resultFileSize={result.data.size}
          downloadBtnLabel={
            isFr ? 'Télécharger la présentation PowerPoint' : 'Download PowerPoint presentation'
          }
          resetBtnLabel={
            isFr ? 'Convertir un autre document' : 'Convert another document'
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
