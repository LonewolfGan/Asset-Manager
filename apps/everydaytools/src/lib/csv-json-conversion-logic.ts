import Papa from 'papaparse';
import type { ConversionFormat } from '@/components/conversion';
import { formatConvertedFilename } from './output-naming';

export type ConversionDirection = 'csv-to-json' | 'json-to-csv';
export type ConversionInputMode = 'upload' | 'paste';

export const MAX_CSV_JSON_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
export const SAMPLE_CSV_TEXT = 'id,nom,email,role,actif\n1,Alice,alice@example.com,Admin,true\n2,Bob,bob@example.com,User,false';
export const SAMPLE_JSON_TEXT = '[\n  { "id": 1, "nom": "Alice", "role": "Admin" },\n  { "id": 2, "nom": "Bob", "role": "User" }\n]';

export function getCsvFormat(isFr: boolean): ConversionFormat {
  return {
    name: 'CSV',
    extension: 'csv',
    icon: '/icons/csv.svg',
    color: 'var(--accent, #10b981)',
    subLabel: isFr ? 'Données CSV Délimitées' : 'Delimited CSV Data',
  };
}

export function getJsonFormat(isFr: boolean): ConversionFormat {
  return {
    name: 'JSON',
    extension: 'json',
    icon: '/icons/json.svg',
    color: 'var(--accent, #f59e0b)',
    subLabel: isFr ? 'Notation Objet JavaScript' : 'JavaScript Object Notation',
  };
}

export interface CsvToJsonOptions {
  delimiter?: string;
  outputFormat?: 'array-of-objects' | '2d-array';
  indent?: number;
  dynamicTyping?: boolean;
}

export interface JsonToCsvOptions {
  delimiter?: string;
  flattenNested?: boolean;
  excelBom?: boolean;
  quotes?: boolean;
  header?: boolean;
}

export interface JsonStats {
  rows: number;
  keysCount: number;
  characters: number;
}

export interface CsvStats {
  rows: number;
  columns: number;
  characters: number;
}

export function computeJsonStats(jsonText: string): JsonStats {
  const clean = jsonText.trim();
  if (!clean) return { rows: 0, keysCount: 0, characters: 0 };
  let rows = 0, keysCount = 0;
  try {
    const parsed = JSON.parse(clean);
    if (Array.isArray(parsed)) {
      rows = parsed.length;
      if (rows > 0) {
        keysCount = typeof parsed[0] === 'object' && parsed[0] !== null
          ? Object.keys(parsed[0]).length
          : (Array.isArray(parsed[0]) ? (parsed[0] as unknown[]).length : 1);
      }
    } else if (typeof parsed === 'object' && parsed !== null) {
      rows = 1;
      keysCount = Object.keys(parsed).length;
    }
  } catch {}
  return { rows, keysCount, characters: clean.length };
}

export function computeCsvStats(csvText: string, delimiter = ','): CsvStats {
  const clean = csvText.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const rows = Math.max(0, lines.length - 1);
  const columns = lines[0] ? lines[0].split(delimiter).length : 0;
  return { rows, columns, characters: csvText.length };
}

export function flattenJsonRecord(
  obj: Record<string, unknown>,
  prefix = '',
  res: Record<string, unknown> = {}
): Record<string, unknown> {
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (val !== null && typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
      flattenJsonRecord(val as Record<string, unknown>, fullKey, res);
    } else {
      res[fullKey] = Array.isArray(val) ? JSON.stringify(val) : val;
    }
  }
  return res;
}

export function validateCsvJsonFile(
  file: File,
  direction: ConversionDirection
): { valid: boolean; error?: 'unsupported_format' | 'file_too_large' } {
  const ext = file.name.split('.').pop()?.toLowerCase();
  const expectedExt = direction === 'csv-to-json' ? 'csv' : 'json';
  const expectedMime = direction === 'csv-to-json' ? 'text/csv' : 'application/json';

  const isMatchingExt = ext === expectedExt;
  const isMatchingMime = file.type === expectedMime || file.type.includes(expectedExt);

  if (!isMatchingExt && !isMatchingMime) {
    return { valid: false, error: 'unsupported_format' };
  }
  if (file.size > MAX_CSV_JSON_FILE_SIZE) {
    return { valid: false, error: 'file_too_large' };
  }
  return { valid: true };
}

export function convertCsvToJson(
  rawText: string,
  isFr: boolean,
  optionsOrDelimiter?: CsvToJsonOptions | string
): string {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error(isFr ? 'Le contenu CSV est vide.' : 'CSV content is empty.');
  }

  const opts: CsvToJsonOptions =
    typeof optionsOrDelimiter === 'string'
      ? { delimiter: optionsOrDelimiter }
      : optionsOrDelimiter || {};

  const delimiter = opts.delimiter || undefined;
  const is2dArray = opts.outputFormat === '2d-array';
  const indent = opts.indent !== undefined ? opts.indent : 2;
  const dynamicTyping = opts.dynamicTyping ?? true;

  const parsed = Papa.parse(trimmed, {
    header: !is2dArray,
    skipEmptyLines: true,
    dynamicTyping,
    delimiter,
  });

  if (parsed.errors && parsed.errors.length > 0 && parsed.data.length === 0) {
    throw new Error(
      parsed.errors[0]?.message ?? (isFr ? 'Format CSV invalide.' : 'Invalid CSV format.')
    );
  }

  return indent > 0 ? JSON.stringify(parsed.data, null, indent) : JSON.stringify(parsed.data);
}

export function convertJsonToCsv(
  rawText: string,
  isFr: boolean,
  optionsOrDelimiter?: JsonToCsvOptions | string
): string {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error(isFr ? 'Le contenu JSON est vide.' : 'JSON content is empty.');
  }

  const opts: JsonToCsvOptions =
    typeof optionsOrDelimiter === 'string'
      ? { delimiter: optionsOrDelimiter }
      : optionsOrDelimiter || {};

  let jsonData: unknown;
  try {
    jsonData = JSON.parse(trimmed);
  } catch {
    throw new Error(isFr ? 'Format JSON invalide.' : 'Invalid JSON format.');
  }

  if (Array.isArray(jsonData) && jsonData.length === 0) {
    throw new Error(isFr ? 'Le tableau JSON est vide.' : 'JSON array is empty.');
  }

  const delimiter = opts.delimiter || ',';
  const flattenNested = opts.flattenNested ?? false;
  const excelBom = opts.excelBom ?? false;
  const quotes = opts.quotes ?? false;
  const header = opts.header ?? true;

  let csvResult = '';
  if (Array.isArray(jsonData) && jsonData.length > 0 && Array.isArray(jsonData[0])) {
    csvResult = Papa.unparse(jsonData, { delimiter, quotes, header: false });
  } else {
    const rawRecords = Array.isArray(jsonData) ? jsonData : [jsonData];
    const keySet = new Set<string>();
    const records = rawRecords.map((item) => {
      if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
        const src = flattenNested
          ? flattenJsonRecord(item as Record<string, unknown>)
          : (item as Record<string, unknown>);
        const res: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(src)) {
          keySet.add(k);
          res[k] = !flattenNested && v !== null && typeof v === 'object' ? JSON.stringify(v) : v;
        }
        return res;
      }
      keySet.add('value');
      return { value: item };
    });
    const fields = Array.from(keySet);
    csvResult = Papa.unparse({ fields, data: records }, { delimiter, quotes, header });
  }

  return excelBom ? `\uFEFF${csvResult}` : csvResult;
}

export function resolveConvertedFilename(
  inputMode: ConversionInputMode,
  file: File | null,
  direction: ConversionDirection,
  isFr: boolean
): string {
  const targetExt = direction === 'csv-to-json' ? 'json' : 'csv';
  if (inputMode === 'upload' && file) {
    return formatConvertedFilename(file.name, targetExt);
  }
  const defaultBase = isFr ? 'donnees-converties' : 'converted-data';
  return `${defaultBase}.${targetExt}`;
}

export function parseCsvJsonPreview(
  rawText: string,
  direction: ConversionDirection,
  delimiter?: string
): { headers: string[]; rows: any[][] } {
  const trimmed = rawText.trim();
  if (!trimmed) return { headers: [], rows: [] };

  if (direction === 'csv-to-json') {
    const parsed = Papa.parse(trimmed, {
      preview: 5,
      delimiter: delimiter || undefined,
      skipEmptyLines: true,
    });
    if (!parsed.data || parsed.data.length === 0) return { headers: [], rows: [] };
    const headers = (parsed.data[0] as string[]).map((h, i) => (h ? String(h).trim() : `Col ${i + 1}`));
    const rows = (parsed.data.slice(1) as any[][]).filter((r) => r.length > 0);
    return { headers, rows };
  }

  try {
    const json = JSON.parse(trimmed);
    const records = Array.isArray(json) ? json : [json];
    if (records.length === 0) return { headers: [], rows: [] };

    if (Array.isArray(records[0])) {
      const headers = (records[0] as unknown[]).map((_, i) => `Col ${i + 1}`);
      const rows = records.slice(0, 5).map((r) => (Array.isArray(r) ? r : [r]));
      return { headers, rows };
    }

    const keySet = new Set<string>();
    records.slice(0, 5).forEach((rec) => {
      if (typeof rec === 'object' && rec !== null) {
        Object.keys(rec).forEach((k) => keySet.add(k));
      }
    });

    const headers = Array.from(keySet);
    const rows = records.slice(0, 5).map((rec) => {
      if (typeof rec === 'object' && rec !== null) {
        return headers.map((k) => (rec[k] !== undefined ? String(rec[k]) : ''));
      }
      return [String(rec)];
    });

    return { headers, rows };
  } catch {
    return { headers: [], rows: [] };
  }
}

export function readEncodedText(file: File, encoding = 'utf-8'): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string) || '');
    reader.onerror = () => reject(reader.error || new Error('Failed to read file'));
    reader.readAsText(file, encoding);
  });
}
