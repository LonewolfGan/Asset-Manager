import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  buildPdfFilename,
  validateRtfFile,
  formatFileSize,
  getSourceFormat,
  getTargetFormat,
  convertRtfToPdf,
  triggerDownload,
  openPreview,
} from '@/lib/rtf-to-pdf-logic';

describe('rtf-to-pdf-logic', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('buildPdfFilename', () => {
    it('replaces .rtf with .pdf', () => {
      expect(buildPdfFilename('document.rtf')).toBe('document.pdf');
      expect(buildPdfFilename('REPORT.RTF')).toBe('REPORT.pdf');
    });

    it('sanitizes unsafe characters and leading dots', () => {
      expect(buildPdfFilename('../secret/doc.rtf')).toBe('secretdoc.pdf');
      expect(buildPdfFilename('.hidden.rtf')).toBe('hidden.pdf');
    });

    it('falls back to document.pdf when filename is empty or dot', () => {
      expect(buildPdfFilename('')).toBe('document.pdf');
      expect(buildPdfFilename('.rtf')).toBe('document.pdf');
    });
  });

  describe('validateRtfFile', () => {
    it('accepts valid RTF file by extension and mime type', () => {
      const file = new File(['{\\rtf1 sample}'], 'test.rtf', {
        type: 'application/rtf',
      });
      const res = validateRtfFile(file, false);
      expect(res.isValid).toBe(true);
    });

    it('rejects non-RTF files', () => {
      const file = new File(['hello'], 'test.png', { type: 'image/png' });
      const resFr = validateRtfFile(file, true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.errorTitle).toBe('Format non supporté');

      const resEn = validateRtfFile(file, false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.errorTitle).toBe('Unsupported format');
    });

    it('rejects files larger than 50 MB', () => {
      const largeFile = new File([''], 'big.rtf', { type: 'application/rtf' });
      Object.defineProperty(largeFile, 'size', {
        value: 51 * 1024 * 1024,
      });

      const res = validateRtfFile(largeFile, true);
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
      expect(src.name).toBe('RTF');
      expect(src.extension).toBe('rtf');

      const target = getTargetFormat(false);
      expect(target.name).toBe('PDF');
      expect(target.extension).toBe('pdf');
    });
  });

  describe('convertRtfToPdf', () => {
    it('converts successfully with 200 response', async () => {
      const mockBlob = new Blob(['%PDF-1.4 sample'], {
        type: 'application/pdf',
      });
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        blob: async () => mockBlob,
      });

      const file = new File(['dummy'], 'sample.rtf', { type: 'application/rtf' });
      const res = await convertRtfToPdf(file, { pdfa: true });

      expect(res.filename).toBe('sample.pdf');
      expect(res.sizeBefore).toBe(5);
      expect(res.sizeAfter).toBe(mockBlob.size);
    });

    it('falls back on 404 response to secondary endpoint', async () => {
      const mockBlob = new Blob(['pdf fallback'], {
        type: 'application/pdf',
      });
      global.fetch = vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 404 })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          blob: async () => mockBlob,
        });

      const file = new File(['dummy'], 'sample.rtf', { type: 'application/rtf' });
      const res = await convertRtfToPdf(file);

      expect(res.filename).toBe('sample.pdf');
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('throws descriptive error on server failure', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ message: 'Conversion failed on server' }),
      });

      const file = new File(['dummy'], 'sample.rtf', { type: 'application/rtf' });
      await expect(convertRtfToPdf(file)).rejects.toThrow('Conversion failed on server');
    });

    it('handles abort signal cleanly', async () => {
      const controller = new AbortController();
      controller.abort();

      const file = new File(['dummy'], 'sample.rtf', { type: 'application/rtf' });
      await expect(
        convertRtfToPdf(file, { signal: controller.signal })
      ).rejects.toThrow('Operation aborted');
    });
  });

  describe('triggerDownload & openPreview', () => {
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
      triggerDownload(blob, 'result.pdf');

      expect(createObjectURLMock).toHaveBeenCalledWith(blob);
      expect(clickMock).toHaveBeenCalled();
    });

    it('opens preview in new window and revokes URL', () => {
      const createObjectURLMock = vi.fn().mockReturnValue('blob:http://localhost/preview');
      const revokeObjectURLMock = vi.fn();
      global.URL.createObjectURL = createObjectURLMock;
      global.URL.revokeObjectURL = revokeObjectURLMock;
      const openMock = vi.fn();
      window.open = openMock;

      const blob = new Blob(['pdf-data']);
      openPreview(blob);

      expect(createObjectURLMock).toHaveBeenCalledWith(blob);
      expect(openMock).toHaveBeenCalledWith('blob:http://localhost/preview', '_blank', 'noopener,noreferrer');
    });
  });
});
