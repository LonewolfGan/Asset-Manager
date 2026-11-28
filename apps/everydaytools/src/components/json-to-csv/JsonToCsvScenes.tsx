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
import { CsvJsonPasteWorkspace } from '@/components/csv-to-json/CsvJsonPasteWorkspace';
import { CsvJsonResultActions } from '@/components/csv-to-json/CsvJsonResultActions';
import type { ConversionInputMode } from '@/lib/csv-json-conversion-logic';

export interface JsonToCsvScenesProps {
  mode: ConversionInputMode;
  isStaged: boolean;
  isCompleted: boolean;
  isProcessing: boolean;
  sourceFormat: ConversionFormat;
  targetFormat: ConversionFormat;
  stagedFile: File | null;
  jsonText: string;
  onJsonTextChange: (val: string) => void;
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

export function JsonToCsvScenes({
  mode,
  isStaged,
  isCompleted,
  isProcessing,
  sourceFormat,
  targetFormat,
  stagedFile,
  jsonText,
  onJsonTextChange,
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
}: JsonToCsvScenesProps) {
  return (
    <AnimatePresence mode="wait">
      {/* ─── SCENE 1A : DROPZONE UPLOAD ─── */}
      {mode === 'upload' && !isStaged && !isCompleted && !isProcessing && (
        <ConversionDropzone
          sourceFormat={sourceFormat}
          title={isFr ? 'Glissez-déposez votre fichier JSON' : 'Drag & drop your JSON file here'}
          description={
            isFr
              ? 'ou cliquez pour parcourir vos dossiers et convertir en tableau CSV délimité (.csv).'
              : 'or click to browse your files and convert to delimited CSV (.csv).'
          }
          buttonLabel={isFr ? 'Sélectionner un fichier JSON' : 'Select a JSON file'}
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
          rawText={jsonText}
          onTextChange={onJsonTextChange}
          onSubmit={onSubmitPaste}
          direction="json-to-csv"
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
          convertBtnLabel={isFr ? 'Convertir en CSV' : 'Convert to CSV'}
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
          fileName={stagedFile?.name || 'data.json'}
          statusLabel={
            isFr
              ? 'Transformation tabulaire JSON → CSV...'
              : 'Tabular transformation JSON → CSV...'
          }
        />
      )}

      {/* ─── SCENE 4 : RÉSULTAT DE CONVERSION ─── */}
      {isCompleted && result && (
        <ConversionResult
          targetFormat={targetFormat}
          resultFileName={result.filename || 'converted.csv'}
          resultFileSize={result.data.size}
          downloadBtnLabel={isFr ? 'Télécharger le fichier CSV (.csv)' : 'Download CSV file (.csv)'}
          resetBtnLabel={isFr ? "Convertir d'autres données" : 'Convert more data'}
          onDownload={onDownload}
          onReset={onReset}
          onOpenNextAction={onOpenNextAction}
          extraActions={
            <CsvJsonResultActions
              onOpenPreview={onOpenPreview}
              textOutput={textOutput}
              targetFormatName="CSV"
              isFr={isFr}
            />
          }
        />
      )}
    </AnimatePresence>
  );
}
