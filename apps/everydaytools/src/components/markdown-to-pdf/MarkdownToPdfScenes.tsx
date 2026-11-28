import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { Eye, Sparkles } from 'lucide-react';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  type ConversionFormat,
} from '@/components/conversion';
import type { ToolResult } from '@/engine/tool-contract';
import { MarkdownToPdfPastePane } from './MarkdownToPdfPastePane';
import type { MarkdownToPdfMode } from '@/lib/markdown-to-pdf-logic';

export interface MarkdownToPdfScenesProps {
  mode: MarkdownToPdfMode;
  isStaged: boolean;
  isCompleted: boolean;
  isProcessing: boolean;
  sourceFormat: ConversionFormat;
  targetFormat: ConversionFormat;
  stagedFile: File | null;
  markdownInput: string;
  onMarkdownInputChange: (val: string) => void;
  onSubmitPaste: () => void;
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

export function MarkdownToPdfScenes({
  mode,
  isStaged,
  isCompleted,
  isProcessing,
  sourceFormat,
  targetFormat,
  stagedFile,
  markdownInput,
  onMarkdownInputChange,
  onSubmitPaste,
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
}: MarkdownToPdfScenesProps) {
  return (
    <AnimatePresence mode="wait">
      {/* ─── SCENE 1A : ARCHITECTURAL DROPZONE ─── */}
      {mode === 'upload' && !isStaged && !isCompleted && !isProcessing && (
        <ConversionDropzone
          sourceFormat={sourceFormat}
          title={isFr ? 'Glissez-déposez votre document Markdown' : 'Drag & drop your Markdown document'}
          description={
            isFr
              ? 'ou cliquez pour parcourir vos dossiers et convertir en document PDF haute fidélité (.pdf).'
              : 'or click to browse your files and convert to high-fidelity PDF document (.pdf).'
          }
          buttonLabel={isFr ? 'Sélectionner un fichier Markdown' : 'Select a Markdown file'}
          isDragging={isDragging}
          onFileSelected={onFileSelected}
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
        />
      )}

      {/* ─── SCENE 1B : CODEWORKSPACE FOR PASTE MODE ─── */}
      {mode === 'paste' && !isStaged && !isCompleted && !isProcessing && (
        <MarkdownToPdfPastePane
          markdownInput={markdownInput}
          onMarkdownInputChange={onMarkdownInputChange}
          onSubmit={onSubmitPaste}
          isFr={isFr}
        />
      )}

      {/* ─── SCENE 2 : STANDARDIZED ARCHITECTURAL STAGING ─── */}
      {isStaged && stagedFile && !isCompleted && !isProcessing && (
        <ConversionStaging
          sourceFile={stagedFile}
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          convertBtnLabel={isFr ? 'Convertir en PDF' : 'Convert to PDF'}
          changeFileBtnLabel={isFr ? 'Changer de fichier / texte' : 'Change file / text'}
          optionsSlot={optionsSlot}
          onConvert={onConvert}
          onReset={onReset}
        />
      )}

      {/* ─── SCENE 3 : UNIFIED KINETIC CONDUIT ─── */}
      {isProcessing && (
        <ConversionConduit
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          fileName={stagedFile?.name || 'document.md'}
          statusLabel={
            isFr
              ? 'Compilation du document PDF haute fidélité...'
              : 'Compiling high-fidelity PDF document...'
          }
        />
      )}

      {/* ─── SCENE 4 : HEROIC UNBOXED RESULT ─── */}
      {isCompleted && result && (
        <ConversionResult
          targetFormat={targetFormat}
          resultFileName={result.filename || 'document.pdf'}
          resultFileSize={result.data.size}
          downloadBtnLabel={isFr ? 'Télécharger le document PDF' : 'Download PDF document'}
          resetBtnLabel={isFr ? 'Convertir un autre document' : 'Convert another document'}
          onDownload={onDownload}
          onReset={onReset}
          extraActions={
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenPreview}
                className="h-12 px-6 rounded-full border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-base active:scale-[0.98] transition-[transform,background-color,border-color] duration-150 flex items-center gap-2.5 shadow-sm cursor-pointer"
              >
                <Eye size={16} strokeWidth={2.2} />
                <span>{isFr ? "Ouvrir l'aperçu PDF" : 'Open PDF preview'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenNextActions}
                className="h-12 px-6 rounded-full border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-base active:scale-[0.98] transition-[transform,background-color,border-color] duration-150 flex items-center gap-2.5 shadow-sm cursor-pointer"
              >
                <Sparkles size={16} strokeWidth={2.2} className="text-amber-500" />
                <span>{isFr ? 'Actions suivantes' : 'Next actions'}</span>
              </button>
            </div>
          }
        />
      )}
    </AnimatePresence>
  );
}
