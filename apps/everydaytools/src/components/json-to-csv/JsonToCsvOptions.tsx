import React from 'react';
import {
  DelimiterRadioGroup,
  EncodingSelector,
  DataPreviewTableLite,
} from '@workspace/ui/controls';

export interface JsonToCsvOptionsProps {
  delimiter: string;
  onDelimiterChange: (val: string) => void;
  encoding: string;
  onEncodingChange: (val: string) => void;
  flattenNested: boolean;
  onFlattenNestedChange: (val: boolean) => void;
  excelBom: boolean;
  onExcelBomChange: (val: boolean) => void;
  previewData?: { headers: string[]; rows: any[][] };
  isFr: boolean;
}

export function JsonToCsvOptions({
  delimiter,
  onDelimiterChange,
  encoding,
  onEncodingChange,
  flattenNested,
  onFlattenNestedChange,
  excelBom,
  onExcelBomChange,
  previewData,
  isFr,
}: JsonToCsvOptionsProps) {
  return (
    <div className="space-y-6 p-5 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/10 text-left">
      {/* Ligne 1 : Délimiteur & Encodage */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <DelimiterRadioGroup
          value={delimiter}
          onChange={onDelimiterChange}
          label={isFr ? 'Séparateur CSV cible' : 'Target CSV Delimiter'}
          isFr={isFr}
          allowCustom
        />
        <EncodingSelector
          value={encoding}
          onChange={onEncodingChange}
          label={isFr ? 'Encodage du fichier source' : 'Source File Encoding'}
          isFr={isFr}
        />
      </div>

      {/* Ligne 2 : Options d'aplatissement & Compatibilité Excel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-black/5 dark:border-white/5">
        <div className="flex items-center justify-between p-3 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/10">
          <div>
            <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
              {isFr ? 'Aplatir les objets imbriqués' : 'Flatten nested objects'}
            </span>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {isFr
                ? 'Convertit { user: { name: "..." } } en colonne "user.name".'
                : 'Flattens { user: { name: "..." } } into "user.name" column.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-label={
              isFr
                ? 'Activer l’aplatissement des objets imbriqués'
                : 'Enable nested object flattening'
            }
            aria-checked={flattenNested}
            onClick={() => onFlattenNestedChange(!flattenNested)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
              flattenNested ? 'bg-primary' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                flattenNested ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between p-3 rounded-xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/10">
          <div>
            <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
              {isFr ? 'Compatibilité Excel (BOM UTF-8)' : 'Excel Compatibility (UTF-8 BOM)'}
            </span>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {isFr
                ? 'Garantit l’affichage des accents dans Microsoft Excel sous Windows.'
                : 'Ensures special characters and accents display properly in Excel.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-label={
              isFr
                ? 'Activer le BOM UTF-8 pour Excel'
                : 'Enable UTF-8 BOM for Excel'
            }
            aria-checked={excelBom}
            onClick={() => onExcelBomChange(!excelBom)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${
              excelBom ? 'bg-primary' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                excelBom ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Ligne 3 : Aperçu des données */}
      {previewData && previewData.headers.length > 0 && (
        <DataPreviewTableLite
          headers={previewData.headers}
          rows={previewData.rows}
          label={isFr ? 'Aperçu tabulaire estimé' : 'Estimated tabular preview'}
          isFr={isFr}
          maxRows={4}
        />
      )}
    </div>
  );
}
