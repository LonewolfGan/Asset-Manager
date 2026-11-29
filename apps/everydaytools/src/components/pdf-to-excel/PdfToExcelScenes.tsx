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

export interface PdfToExcelScenesProps {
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

export function PdfToExcelScenes({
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
}: PdfToExcelScenesProps) {
  return (
    <AnimatePresence mode="wait">
      {/* SCÈNE 1 : DÉPÔT INITIAL DU DOCUMENT PDF */}
      {!isStaged && !isProcessing && !isCompleted && (
        <ConversionDropzone
          sourceFormat={sourceFormat}
          title={
            isFr
              ? 'Glissez-déposez votre document PDF'
              : 'Drag & drop your PDF document'
          }
          description={
            isFr
              ? 'ou cliquez pour parcourir vos dossiers et extraire vos tableaux en classeur Excel (.xlsx).'
              : 'or click to browse your folders and extract your tables into an Excel workbook (.xlsx).'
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

      {/* SCÈNE 2 : STAGING & CONFIGURATION DU DOCUMENT */}
      {isStaged && !isProcessing && !isCompleted && stagedFile && (
        <ConversionStaging
          sourceFile={stagedFile}
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          convertBtnLabel={
            isFr ? 'Convertir en Excel (.xlsx)' : 'Convert to Excel (.xlsx)'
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
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          fileName={stagedFile?.name}
          statusLabel={
            isFr
              ? 'Extraction géométrique et génération du classeur Excel (.xlsx)...'
              : 'Geometric extraction and Excel workbook generation (.xlsx)...'
          }
        />
      )}

      {/* SCÈNE 4 : RÉSULTAT DU CLASSEUR EXCEL */}
      {isCompleted && result && (
        <ConversionResult
          targetFormat={targetFormat}
          resultFileName={result.filename}
          resultFileSize={result.data.size}
          downloadBtnLabel={
            isFr ? 'Télécharger le classeur Excel' : 'Download Excel workbook'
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
