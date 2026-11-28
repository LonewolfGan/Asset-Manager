import type { ToolEngineContract, ToolExecuteOptions, ToolResult } from '../tool-contract';
import { apiUrl } from '@/lib/apiBase';
import { buildPdfFilename, parseExcelSheets } from '@/lib/excel-to-pdf-logic';

export interface ExcelToPdfExecuteOptions extends ToolExecuteOptions {
  sheet?: string;
  isFr?: boolean;
}

export interface ExcelToPdfMetadata extends Record<string, unknown> {
  sheetNames: string[];
  selectedSheet?: string;
  originalSize: number;
  resultSize: number;
  engine: 'server-libreoffice' | 'client-fallback';
}

export function createExcelToPdfEngine(
  defaultOptions?: Partial<ExcelToPdfExecuteOptions>
): ToolEngineContract<File, ExcelToPdfExecuteOptions, Blob> {
  return {
    id: 'excel-to-pdf',
    name: 'Excel to PDF',

    async execute(
      file: File,
      options?: ExcelToPdfExecuteOptions
    ): Promise<ToolResult<Blob>> {
      const merged = { ...defaultOptions, ...options };
      const signal = merged.signal;
      const onProgress = merged.onProgress;
      const isFr = merged.isFr ?? false;

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 20,
        stage: 'parsing',
        message: isFr ? 'Analyse de la feuille de calcul...' : 'Analyzing spreadsheet...',
      });

      const sheetNames = await parseExcelSheets(file);

      if (signal?.aborted) {
        throw new DOMException('Operation aborted', 'AbortError');
      }

      onProgress?.({
        percent: 50,
        stage: 'converting',
        message: isFr
          ? 'Rendu vectoriel via LibreOffice Calc...'
          : 'Vector rendering via LibreOffice Calc...',
      });

      const formData = new FormData();
      formData.append('file', file);
      if (merged.sheet && merged.sheet.trim().length > 0) {
        formData.append('sheet', merged.sheet.trim());
      }

      const response = await fetch(apiUrl('/tools/excel-to-pdf'), {
        method: 'POST',
        body: formData,
        signal,
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(
          isFr
            ? `Échec de conversion serveur (${response.status})`
            : `Server conversion failed (${response.status})`
        );
      }

      const json = await response.json();
      const binaryStr = atob(json.pdfBase64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const pdfBlob = new Blob([bytes], { type: 'application/pdf' });

      onProgress?.({
        percent: 100,
        stage: 'done',
        message: isFr ? 'Document PDF généré avec succès' : 'PDF generated successfully',
      });

      const outFilename = json.filename || buildPdfFilename(file.name);
      const metadata: ExcelToPdfMetadata = {
        sheetNames: json.sheetNames || sheetNames,
        selectedSheet: json.selectedSheet || merged.sheet,
        originalSize: file.size,
        resultSize: pdfBlob.size,
        engine: 'server-libreoffice',
      };

      return {
        data: pdfBlob,
        filename: outFilename,
        metadata,
      };
    },
  };
}

export const excelToPdfEngine = createExcelToPdfEngine();
