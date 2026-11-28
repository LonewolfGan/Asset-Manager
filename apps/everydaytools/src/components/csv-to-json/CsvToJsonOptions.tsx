import React from 'react';
import {
  DelimiterRadioGroup,
  EncodingSelector,
  DataPreviewTableLite,
} from '@workspace/ui/controls';

export interface CsvToJsonOptionsProps {
  delimiter: string;
  onDelimiterChange: (val: string) => void;
  encoding: string;
  onEncodingChange: (val: string) => void;
  outputFormat: 'array-of-objects' | '2d-array';
  onOutputFormatChange: (val: 'array-of-objects' | '2d-array') => void;
  indentation: number;
  onIndentationChange: (val: number) => void;
  dynamicTyping: boolean;
  onDynamicTypingChange: (val: boolean) => void;
  previewData?: { headers: string[]; rows: any[][] };
  isFr: boolean;
}

export function CsvToJsonOptions({
  delimiter,
  onDelimiterChange,
  encoding,
  onEncodingChange,
  outputFormat,
  onOutputFormatChange,
  indentation,
  onIndentationChange,
  dynamicTyping,
  onDynamicTypingChange,
  previewData,
  isFr,
}: CsvToJsonOptionsProps) {
  return (
    <div className="space-y-6 p-5 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/10 text-left">
      {/* Ligne 1 : Délimiteur & Encodage */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <DelimiterRadioGroup
          value={delimiter}
          onChange={onDelimiterChange}
          label={isFr ? 'Séparateur CSV source' : 'Source CSV Delimiter'}
          isFr={isFr}
          allowCustom
        />
        <EncodingSelector
          value={encoding}
          onChange={onEncodingChange}
          label={isFr ? 'Encodage du fichier' : 'File Encoding'}
          isFr={isFr}
        />
      </div>

      {/* Ligne 2 : Structure JSON & Indentation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-black/5 dark:border-white/5">
        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            {isFr ? 'Structure JSON de sortie' : 'Output JSON Structure'}
          </label>
          <div className="inline-flex p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/5 dark:border-white/10">
            <button
              type="button"
              aria-pressed={outputFormat === 'array-of-objects'}
              onClick={() => onOutputFormatChange('array-of-objects')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                outputFormat === 'array-of-objects'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {isFr ? 'Tableau d’objets [{}]' : 'Array of objects [{}]'}
            </button>
            <button
              type="button"
              aria-pressed={outputFormat === '2d-array'}
              onClick={() => onOutputFormatChange('2d-array')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                outputFormat === '2d-array'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {isFr ? 'Matrice 2D [[]]' : '2D Matrix [[]]'}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
            {isFr ? 'Indentation JSON' : 'JSON Indentation'}
          </label>
          <div className="inline-flex p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] border border-black/5 dark:border-white/10">
            <button
              type="button"
              aria-pressed={indentation === 2}
              onClick={() => onIndentationChange(2)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                indentation === 2
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              2 {isFr ? 'espaces' : 'spaces'}
            </button>
            <button
              type="button"
              aria-pressed={indentation === 4}
              onClick={() => onIndentationChange(4)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                indentation === 4
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              4 {isFr ? 'espaces' : 'spaces'}
            </button>
            <button
              type="button"
              aria-pressed={indentation === 0}
              onClick={() => onIndentationChange(0)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                indentation === 0
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {isFr ? 'Minifié / Compact' : 'Minified'}
            </button>
          </div>
        </div>
      </div>

      {/* Ligne 3 : Typage dynamique */}
      <div className="pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
            {isFr ? 'Typage automatique des nombres & booléens' : 'Auto-type numbers and booleans'}
          </span>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {isFr
              ? 'Convertit les chaînes numériques en nombres et "true"/"false" en booléens JSON.'
              : 'Converts numeric strings to JSON numbers and "true"/"false" to booleans.'}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-label={
            isFr
              ? 'Activer le typage automatique des nombres et booléens'
              : 'Enable auto-typing of numbers and booleans'
          }
          aria-checked={dynamicTyping}
          onClick={() => onDynamicTypingChange(!dynamicTyping)}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
            dynamicTyping ? 'bg-primary' : 'bg-zinc-300 dark:bg-zinc-700'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
              dynamicTyping ? 'translate-x-4.5' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Ligne 4 : Aperçu des données */}
      {previewData && previewData.headers.length > 0 && (
        <DataPreviewTableLite
          headers={previewData.headers}
          rows={previewData.rows}
          label={isFr ? 'Aperçu des données CSV' : 'CSV Data preview'}
          isFr={isFr}
          maxRows={4}
        />
      )}
    </div>
  );
}
