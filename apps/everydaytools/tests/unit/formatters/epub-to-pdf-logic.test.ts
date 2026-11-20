import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  buildPdfFilename,
  validateEpubFile,
  convertEpubToPdf,
  triggerDownload,
  openPreview,
  formatFileSize,
  getSourceFormat,
  getTargetFormat,
} from '@/lib/epub-to-pdf-logic';

describe('epub-to-pdf-logic [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('buildPdfFilename', () => {
    it('replaces .epub with .pdf', () => {
      expect(buildPdfFilename('roman.epub')).toBe('roman.pdf');
      expect(buildPdfFilename('EBOOK.EPUB')).toBe('EBOOK.pdf');
    });

    it('sanitizes unsafe characters and leading dots', () => {
      expect(buildPdfFilename('../../../etc/passwd.epub')).toBe('passwd.pdf');
      expect(buildPdfFilename('...hidden.epub')).toBe('hidden.pdf');
    });

    it('falls back to document.pdf when filename is empty or dot', () => {
      expect(buildPdfFilename('')).toBe('document.pdf');
      expect(buildPdfFilename('.')).toBe('document.pdf');
    });
  });

  describe('validateEpubFile', () => {
    it('accepts valid EPUB file by extension and mime type', () => {
      const file = new File(['PK\x03\x04 mock epub content'], 'book.epub', {
        type: 'application/epub+zip',
      });
      const res = validateEpubFile(file, false);
      expect(res.isValid).toBe(true);
    });

    it('rejects non-EPUB files', () => {
      const file = new File(['plain text'], 'notes.txt', {
        type: 'text/plain',
      });
      const res = validateEpubFile(file, false);
      expect(res.isValid).toBe(false);
      expect(res.errorTitle).toBe('Unsupported format');
    });

    it('rejects files larger than 50 MB', () => {
      const file = new File([''], 'huge.epub', {
        type: 'application/epub+zip',
      });
      Object.defineProperty(file, 'size', { value: 55 * 1024 * 1024 });

      const res = validateEpubFile(file, false);
      expect(res.isValid).toBe(false);
      expect(res.errorTitle).toBe('File too large');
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
      const tgt = getTargetFormat(false);
      expect(src.name).toBe('EPUB');
      expect(src.extension).toBe('epub');
      expect(tgt.name).toBe('PDF');
      expect(tgt.extension).toBe('pdf');
    });
  });

  describe('convertEpubToPdf', () => {
    it('converts successfully with 200 response', async () => {
      const mockBlob = new Blob(['%PDF-1.7 mock pdf content'], {
        type: 'application/pdf',
      });
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        blob: async () => mockBlob,
      } as Response);

      const file = new File(['PK\x03\x04 mock'], 'mon_roman.epub', {
        type: 'application/epub+zip',
      });
      const res = await convertEpubToPdf(file, { isFr: false });

      expect(res.blob).toBe(mockBlob);
      expect(res.filename).toBe('mon_roman.pdf');
      expect(res.sizeAfter).toBe(mockBlob.size);
    });

    it('falls back to legacy endpoint if primary routes return 404', async () => {
      const mockBlob = new Blob(['%PDF-1.7 mock'], {
        type: 'application/pdf',
      });
      global.fetch = vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 404 } as Response)
        .mockResolvedValueOnce({ ok: false, status: 404 } as Response)
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          blob: async () => mockBlob,
        } as Response);

      const file = new File(['PK\x03\x04 mock'], 'test.epub', {
        type: 'application/epub+zip',
      });
      const res = await convertEpubToPdf(file, { isFr: false });

      expect(global.fetch).toHaveBeenCalledTimes(3);
      expect(res.filename).toBe('test.pdf');
    });

    it('throws error when server responds with 400 and message', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ message: 'Invalid EPUB structure' }),
      } as Response);

      const file = new File(['bad'], 'test.epub', { type: 'application/epub+zip' });
      await expect(convertEpubToPdf(file, { isFr: false })).rejects.toThrow(
        'Invalid EPUB structure'
      );
    });

    it('handles aborted signal gracefully', async () => {
      const controller = new AbortController();
      controller.abort();

      const file = new File(['PK\x03\x04'], 'test.epub', { type: 'application/epub+zip' });
      await expect(
        convertEpubToPdf(file, { signal: controller.signal })
      ).rejects.toThrow(/abort/i);
    });
  });

  describe('triggerDownload and openPreview', () => {
    it('triggers download by clicking temporary link', () => {
      const blob = new Blob(['test'], { type: 'application/pdf' });
      const appendChildSpy = vi.spyOn(document.body, 'appendChild');
      const removeChildSpy = vi.spyOn(document.body, 'removeChild');

      triggerDownload(blob, 'result.pdf');
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
    });

    it('opens preview window', () => {
      const blob = new Blob(['test'], { type: 'application/pdf' });
      const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);

      openPreview(blob);
      expect(openSpy).toHaveBeenCalledWith(
        expect.any(String),
        '_blank',
        'noopener,noreferrer'
      );
    });
  });
});
