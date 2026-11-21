import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getSourceFormat,
  getTargetFormat,
  formatFileSize,
  buildDocxFilename,
  validatePdfFile,
  convertPdfToWord,
} from '@/lib/pdf-to-word-logic';

describe('pdf-to-word-logic', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('format descriptors', () => {
    it('returns valid source format for fr and en', () => {
      const fr = getSourceFormat(true);
      const en = getSourceFormat(false);
      expect(fr.extension).toBe('pdf');
      expect(fr.name).toBe('PDF');
      expect(fr.subLabel).toBe('Document Adobe Acrobat');
      expect(en.subLabel).toBe('Adobe Acrobat Document');
    });

    it('returns valid target format for fr and en', () => {
      const fr = getTargetFormat(true);
      const en = getTargetFormat(false);
      expect(fr.extension).toBe('docx');
      expect(fr.name).toBe('DOCX');
      expect(fr.subLabel).toBe('Document Word (.docx)');
      expect(en.subLabel).toBe('Word Document (.docx)');
    });
  });

  describe('formatFileSize', () => {
    it('formats bytes properly', () => {
      expect(formatFileSize(0)).toBe('0 B');
      expect(formatFileSize(1024)).toBe('1 Ko');
      expect(formatFileSize(5 * 1024 * 1024)).toBe('5 Mo');
    });
  });

  describe('buildDocxFilename', () => {
    it('replaces .pdf with .docx', () => {
      expect(buildDocxFilename('annual-report.pdf')).toBe('annual-report.docx');
    });

    it('handles uppercase and multiple extensions', () => {
      expect(buildDocxFilename('ANNUAL_REPORT.PDF')).toBe('ANNUAL_REPORT.docx');
      expect(buildDocxFilename('contract.final.pdf')).toBe('contract.final.docx');
    });

    it('handles filenames without extension or invalid input', () => {
      expect(buildDocxFilename('document')).toBe('document.docx');
      expect(buildDocxFilename('')).toBe('document.docx');
      expect(buildDocxFilename(undefined as any)).toBe('document.docx');
    });

    it('strips illegal characters from filename', () => {
      expect(buildDocxFilename('bad:name?file.pdf')).toBe('badnamefile.docx');
    });
  });

  describe('validatePdfFile', () => {
    it('accepts valid PDF file under 50MB', () => {
      const file = new File(['%PDF-1.4 content'], 'report.pdf', { type: 'application/pdf' });
      const res = validatePdfFile(file, false);
      expect(res.isValid).toBe(true);
    });

    it('rejects unsupported file type', () => {
      const file = new File(['text'], 'report.txt', { type: 'text/plain' });
      const res = validatePdfFile(file, true);
      expect(res.isValid).toBe(false);
      expect(res.errorTitle).toBe('Format non supporté');
    });

    it('rejects file larger than 50MB', () => {
      const largeFile = new File([''], 'huge.pdf', { type: 'application/pdf' });
      Object.defineProperty(largeFile, 'size', { value: 51 * 1024 * 1024 });
      const res = validatePdfFile(largeFile, false);
      expect(res.isValid).toBe(false);
      expect(res.errorTitle).toBe('File too large');
    });
  });

  describe('convertPdfToWord', () => {
    it('converts PDF and extracts response headers & blob', async () => {
      const mockBlob = new Blob(['mock-docx'], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const mockHeaders = new Headers({
        'content-disposition': "attachment; filename*=UTF-8''my-document.docx",
        'x-page-count': '3',
      });

      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        blob: async () => mockBlob,
        headers: mockHeaders,
      } as Response);

      const file = new File(['%PDF-test'], 'my-document.pdf', { type: 'application/pdf' });
      const res = await convertPdfToWord(file, {}, false);

      expect(res.filename).toBe('my-document.docx');
      expect(res.pageCount).toBe(3);
      expect(res.sizeBefore).toBe(file.size);
      expect(res.sizeAfter).toBe(mockBlob.size);
    });

    it('sanitizes error messages avoiding engine or library leaks', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: false,
        status: 500,
        clone() {
          return this;
        },
        text: async () => 'internal pdf2docx /tmp/process error',
        json: async () => ({ error: 'pdf2docx processing failed' }),
        headers: new Headers(),
      } as Response);

      const file = new File(['%PDF-test'], 'doc.pdf', { type: 'application/pdf' });
      await expect(convertPdfToWord(file, {}, true)).rejects.toThrow(
        /document PDF.*Word.*échoué/i
      );
    });

    it('handles AbortSignal cleanly', async () => {
      const controller = new AbortController();
      controller.abort();

      const file = new File(['%PDF-test'], 'doc.pdf', { type: 'application/pdf' });
      await expect(convertPdfToWord(file, {}, false, controller.signal)).rejects.toThrow(
        /abort/i
      );
    });
  });
});
