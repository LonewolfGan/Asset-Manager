import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  buildOdtFilename,
  validatePdfFile,
  formatFileSize,
  getSourceFormat,
  getTargetFormat,
  convertPdfToOdt,
  triggerDownload,
} from '@/lib/pdf-to-odt-logic';

describe('pdf-to-odt-logic', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('buildOdtFilename', () => {
    it('replaces .pdf with .odt', () => {
      expect(buildOdtFilename('document.pdf')).toBe('document.odt');
      expect(buildOdtFilename('REPORT.PDF')).toBe('REPORT.odt');
    });

    it('sanitizes unsafe characters and leading dots', () => {
      expect(buildOdtFilename('../secret/doc.pdf')).toBe('secretdoc.odt');
      expect(buildOdtFilename('.hidden.pdf')).toBe('hidden.odt');
    });

    it('falls back to document.odt when filename is empty or dot', () => {
      expect(buildOdtFilename('')).toBe('document.odt');
      expect(buildOdtFilename('.pdf')).toBe('document.odt');
    });
  });

  describe('validatePdfFile', () => {
    it('accepts valid PDF file by extension and mime type', () => {
      const file = new File(['%PDF-1.4 sample'], 'test.pdf', {
        type: 'application/pdf',
      });
      const res = validatePdfFile(file, false);
      expect(res.isValid).toBe(true);
    });

    it('rejects non-PDF files', () => {
      const file = new File(['hello'], 'test.png', { type: 'image/png' });
      const resFr = validatePdfFile(file, true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.errorTitle).toBe('Format non supporté');

      const resEn = validatePdfFile(file, false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.errorTitle).toBe('Unsupported format');
    });

    it('rejects files larger than 50 MB', () => {
      const largeFile = new File([''], 'big.pdf', { type: 'application/pdf' });
      Object.defineProperty(largeFile, 'size', {
        value: 51 * 1024 * 1024,
      });

      const res = validatePdfFile(largeFile, true);
      expect(res.isValid).toBe(false);
      expect(res.errorTitle).toBe('Fichier trop volumineux');
    });
  });

  describe('formatFileSize', () => {
    it('formats sizes accurately', () => {
      expect(formatFileSize(0)).toBe('0 B');
      expect(formatFileSize(1024)).toBe('1 Ko');
      expect(formatFileSize(2.5 * 1024 * 1024)).toBe('2.5 Mo');
    });
  });

  describe('formats', () => {
    it('returns valid source and target formats', () => {
      const src = getSourceFormat(false);
      expect(src.name).toBe('PDF');
      expect(src.extension).toBe('pdf');

      const target = getTargetFormat(false);
      expect(target.name).toBe('ODT');
      expect(target.extension).toBe('odt');
    });
  });

  describe('convertPdfToOdt', () => {
    it('converts successfully with 200 response', async () => {
      const mockBlob = new Blob(['odt content'], {
        type: 'application/vnd.oasis.opendocument.text',
      });
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        blob: async () => mockBlob,
      });

      const file = new File(['dummy'], 'sample.pdf', { type: 'application/pdf' });
      const res = await convertPdfToOdt(file);

      expect(res.filename).toBe('sample.odt');
      expect(res.sizeBefore).toBe(5);
      expect(res.sizeAfter).toBe(mockBlob.size);
    });

    it('falls back on 404 response to secondary endpoint', async () => {
      const mockBlob = new Blob(['odt fallback'], {
        type: 'application/vnd.oasis.opendocument.text',
      });
      global.fetch = vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 404 })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          blob: async () => mockBlob,
        });

      const file = new File(['dummy'], 'sample.pdf', { type: 'application/pdf' });
      const res = await convertPdfToOdt(file);

      expect(res.filename).toBe('sample.odt');
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('throws descriptive error on server failure', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ message: 'Conversion failed on server' }),
      });

      const file = new File(['dummy'], 'sample.pdf', { type: 'application/pdf' });
      await expect(convertPdfToOdt(file)).rejects.toThrow('Conversion failed on server');
    });

    it('handles abort signal cleanly', async () => {
      const controller = new AbortController();
      controller.abort();

      const file = new File(['dummy'], 'sample.pdf', { type: 'application/pdf' });
      await expect(
        convertPdfToOdt(file, { signal: controller.signal })
      ).rejects.toThrow('Operation aborted');
    });
  });

  describe('triggerDownload', () => {
    it('triggers anchor download and revokes URL', () => {
      const createObjectURLMock = vi.fn().mockReturnValue('blob:http://localhost/test');
      const revokeObjectURLMock = vi.fn();
      global.URL.createObjectURL = createObjectURLMock;
      global.URL.revokeObjectURL = revokeObjectURLMock;

      const clickMock = vi.fn();
      vi.spyOn(document, 'createElement').mockReturnValue({
        set href(val: string) {},
        set download(val: string) {},
        click: clickMock,
      } as any);
      vi.spyOn(document.body, 'appendChild').mockImplementation(() => null as any);
      vi.spyOn(document.body, 'removeChild').mockImplementation(() => null as any);

      const blob = new Blob(['test']);
      triggerDownload(blob, 'result.odt');

      expect(createObjectURLMock).toHaveBeenCalledWith(blob);
      expect(clickMock).toHaveBeenCalled();
    });
  });
});
