import type { ConversionFormat } from '@/components/conversion';

export const getSourceFormat = (isFr: boolean): ConversionFormat => ({
  name: 'CSV',
  extension: 'csv',
  icon: '/icons/csv.svg',
  color: 'var(--accent, #10b981)',
  subLabel: isFr ? 'Données CSV Délimitées' : 'Delimited CSV Data',
});

export const getTargetFormat = (): ConversionFormat => ({
  name: 'Excel',
  extension: 'xlsx',
  icon: '/icons/excel.svg',
  color: 'var(--accent, #107c41)',
  subLabel: 'Microsoft Excel XLSX',
});

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export interface CsvStats {
  rows: number;
  columns: number;
  cells: number;
  characters: number;
}

export function validateCsvFile(file: File, isFr: boolean): FileValidationResult {
  const isCsv =
    file.name.toLowerCase().endsWith('.csv') ||
    file.name.toLowerCase().endsWith('.tsv') ||
    file.name.toLowerCase().endsWith('.txt') ||
    file.type === 'text/csv' ||
    file.type === 'text/tab-separated-values' ||
    file.type === 'text/plain' ||
    file.type === '';

  if (!isCsv) {
    return {
      isValid: false,
      error: isFr
        ? 'Veuillez sélectionner un fichier CSV (.csv) valide.'
        : 'Please select a valid CSV (.csv) file.',
    };
  }

  if (file.size > 50 * 1024 * 1024) {
    return {
      isValid: false,
      error: isFr
        ? 'Le fichier dépasse la taille maximale autorisée de 50 Mo.'
        : 'The file exceeds the maximum allowed size of 50 MB.',
    };
  }

  return { isValid: true };
}

export function buildExcelFilename(
  mode: 'upload' | 'paste',
  file?: File,
  isFr = false
): string {
  if (mode === 'upload' && file) {
    const base = file.name.replace(/\.(csv|tsv|txt)$/i, '').trim();
    return `${base || 'spreadsheet'}.xlsx`;
  }
  return isFr ? 'donnees-export.xlsx' : 'export-data.xlsx';
}

export async function readEncodedText(file: File, enc = 'utf-8'): Promise<string> {
  try {
    if (typeof file.arrayBuffer === 'function') {
      const buffer = await file.arrayBuffer();
      const decoder = new TextDecoder(enc || 'utf-8');
      return decoder.decode(buffer);
    }
    return await file.text();
  } catch {
    return await file.text();
  }
}

export function computeCsvStats(csv: string, delimiter = ','): CsvStats {
  const clean = csv.replace(/^\ufeff/, '').trim();
  if (!clean) {
    return { rows: 0, columns: 0, cells: 0, characters: 0 };
  }

  const lines = clean.split('\n').filter((line) => line.trim().length > 0);
  const rows = lines.length;
  let maxCols = 0;
  let totalCells = 0;

  for (const line of lines) {
    const cols = line.split(delimiter).length;
    if (cols > maxCols) maxCols = cols;
    totalCells += cols;
  }

  return {
    rows,
    columns: maxCols,
    cells: totalCells,
    characters: clean.length,
  };
}

export async function parseCsvPreview(
  content: string,
  delimiter?: string,
  maxPreviewRows = 5
): Promise<{ headers: string[]; rows: any[][] }> {
  if (!content.trim()) {
    return { headers: [], rows: [] };
  }
  try {
    const PapaModule = await import('papaparse');
    const Papa = PapaModule.default ?? PapaModule;
    const parsed = Papa.parse(content, {
      preview: maxPreviewRows,
      delimiter: delimiter || undefined,
      skipEmptyLines: true,
    });
    const headers = (parsed.data[0] as string[]) || [];
    const rows = (parsed.data.slice(1) as any[][]) || [];
    return { headers, rows };
  } catch {
    return { headers: [], rows: [] };
  }
}

export function autoFitColumns(ws: any, data: any[][]): void {
  const colWidths: { wch: number }[] = [];
  for (const row of data) {
    if (!Array.isArray(row)) continue;
    row.forEach((cell, colIndex) => {
      const val = cell !== null && cell !== undefined ? String(cell) : '';
      const len = Math.max(val.length, 8);
      if (!colWidths[colIndex] || len > colWidths[colIndex].wch) {
        colWidths[colIndex] = { wch: Math.min(len + 2, 60) };
      }
    });
  }
  if (colWidths.length > 0) {
    ws['!cols'] = colWidths;
  }
}

export async function convertCsvToExcel(
  csvText: string,
  isFr = false,
  delimiter?: string,
  autoFit = true
): Promise<Blob> {
  const trimmed = csvText.trim();
  if (!trimmed) {
    throw new Error(
      isFr ? 'Aucune donnée CSV valide trouvée.' : 'No valid CSV data found.'
    );
  }

  const [PapaModule, XLSXModule] = await Promise.all([
    import('papaparse'),
    import('xlsx'),
  ]);

  const Papa = PapaModule.default ?? PapaModule;
  const XLSX = XLSXModule.default ?? XLSXModule;

  const { data } = Papa.parse<string[]>(csvText, {
    skipEmptyLines: true,
    delimiter: delimiter || undefined,
  });

  if (!data || data.length === 0) {
    throw new Error(
      isFr
        ? 'Aucune donnée CSV valide trouvée dans le fichier.'
        : 'No valid CSV data found in file.'
    );
  }

  const ws = XLSX.utils.aoa_to_sheet(data);
  if (autoFit) {
    autoFitColumns(ws, data);
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, isFr ? 'Feuille 1' : 'Sheet 1');

  const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  return new Blob([buf], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}
