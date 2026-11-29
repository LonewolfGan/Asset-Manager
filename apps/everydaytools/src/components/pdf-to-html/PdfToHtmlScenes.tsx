import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { Sparkles, Eye } from 'lucide-react';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  type ConversionFormat,
} from '@/components/conversion';
import type { ToolResult } from '@/engine/tool-contract';

export interface PdfToHtmlScenesProps {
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
  onOpenPreview: () => void;
  onOpenNextActions: () => void;
  isFr: boolean;
}

export function PdfToHtmlScenes({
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
  onOpenPreview,
  onOpenNextActions,
  isFr,
}: PdfToHtmlScenesProps) {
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
              ? 'ou cliquez pour parcourir vos dossiers et convertir votre document en page web HTML5 (.html).'
              : 'or click to browse your folders and convert your document into an HTML5 webpage (.html).'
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
            isFr ? 'Convertir en HTML5 (.html)' : 'Convert to HTML5 (.html)'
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
              ? 'Extraction vectorielle et génération de la page HTML5...'
              : 'Vector extraction and HTML5 webpage generation...'
          }
        />
      )}

      {/* SCÈNE 4 : RÉSULTAT DU DOCUMENT HTML5 */}
      {isCompleted && result && (
        <ConversionResult
          targetFormat={targetFormat}
          resultFileName={result.filename}
          resultFileSize={result.data.size}
          downloadBtnLabel={
            isFr ? 'Télécharger le fichier HTML' : 'Download HTML file'
          }
          resetBtnLabel={
            isFr ? 'Convertir un autre document' : 'Convert another document'
          }
          onReset={onReset}
          onDownload={onDownload}
          extraActions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenPreview}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-border/60 bg-muted/40 hover:bg-muted text-foreground transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                {isFr ? 'Aperçu du code' : 'Preview code'}
              </button>
              <button
                type="button"
                onClick={onOpenNextActions}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.05] hover:bg-black/[0.07] dark:hover:bg-white/[0.10] text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {isFr ? 'Continuer avec...' : 'Continue with...'}
              </button>
            </div>
          }
        />
      )}
    </AnimatePresence>
  );
}
