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
import { CsvJsonPasteWorkspace } from './CsvJsonPasteWorkspace';
import { CsvJsonResultActions } from './CsvJsonResultActions';
import type { ConversionInputMode } from '@/lib/csv-json-conversion-logic';

export interface CsvToJsonScenesProps {
  mode: ConversionInputMode;
  isStaged: boolean;
  isCompleted: boolean;
  isProcessing: boolean;
  sourceFormat: ConversionFormat;
  targetFormat: ConversionFormat;
  stagedFile: File | null;
  csvText: string;
  onCsvTextChange: (val: string) => void;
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

export function CsvToJsonScenes({
  mode,
  isStaged,
  isCompleted,
  isProcessing,
  sourceFormat,
  targetFormat,
  stagedFile,
  csvText,
  onCsvTextChange,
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
}: CsvToJsonScenesProps) {
  return (
    <AnimatePresence mode="wait">
      {/* ─── SCENE 1A : DROPZONE UPLOAD ─── */}
      {mode === 'upload' && !isStaged && !isCompleted && !isProcessing && (
        <ConversionDropzone
          sourceFormat={sourceFormat}
          title={isFr ? 'Glissez-déposez votre fichier CSV' : 'Drag & drop your CSV file here'}
          description={
            isFr
              ? 'ou cliquez pour parcourir vos dossiers et convertir en JSON structuré (.json).'
              : 'or click to browse your files and convert to structured JSON (.json).'
          }
          buttonLabel={isFr ? 'Sélectionner un fichier CSV' : 'Select a CSV file'}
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
        <CsvJsonPasteWorkspace
          rawText={csvText}
          onTextChange={onCsvTextChange}
          onSubmit={onSubmitPaste}
          direction="csv-to-json"
          sourceFormat={sourceFormat}
          isFr={isFr}
        />
      )}

      {/* ─── SCENE 2 : STAGING DE CONVERSION ─── */}
      {isStaged && stagedFile && !isCompleted && !isProcessing && (
        <ConversionStaging
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          sourceFile={stagedFile}
          convertBtnLabel={isFr ? 'Convertir en JSON' : 'Convert to JSON'}
          changeFileBtnLabel={isFr ? 'Changer de fichier / données' : 'Change file / data'}
          optionsSlot={optionsSlot}
          onConvert={onConvert}
          onReset={onReset}
        />
      )}

      {/* ─── SCENE 3 : CONDUIT DE CONVERSION ─── */}
      {isProcessing && (
        <ConversionConduit
          sourceFormat={sourceFormat}
          targetFormat={targetFormat}
          fileName={stagedFile?.name || 'data.csv'}
          statusLabel={
            isFr
              ? 'Transformation structurée CSV → JSON...'
              : 'Structured transformation CSV → JSON...'
          }
        />
      )}

      {/* ─── SCENE 4 : RÉSULTAT DE CONVERSION ─── */}
      {isCompleted && result && (
        <ConversionResult
          targetFormat={targetFormat}
          resultFileName={result.filename || 'converted.json'}
          resultFileSize={result.data.size}
          downloadBtnLabel={isFr ? 'Télécharger le fichier JSON (.json)' : 'Download JSON file (.json)'}
          resetBtnLabel={isFr ? "Convertir d'autres données" : 'Convert more data'}
          onDownload={onDownload}
          onReset={onReset}
          onOpenNextAction={onOpenNextAction}
          extraActions={
            <CsvJsonResultActions
              onOpenPreview={onOpenPreview}
              textOutput={textOutput}
              targetFormatName="JSON"
              isFr={isFr}
            />
          }
        />
      )}
    </AnimatePresence>
  );
}
