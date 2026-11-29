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

export interface EpubToPdfScenesProps {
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

export function EpubToPdfScenes({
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
}: EpubToPdfScenesProps) {
  return (
    <AnimatePresence mode="wait">
      {/* SCÈNE 1 : SÉLECTION DU LIVRE EPUB */}
      {!isStaged && !isProcessing && !isCompleted && (
        <ConversionDropzone
          key="dropzone"
          sourceFormat={sourceFormat}
          title={isFr ? 'Glissez-déposez votre livre EPUB' : 'Drag & drop your EPUB e-book'}
          description={
            isFr
              ? 'ou cliquez pour parcourir vos dossiers et convertir en document PDF haute définition (.pdf).'
              : 'or click to browse your files and convert to high-definition PDF (.pdf).'
          }
          buttonLabel={isFr ? 'Sélectionner un fichier EPUB' : 'Select an EPUB file'}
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
          accept=".epub,application/epub+zip"
        />
      )}

      {/* SCÈNE 2 : STAGING & CONFIGURATION DU RENDU */}
      {isStaged && !isProcessing && !isCompleted && stagedFile && (
        <ConversionStaging
          key="staging"
          sourceFile={stagedFile}
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          convertBtnLabel={isFr ? 'Convertir en PDF' : 'Convert to PDF'}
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
              ? 'Refusion typographique et conversion du livre en document PDF haute fidélité...'
              : 'Typographic reflow and converting e-book to high-fidelity PDF...'
          }
        />
      )}

      {/* SCÈNE 4 : RÉSULTAT DU DOCUMENT PDF */}
      {isCompleted && result && (
        <ConversionResult
          key="result"
          targetFormat={targetFormat}
          resultFileName={result.filename}
          resultFileSize={result.data.size}
          downloadBtnLabel={isFr ? 'Télécharger le document PDF' : 'Download PDF document'}
          resetBtnLabel={isFr ? 'Convertir un autre livre' : 'Convert another e-book'}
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
