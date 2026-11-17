import type { Request, Response, NextFunction } from 'express';

export interface JsonToCsvOptions {
  delimiter?: string;
  flattenNested?: boolean;
  excelBom?: boolean;
  quotes?: boolean | boolean[];
  header?: boolean;
}

export interface CsvStats {
  rows: number;
  columns: number;
  characters: number;
}

export function buildCsvFilename(originalName?: string, isFr = false): string {
  if (!originalName) {
    return isFr ? 'donnees.csv' : 'data.csv';
  }
  const base = originalName.replace(/\.[^.]+$/i, '').trim();
  return `${base || (isFr ? 'donnees' : 'data')}.csv`;
}

export function computeCsvStats(csvText: string, delimiter = ','): CsvStats {
  const clean = csvText.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const rows = Math.max(0, lines.length - 1);
  const firstLine = lines[0] || '';
  const columns = firstLine.length > 0 ? firstLine.split(delimiter).length : 0;
  return {
    rows,
    columns,
    characters: csvText.length,
  };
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

export function escapeCsvCell(val: unknown, delimiter = ',', forceQuotes = false): string {
  if (val === null || val === undefined) {
    return '';
  }
  const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
  const needsQuotes =
    forceQuotes ||
    str.includes(delimiter) ||
    str.includes('"') ||
    str.includes('\n') ||
    str.includes('\r');

  if (needsQuotes) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function convertJsonToCsv(
  jsonText: string,
  options: JsonToCsvOptions = {},
  isFr = false
): string {
  const trimmed = jsonText.trim();
  if (!trimmed) {
    throw new Error(isFr ? 'Le contenu JSON est vide.' : 'JSON content is empty.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error(isFr ? 'Format JSON invalide.' : 'Invalid JSON format.');
  }

  if (Array.isArray(parsed) && parsed.length === 0) {
    throw new Error(isFr ? 'Le tableau JSON est vide.' : 'JSON array is empty.');
  }

  const delimiter = options.delimiter || ',';
  const flattenNested = options.flattenNested ?? false;
  const excelBom = options.excelBom ?? false;
  const forceQuotes = options.quotes === true;
  const includeHeader = options.header ?? true;

  const lines: string[] = [];

  // Case 1: 2D Matrix (Array of Arrays)
  if (Array.isArray(parsed) && parsed.length > 0 && Array.isArray(parsed[0])) {
    for (const row of parsed as unknown[][]) {
      const formattedCells = (Array.isArray(row) ? row : [row]).map((c) =>
        escapeCsvCell(c, delimiter, forceQuotes)
      );
      lines.push(formattedCells.join(delimiter));
    }
  } else {
    // Case 2: Array of Objects or Single Object
    const rawRecords = Array.isArray(parsed) ? parsed : [parsed];
    const records: Record<string, unknown>[] = rawRecords.map((item) => {
      if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
        return flattenNested
          ? flattenJsonRecord(item as Record<string, unknown>)
          : (item as Record<string, unknown>);
      }
      return { value: item };
    });

    // Collect ordered union of all keys
    const keySet = new Set<string>();
    for (const rec of records) {
      for (const k of Object.keys(rec)) {
        keySet.add(k);
      }
    }
    const headers = Array.from(keySet);

    if (includeHeader && headers.length > 0) {
      lines.push(headers.map((h) => escapeCsvCell(h, delimiter, forceQuotes)).join(delimiter));
    }

    for (const rec of records) {
      const row = headers.map((h) => rec[h]);
      lines.push(row.map((c) => escapeCsvCell(c, delimiter, forceQuotes)).join(delimiter));
    }
  }

  const csvContent = lines.join('\r\n');
  return excelBom ? `\uFEFF${csvContent}` : csvContent;
}

export async function handleJsonToCsv(
  req: Request,
  res: Response,
  _next: NextFunction
): Promise<void> {
  try {
    let jsonText = '';
    let originalName = 'data.json';

    if (req.file) {
      originalName = req.file.originalname;
      const lower = originalName.toLowerCase();
      const mime = req.file.mimetype || '';
      const isJsonExt = lower.endsWith('.json');
      const isJsonMime =
        mime.includes('json') ||
        mime === 'application/json' ||
        mime === 'text/plain' ||
        mime === 'text/json';

      if (!isJsonExt && !isJsonMime) {
        res.status(415).json({
          error:
            'Format de fichier non supporté. Veuillez envoyer un fichier JSON valide (.json).',
        });
        return;
      }
      jsonText = req.file.buffer.toString('utf-8');
    } else if (req.body && typeof req.body.jsonText === 'string') {
      jsonText = req.body.jsonText;
      if (typeof req.body.filename === 'string') {
        originalName = req.body.filename;
      }
    } else {
      res.status(400).json({
        error:
          'Requête invalide. Veuillez fournir un fichier JSON ou une chaîne "jsonText" dans le corps de la requête.',
      });
      return;
    }

    const options: JsonToCsvOptions = {
      delimiter: req.body?.delimiter || ',',
      flattenNested: req.body?.flattenNested === true || req.body?.flattenNested === 'true',
      excelBom: req.body?.excelBom === true || req.body?.excelBom === 'true',
      quotes: req.body?.quotes === true || req.body?.quotes === 'true',
      header: req.body?.header !== false && req.body?.header !== 'false',
    };

    const isFr = (req.headers?.['accept-language'] as string | undefined)?.includes('fr') ?? false;
    const csvOutput = convertJsonToCsv(jsonText, options, isFr);
    const outFilename = buildCsvFilename(originalName, isFr);
    const encodedFilename = encodeURIComponent(outFilename);

    const asciiFilename = outFilename.replace(/["\r\n]/g, '_');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${asciiFilename}"; filename*=UTF-8''${encodedFilename}`
    );

    res.send(Buffer.from(csvOutput, 'utf-8'));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erreur interne de conversion JSON vers CSV.';
    res.status(400).json({ error: message });
  }
}
