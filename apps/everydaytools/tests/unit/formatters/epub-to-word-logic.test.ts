import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  buildWordFilename,
  validateEpubFile,
  convertEpubToWord,
  triggerDownload,
  openPreview,
  formatFileSize,
  getSourceFormat,
  getTargetFormat,
} from '@/lib/epub-to-word-logic';

describe('epub-to-word-logic [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('buildWordFilename', () => {
    it('replaces .epub with .docx', () => {
      expect(buildWordFilename('roman.epub')).toBe('roman.docx');
      expect(buildWordFilename('EBOOK.EPUB')).toBe('EBOOK.docx');
    });

    it('sanitizes unsafe characters and leading dots', () => {
      expect(buildWordFilename('../../../etc/passwd.epub')).toBe('passwd.docx');
      expect(buildWordFilename('...hidden.epub')).toBe('hidden.docx');
    });

    it('falls back to document.docx when filename is empty or dot', () => {
      expect(buildWordFilename('')).toBe('document.docx');
      expect(buildWordFilename('.')).toBe('document.docx');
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
      expect(tgt.name).toBe('Word');
      expect(tgt.extension).toBe('docx');
    });
  });

  describe('convertEpubToWord', () => {
    it('converts successfully with 200 response', async () => {
      const mockBlob = new Blob(['PK\x03\x04 mock docx content'], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        blob: async () => mockBlob,
      } as Response);

      const file = new File(['PK\x03\x04 mock'], 'mon_roman.epub', {
        type: 'application/epub+zip',
      });
      const res = await convertEpubToWord(file, { isFr: false });

      expect(res.blob).toBe(mockBlob);
      expect(res.filename).toBe('mon_roman.docx');
      expect(res.sizeAfter).toBe(mockBlob.size);
    });

    it('falls back to legacy endpoint if primary routes return 404', async () => {
      const mockBlob = new Blob(['PK\x03\x04 mock'], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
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
      const res = await convertEpubToWord(file, { isFr: false });

      expect(global.fetch).toHaveBeenCalledTimes(3);
      expect(res.filename).toBe('test.docx');
    });

    it('throws error when server responds with 400 and message', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ message: 'Invalid EPUB structure' }),
      } as Response);

      const file = new File(['bad'], 'test.epub', { type: 'application/epub+zip' });
      await expect(convertEpubToWord(file, { isFr: false })).rejects.toThrow(
        'Invalid EPUB structure'
      );
    });

    it('handles aborted signal gracefully', async () => {
      const controller = new AbortController();
      controller.abort();

      const file = new File(['PK\x03\x04'], 'test.epub', { type: 'application/epub+zip' });
      await expect(
        convertEpubToWord(file, { signal: controller.signal })
      ).rejects.toThrow(/abort/i);
    });
  });

  describe('triggerDownload and openPreview', () => {
    it('triggers download by clicking temporary link', () => {
      const blob = new Blob(['test'], { type: 'application/octet-stream' });
      const appendChildSpy = vi.spyOn(document.body, 'appendChild');
      const removeChildSpy = vi.spyOn(document.body, 'removeChild');

      triggerDownload(blob, 'result.docx');
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
    });

    it('opens preview window', () => {
      const blob = new Blob(['test'], { type: 'application/octet-stream' });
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
