import React from 'react';
import {
  DelimiterRadioGroup,
  EncodingSelector,
  DataPreviewTableLite,
} from '@workspace/ui/controls';

export interface CsvToExcelOptionsProps {
  delimiter: string;
  onDelimiterChange: (val: string) => void;
  encoding: string;
  onEncodingChange: (val: string) => void;
  previewData?: { headers: string[]; rows: any[][] };
  isFr: boolean;
}

export function CsvToExcelOptions({
  delimiter,
  onDelimiterChange,
  encoding,
  onEncodingChange,
  previewData,
  isFr,
}: CsvToExcelOptionsProps) {
  return (
    <div className="space-y-6 p-5 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/5 dark:border-white/10 text-left">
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

      {previewData && previewData.headers.length > 0 && (
        <DataPreviewTableLite
          headers={previewData.headers}
          rows={previewData.rows}
          label={isFr ? 'Aperçu des données' : 'Data preview'}
          isFr={isFr}
          maxRows={4}
        />
      )}
    </div>
  );
}
