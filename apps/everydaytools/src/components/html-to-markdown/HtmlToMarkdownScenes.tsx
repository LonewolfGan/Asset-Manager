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
import { HtmlToMarkdownPastePane } from './HtmlToMarkdownPastePane';
import { CopyButton } from '@/components/ui/copy-button';
import { Eye } from 'lucide-react';

export interface HtmlToMarkdownScenesProps {
  mode: 'upload' | 'paste';
  isStaged: boolean;
  isCompleted: boolean;
  isProcessing: boolean;
  sourceFormat: ConversionFormat;
  targetFormat: ConversionFormat;
  stagedFile: File | null;
  htmlInput: string;
  onHtmlInputChange: (val: string) => void;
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
  onOpenNextAction?: () => void;
  textOutput: string;
  isFr: boolean;
}

export function HtmlToMarkdownScenes({
  mode,
  isStaged,
  isCompleted,
  isProcessing,
  sourceFormat,
  targetFormat,
  stagedFile,
  htmlInput,
  onHtmlInputChange,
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
  onOpenNextAction,
  textOutput,
  isFr,
}: HtmlToMarkdownScenesProps) {
  return (
    <AnimatePresence mode="wait">
      {/* ─── SCENE 1A : DROPZONE UPLOAD ─── */}
      {mode === 'upload' && !isStaged && !isCompleted && !isProcessing && (
        <ConversionDropzone
          sourceFormat={sourceFormat}
          title={isFr ? 'Glissez-déposez votre fichier HTML' : 'Drag & drop your HTML file here'}
          description={
            isFr
              ? 'ou cliquez pour parcourir vos dossiers et convertir en syntaxe Markdown épurée (.md).'
              : 'or click to browse your files and convert to clean Markdown (.md).'
          }
          buttonLabel={isFr ? 'Sélectionner un fichier HTML' : 'Select an HTML file'}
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
        <HtmlToMarkdownPastePane
          htmlInput={htmlInput}
          onHtmlInputChange={onHtmlInputChange}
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
          convertBtnLabel={isFr ? 'Convertir en Markdown' : 'Convert to Markdown'}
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
          fileName={stagedFile?.name || 'document.html'}
          statusLabel={isFr ? 'Conversion en Markdown...' : 'Converting to Markdown...'}
        />
      )}

      {/* ─── SCENE 4 : RÉSULTAT (TÉLÉCHARGEMENT & APERÇU) ─── */}
      {isCompleted && result && (
        <ConversionResult
          targetFormat={targetFormat}
          resultFileName={result.filename || 'document.md'}
          resultFileSize={result.data.size}
          downloadBtnLabel={isFr ? 'Télécharger le Markdown (.md)' : 'Download Markdown (.md)'}
          resetBtnLabel={isFr ? 'Convertir un autre document' : 'Convert another document'}
          onDownload={onDownload}
          onReset={onReset}
          onOpenNextAction={onOpenNextAction}
          extraActions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenPreview}
                className="h-10 px-4 rounded-xl border border-border/80 bg-surface/50 hover:bg-surface text-zinc-700 dark:text-zinc-300 font-medium text-xs transition-[background-color,border-color] flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <Eye size={14} />
                <span>{isFr ? 'Aperçu' : 'Preview'}</span>
              </button>
              <CopyButton
                text={textOutput}
                label={isFr ? 'Copier le Markdown' : 'Copy Markdown'}
                copiedLabel={isFr ? 'Copié !' : 'Copied!'}
              />
            </div>
          }
        />
      )}
    </AnimatePresence>
  );
}
