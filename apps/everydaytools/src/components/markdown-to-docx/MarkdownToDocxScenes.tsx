import React from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  ConversionDropzone,
  ConversionStaging,
  ConversionConduit,
  ConversionResult,
  type ConversionFormat,
} from '@/components/conversion';
import type { ToolResult } from '@/engine/tool-contract';
import { MarkdownToDocxPastePane } from './MarkdownToDocxPastePane';
import type { MarkdownToDocxMode } from '@/lib/markdown-to-docx-logic';

export interface MarkdownToDocxScenesProps {
  mode: MarkdownToDocxMode;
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
  onOpenNextAction?: () => void;
  isFr: boolean;
}

export function MarkdownToDocxScenes({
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
  onOpenNextAction,
  isFr,
}: MarkdownToDocxScenesProps) {
  return (
    <AnimatePresence mode="wait">
      {/* ─── SCENE 1A : DROPZONE UPLOAD ─── */}
      {mode === 'upload' && !isStaged && !isCompleted && !isProcessing && (
        <ConversionDropzone
          sourceFormat={sourceFormat}
          title={isFr ? 'Glissez-déposez votre document Markdown' : 'Drag & drop your Markdown document'}
          description={
            isFr
              ? 'ou cliquez pour parcourir vos dossiers et convertir en document Microsoft Word (.docx).'
              : 'or click to browse your files and convert to Microsoft Word document (.docx).'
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

      {/* ─── SCENE 1B : SAISIE DIRECTE (PASTE) ─── */}
      {mode === 'paste' && !isStaged && !isCompleted && !isProcessing && (
        <MarkdownToDocxPastePane
          markdownInput={markdownInput}
          onMarkdownInputChange={onMarkdownInputChange}
          onSubmit={onSubmitPaste}
          isFr={isFr}
        />
      )}

      {/* ─── SCENE 2 : STAGING (OPTIONS & PRÉPARATION) ─── */}
      {isStaged && stagedFile && !isCompleted && !isProcessing && (
        <ConversionStaging
          sourceFile={stagedFile}
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          convertBtnLabel={isFr ? 'Convertir en Word (.docx)' : 'Convert to Word (.docx)'}
          changeFileBtnLabel={isFr ? 'Changer de fichier / code' : 'Change file / code'}
          optionsSlot={optionsSlot}
          onConvert={onConvert}
          onReset={onReset}
        />
      )}

      {/* ─── SCENE 3 : CONDUIT (PROGRESSION TEMPS RÉEL) ─── */}
      {isProcessing && (
        <ConversionConduit
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          fileName={stagedFile?.name || 'document.md'}
          statusLabel={
            isFr
              ? 'Compilation en document Word OpenXML (.docx)...'
              : 'Compiling to OpenXML Word document (.docx)...'
          }
        />
      )}

      {/* ─── SCENE 4 : RÉSULTAT (TÉLÉCHARGEMENT) ─── */}
      {isCompleted && result && (
        <ConversionResult
          targetFormat={targetFormat}
          resultFileName={result.filename || 'document.docx'}
          resultFileSize={result.data.size}
          downloadBtnLabel={isFr ? 'Télécharger le document Word (.docx)' : 'Download Word document (.docx)'}
          resetBtnLabel={isFr ? 'Convertir un autre document' : 'Convert another document'}
          onDownload={onDownload}
          onReset={onReset}
          onOpenNextAction={onOpenNextAction}
        />
      )}
    </AnimatePresence>
  );
}
