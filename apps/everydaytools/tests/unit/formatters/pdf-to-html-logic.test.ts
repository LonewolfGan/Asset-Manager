import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  getSourceFormat,
  getTargetFormat,
  buildHtmlFilename,
  validatePdfFile,
  cleanErrorMessage,
  convertPdfToHtml,
  type PdfToHtmlExecuteOptions,
} from '@/lib/pdf-to-html-logic';

describe('PDF to HTML Logic & Formatter Unit Tests', () => {
  describe('Format Descriptors', () => {
    it('returns French source and target format descriptions', () => {
      const src = getSourceFormat(true);
      const tgt = getTargetFormat(true);

      expect(src.name).toBe('PDF');
      expect(src.extension).toBe('pdf');
      expect(src.subLabel).toContain('Acrobat');

      expect(tgt.name).toBe('HTML');
      expect(tgt.extension).toBe('html');
      expect(tgt.subLabel).toContain('Page web HTML5');
    });

    it('returns English source and target format descriptions', () => {
      const src = getSourceFormat(false);
      const tgt = getTargetFormat(false);

      expect(src.name).toBe('PDF');
      expect(src.subLabel).toContain('Adobe Acrobat Document');

      expect(tgt.name).toBe('HTML');
      expect(tgt.subLabel).toContain('HTML5 Webpage');
    });
  });

  describe('buildHtmlFilename', () => {
    it('replaces .pdf extension with .html', () => {
      expect(buildHtmlFilename('report.pdf')).toBe('report.html');
      expect(buildHtmlFilename('document.PDF')).toBe('document.html');
    });

    it('handles files without extension or with invalid characters', () => {
      expect(buildHtmlFilename('whitepaper')).toBe('whitepaper.html');
      expect(buildHtmlFilename('bad:name?file.pdf')).toBe('badnamefile.html');
      expect(buildHtmlFilename('')).toBe('document.html');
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
    it('sanitizes internal infrastructure leaks (pymupdf, fitz, python, docker, paths)', () => {
      const leakedErr = new Error(
        'Traceback in /tmp/everydaytools/usr/bin/python: pymupdf.open() fitz internal stream error'
      );
      const cleaned = cleanErrorMessage(leakedErr, false);
      expect(cleaned).not.toContain('/tmp/everydaytools');
      expect(cleaned).not.toContain('pymupdf');
      expect(cleaned).not.toContain('fitz');
      expect(cleaned).toContain('PDF to HTML conversion failed');
    });

    it('returns French localized fallback on generic error', () => {
      const cleaned = cleanErrorMessage('random internal server crash', true);
      expect(cleaned).toContain('La conversion du document PDF en page web HTML5 a échoué');
    });
  });

  describe('convertPdfToHtml Network Adapter', () => {
    const originalFetch = globalThis.fetch;

    beforeEach(() => {
      vi.restoreAllMocks();
    });

    afterEach(() => {
      globalThis.fetch = originalFetch;
    });

    it('sends POST request to /convert/pdf-to-html and returns converted Blob with metadata', async () => {
      const mockBlob = new Blob(['<!DOCTYPE html><html><body>mock html</body></html>'], {
        type: 'text/html; charset=utf-8',
      });

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        blob: () => Promise.resolve(mockBlob),
        headers: new Headers({
          'X-Page-Count': '2',
        }),
      });

      const file = new File(['%PDF-1.4 test'], 'whitepaper.pdf', { type: 'application/pdf' });
      const result = await convertPdfToHtml(file, { isFr: false });

      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/convert/pdf-to-html'),
        expect.objectContaining({ method: 'POST' })
      );
      expect(result.filename).toBe('whitepaper.html');
      expect(result.data).toBe(mockBlob);
      expect(result.metadata.pageCount).toBe(2);
    });

    it('handles server-side failure response cleanly', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        clone() { return this; },
        json: () => Promise.resolve({ error: 'INVALID_PDF', message: 'PDF corrupted' }),
        text: () => Promise.resolve('PDF corrupted'),
      });

      const file = new File(['%PDF-1.4 test'], 'whitepaper.pdf', { type: 'application/pdf' });
      await expect(convertPdfToHtml(file, { isFr: true })).rejects.toThrow();
    });
  });
});
