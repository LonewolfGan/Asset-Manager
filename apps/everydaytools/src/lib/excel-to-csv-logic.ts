import type { ConversionFormat } from '@/components/conversion';
import { downloadBlob } from '@/lib/download';

export interface ExcelToCsvResult {
  blob: Blob;
  filename: string;
  sizeBefore?: number;
  sizeAfter: number;
  textOutput: string;
  sheetNames?: string[];
  selectedSheet?: string;
}

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
  errorTitle?: string;
  errorDesc?: string;
}

export const getSourceFormat = (_isFr = false): ConversionFormat => ({
  name: 'Excel',
  extension: 'xlsx',
  icon: '/icons/excel.svg',
  color: 'var(--accent, #107c41)',
  subLabel: 'Microsoft Excel',
});

export const getTargetFormat = (isFr = false): ConversionFormat => ({
  name: 'CSV',
  extension: 'csv',
  icon: '/icons/csv.svg',
  color: 'var(--accent, #10b981)',
  subLabel: isFr ? 'Données délimitées' : 'Comma-Separated',
});

export function validateExcelFile(selectedFile: File, isFr = false): FileValidationResult {
  const isExcel =
    selectedFile.name.toLowerCase().endsWith('.xlsx') ||
    selectedFile.name.toLowerCase().endsWith('.xls') ||
    selectedFile.name.toLowerCase().endsWith('.ods') ||
    selectedFile.type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    selectedFile.type === 'application/vnd.ms-excel';

  if (!isExcel) {
    const errorTitle = isFr ? 'Format non supporté' : 'Unsupported format';
    const errorDesc = isFr
      ? 'Veuillez sélectionner un classeur Excel ou OpenDocument (.xlsx, .xls ou .ods) valide.'
      : 'Please select a valid Excel or OpenDocument workbook (.xlsx, .xls, or .ods).';
    return {
      isValid: false,
      error: errorDesc,
      errorTitle,
      errorDesc,
    };
  }

  if (selectedFile.size > 50 * 1024 * 1024) {
    const errorTitle = isFr ? 'Fichier trop volumineux' : 'File too large';
    const errorDesc = isFr
      ? 'Le fichier dépasse la taille maximale autorisée de 50 Mo.'
      : 'The file exceeds the maximum allowed size of 50 MB.';
    return {
      isValid: false,
      error: errorDesc,
      errorTitle,
      errorDesc,
    };
  }

  return { isValid: true };
}

export function buildCsvFilename(
  originalName: string,
  sheetName?: string,
  totalSheets = 1
): string {
  const baseTitle = originalName.replace(/\.(xlsx?|xls|ods)$/i, '').trim();
  const cleanTitle = baseTitle.replace(/^[.\s_-]+/, '').trim() || 'spreadsheet';
  if (sheetName && totalSheets > 1) {
    const cleanSheet = sheetName.replace(/[^a-zA-Z0-9_\-]/g, '_').replace(/_+/g, '_').trim();
    if (cleanSheet.length > 0) {
      return `${cleanTitle}_${cleanSheet}.csv`;
    }
  }
  return `${cleanTitle}.csv`;
}

export async function parseWorkbookSheets(buf: ArrayBuffer): Promise<string[]> {
  try {
    const xlsxModule = (await import('xlsx')) as any;
    const XLSX = xlsxModule.read ? xlsxModule : xlsxModule.default ?? xlsxModule;
    const wb = XLSX.read(buf, { type: 'buffer' });
    if (wb.SheetNames && wb.SheetNames.length > 0) {
      return wb.SheetNames;
    }
  } catch (err) {
    console.warn('Soft fail parsing sheets ahead of time:', err);
  }
  return [];
}

export async function parseSheetPreview(
  buf: ArrayBuffer,
  selectedSheet?: string
): Promise<{ headers: string[]; rows: any[][] }> {
  try {
    const xlsxModule = (await import('xlsx')) as any;
    const XLSX = xlsxModule.read ? xlsxModule : xlsxModule.default ?? xlsxModule;
    const wb = XLSX.read(buf, { type: 'buffer' });
    const targetSheet = (selectedSheet && wb.SheetNames.includes(selectedSheet))
      ? selectedSheet
      : wb.SheetNames[0];
    const ws = wb.Sheets[targetSheet];
    if (!ws) return { headers: [], rows: [] };
    const aoa: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1 });
    const headers = (aoa[0] as string[]) || [];
    const rows = (aoa.slice(1, 5) as any[][]) || [];
    return { headers, rows };
  } catch {
    return { headers: [], rows: [] };
  }
}

export async function convertExcelToCsv(options: {
  file: File;
  fileData?: ArrayBuffer | null;
  selectedSheet?: string;
  delimiter?: string;
  isFr?: boolean;
}): Promise<ExcelToCsvResult> {
  const { file, fileData, selectedSheet, delimiter = ',' } = options;
  const buf = fileData || (await file.arrayBuffer());

  const xlsxModule = (await import('xlsx')) as any;
  const XLSX = xlsxModule.read ? xlsxModule : xlsxModule.default ?? xlsxModule;
  const wb = XLSX.read(buf, { type: 'buffer' });

  const sheetNames = wb.SheetNames || [];
  const targetSheet = selectedSheet ?? (sheetNames[0] || 'Sheet1');

  const ws = wb.Sheets[targetSheet];
  let csvText = '';
  if (ws) {
    csvText = XLSX.utils.sheet_to_csv(ws, { FS: delimiter, blankrows: false });
  }

  // Prepend UTF-8 BOM if non-empty
  if (csvText && !csvText.startsWith('\ufeff')) {
    csvText = '\ufeff' + csvText;
  }

  const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
  const filename = buildCsvFilename(file.name, targetSheet, sheetNames.length);

  return {
    blob,
    filename,
    sizeAfter: blob.size,
    sizeBefore: file.size,
    textOutput: csvText,
    sheetNames,
    selectedSheet: targetSheet,
  };
}

export function triggerDownload(blob: Blob, filename: string): void {
  downloadBlob(blob, filename);
}
