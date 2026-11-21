import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  getSourceFormat,
  getTargetFormat,
  buildXlsxFilename,
  validatePdfFile,
  cleanErrorMessage,
  convertPdfToExcel,
  type PdfToExcelExecuteOptions,
} from '@/lib/pdf-to-excel-logic';

describe('PDF to Excel Logic & Formatter Unit Tests', () => {
  describe('Format Descriptors', () => {
    it('returns French source and target format descriptions', () => {
      const src = getSourceFormat(true);
      const tgt = getTargetFormat(true);

      expect(src.name).toBe('PDF');
      expect(src.extension).toBe('pdf');
      expect(src.subLabel).toContain('Acrobat');

      expect(tgt.name).toBe('XLSX');
      expect(tgt.extension).toBe('xlsx');
      expect(tgt.subLabel).toContain('Classeur Excel');
    });

    it('returns English source and target format descriptions', () => {
      const src = getSourceFormat(false);
      const tgt = getTargetFormat(false);

      expect(src.name).toBe('PDF');
      expect(src.subLabel).toContain('Adobe Acrobat Document');

      expect(tgt.name).toBe('XLSX');
      expect(tgt.subLabel).toContain('Excel Workbook');
    });
  });

  describe('buildXlsxFilename', () => {
    it('replaces .pdf extension with .xlsx', () => {
      expect(buildXlsxFilename('financial-statement.pdf')).toBe('financial-statement.xlsx');
      expect(buildXlsxFilename('report.PDF')).toBe('report.xlsx');
    });

    it('handles files without extension or with invalid characters', () => {
      expect(buildXlsxFilename('balance_sheet')).toBe('balance_sheet.xlsx');
      expect(buildXlsxFilename('bad:name?file.pdf')).toBe('badnamefile.xlsx');
      expect(buildXlsxFilename('')).toBe('document.xlsx');
    });
  });

  describe('validatePdfFile', () => {
    it('accepts a valid PDF file under 50MB', () => {
      const file = new File(['%PDF-1.4 mock content'], 'sample.pdf', {
        type: 'application/pdf',
      });
      const res = validatePdfFile(file, false);
      expect(res.isValid).toBe(true);
      expect(res.errorDesc).toBeUndefined();
    });

    it('rejects a file exceeding the 50MB ceiling', () => {
      const largeFile = new File([''], 'huge.pdf', { type: 'application/pdf' });
      Object.defineProperty(largeFile, 'size', { value: 55 * 1024 * 1024 });

      const resFr = validatePdfFile(largeFile, true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.errorDesc).toContain('50 Mo');

      const resEn = validatePdfFile(largeFile, false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.errorDesc).toContain('50 MB');
    });

    it('rejects a non-PDF file extension or mime type', () => {
      const txtFile = new File(['hello'], 'doc.txt', { type: 'text/plain' });
      const res = validatePdfFile(txtFile, true);
      expect(res.isValid).toBe(false);
      expect(res.errorDesc).toContain('.pdf');
    });

    it('rejects an empty file', () => {
      const emptyFile = new File([], 'empty.pdf', { type: 'application/pdf' });
      const res = validatePdfFile(emptyFile, false);
      expect(res.isValid).toBe(false);
      expect(res.errorDesc).toContain('empty');
    });
  });

  describe('cleanErrorMessage', () => {
    it('sanitizes internal infrastructure leaks (openpyxl, pymupdf, python, docker, paths)', () => {
      const leakedErr = new Error(
        'Traceback in /tmp/everydaytools/usr/bin/python: pymupdf.open() failed openpyxl cell write error'
      );
      const cleaned = cleanErrorMessage(leakedErr, false);
      expect(cleaned).not.toContain('/tmp/everydaytools');
      expect(cleaned).not.toContain('pymupdf');
      expect(cleaned).not.toContain('openpyxl');
      expect(cleaned).toContain('PDF to Excel conversion failed');
    });

    it('returns French localized fallback on generic error', () => {
      const cleaned = cleanErrorMessage('random internal server crash', true);
      expect(cleaned).toContain('La conversion du PDF vers Excel a échoué');
    });
  });

  describe('convertPdfToExcel Network Adapter', () => {
    const originalFetch = globalThis.fetch;

    beforeEach(() => {
      vi.restoreAllMocks();
    });

    afterEach(() => {
      globalThis.fetch = originalFetch;
    });

    it('sends POST request to /convert/pdf-to-excel and returns converted Blob with metadata', async () => {
      const mockBlob = new Blob(['mock-xlsx-data'], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        blob: () => Promise.resolve(mockBlob),
        headers: new Headers({
          'X-Page-Count': '2',
          'X-Table-Count': '3',
        }),
      });

      const file = new File(['%PDF-1.4 test'], 'budget.pdf', { type: 'application/pdf' });
      const result = await convertPdfToExcel(file, { isFr: false });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/convert/pdf-to-excel'),
        expect.objectContaining({ method: 'POST' })
      );
      expect(result.filename).toBe('budget.xlsx');
      expect(result.data).toBe(mockBlob);
      expect(result.metadata.pageCount).toBe(2);
      expect(result.metadata.tableCount).toBe(3);
    });

    it('handles server-side failure response cleanly', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        clone() { return this; },
        json: () => Promise.resolve({ error: 'INVALID_PDF', message: 'PDF corrupted' }),
        text: () => Promise.resolve('PDF corrupted'),
      });

      const file = new File(['%PDF-1.4 test'], 'budget.pdf', { type: 'application/pdf' });
      await expect(convertPdfToExcel(file, { isFr: true })).rejects.toThrow();
    });
  });
});
