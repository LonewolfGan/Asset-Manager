import React from 'react';
import { ExcelSheetSelector } from './ExcelSheetSelector';
import { DelimiterRadioGroup, DataPreviewTableLite } from '@workspace/ui/controls';

export interface ExcelToCsvOptionsProps {
  sheets: string[];
  selectedSheet: string;
  onSelectSheet: (sheet: string) => void;
  sheetLabel?: string;
  delimiter: string;
  onSelectDelimiter: (del: string) => void;
  delimiterLabel: string;
  previewData?: { headers: string[]; rows: any[][] };
  previewLabel: string;
  isFr: boolean;
}

export function ExcelToCsvOptions({
  sheets,
  selectedSheet,
  onSelectSheet,
  sheetLabel,
  delimiter,
  onSelectDelimiter,
  delimiterLabel,
  previewData,
  previewLabel,
  isFr,
}: ExcelToCsvOptionsProps) {
  return (
    <div className="space-y-6">
      <ExcelSheetSelector
        sheets={sheets}
        selectedSheet={selectedSheet}
        onSelectSheet={onSelectSheet}
        label={sheetLabel ?? (isFr ? 'Feuille à exporter' : 'Sheet to export')}
      />

      <DelimiterRadioGroup
        value={delimiter}
        onChange={onSelectDelimiter}
        label={delimiterLabel}
        isFr={isFr}
        allowCustom
      />

      {previewData && previewData.headers.length > 0 && (
        <DataPreviewTableLite
          headers={previewData.headers}
          rows={previewData.rows}
          label={previewLabel}
          isFr={isFr}
        />
      )}
    </div>
  );
}
