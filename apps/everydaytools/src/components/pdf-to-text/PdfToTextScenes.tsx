import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { Sparkles, Eye } from 'lucide-react';
import { CopyButton } from '@/components/ui/copy-button';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  type ConversionFormat,
} from '@/components/conversion';
import type { ToolResult } from '@/engine/tool-contract';

export interface PdfToTextScenesProps {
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
  extractedText: string;
  onDownload: () => void;
  onOpenPreview: () => void;
  onOpenNextActions: () => void;
  isFr: boolean;
}

export function PdfToTextScenes({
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
  extractedText,
  onDownload,
  onOpenPreview,
  onOpenNextActions,
  isFr,
}: PdfToTextScenesProps) {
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
              ? 'ou cliquez pour parcourir vos dossiers et extraire le texte brut en fichier TXT UTF-8.'
              : 'or click to browse your folders and extract plain text into a UTF-8 TXT file.'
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
            isFr ? 'Extraire le texte brut' : 'Extract plain text'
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
              ? 'Extraction du contenu texte et détection de mise en page...'
              : 'Extracting text content and analyzing layout...'
          }
        />
      )}

      {/* SCÈNE 4 : RÉSULTAT DU DOCUMENT TEXTE */}
      {isCompleted && result && (
        <ConversionResult
          targetFormat={targetFormat}
          resultFileName={result.filename}
          resultFileSize={result.data.size}
          downloadBtnLabel={
            isFr ? 'Télécharger le fichier TXT' : 'Download TXT file'
          }
          resetBtnLabel={
            isFr ? 'Convertir un autre document' : 'Convert another document'
          }
          onReset={onReset}
          onDownload={onDownload}
          extraActions={
            <div className="flex items-center gap-2">
              <CopyButton
                text={extractedText}
                label={isFr ? 'Copier le texte' : 'Copy text'}
                copiedLabel={isFr ? 'Copié !' : 'Copied!'}
                variant="pill"
                className="h-9 px-4 text-xs font-sans"
              />
              <button
                type="button"
                onClick={onOpenPreview}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-border/60 bg-muted/40 hover:bg-muted text-foreground transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                {isFr ? "Voir l'aperçu" : 'Preview text'}
              </button>
              <button
                type="button"
                onClick={onOpenNextActions}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-accent/40 bg-accent/10 hover:bg-accent/20 text-accent transition-colors cursor-pointer"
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
