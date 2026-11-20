import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  buildWordFilename,
  validateHtmlFile,
  convertHtmlToWord,
  triggerDownload,
  openPreview,
  formatFileSize,
  getSourceFormat,
  getTargetFormat,
} from '@/lib/html-to-word-logic';

describe('html-to-word-logic [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('buildWordFilename', () => {
    it('replaces .html or .htm with .docx', () => {
      expect(buildWordFilename('document.html')).toBe('document.docx');
      expect(buildWordFilename('page.htm')).toBe('page.docx');
      expect(buildWordFilename('MY_PAGE.HTML')).toBe('MY_PAGE.docx');
    });

    it('sanitizes unsafe characters and leading dots', () => {
      expect(buildWordFilename('../../../etc/passwd.html')).toBe('etcpasswd.docx');
      expect(buildWordFilename('...hidden.html')).toBe('hidden.docx');
    });

    it('falls back to document.docx when filename is empty or dot', () => {
      expect(buildWordFilename('')).toBe('document.docx');
      expect(buildWordFilename('.')).toBe('document.docx');
    });
  });

  describe('validateHtmlFile', () => {
    it('accepts valid HTML file by extension and mime type', () => {
      const file = new File(['<!DOCTYPE html><html><body>Test</body></html>'], 'index.html', {
        type: 'text/html',
      });
      const res = validateHtmlFile(file, false);
      expect(res.isValid).toBe(true);
    });

    it('accepts .htm extension', () => {
      const file = new File(['<html><body>Test</body></html>'], 'page.htm', {
        type: 'text/plain',
      });
      const res = validateHtmlFile(file, false);
      expect(res.isValid).toBe(true);
    });

    it('rejects non-HTML files', () => {
      const file = new File(['binary content'], 'doc.pdf', {
        type: 'application/pdf',
      });
      const res = validateHtmlFile(file, false);
      expect(res.isValid).toBe(false);
      expect(res.errorTitle).toBe('Unsupported format');
    });

    it('rejects files larger than 50 MB', () => {
      const file = new File([''], 'big.html', {
        type: 'text/html',
      });
      Object.defineProperty(file, 'size', { value: 55 * 1024 * 1024 });

      const res = validateHtmlFile(file, false);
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
      expect(src.name).toBe('HTML');
      expect(src.extension).toBe('html');
      expect(tgt.name).toBe('Word');
      expect(tgt.extension).toBe('docx');
    });
  });

  describe('convertHtmlToWord', () => {
    it('converts successfully with 200 response', async () => {
      const mockBlob = new Blob(['PK\x03\x04 mock docx'], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        blob: async () => mockBlob,
      } as Response);

      const file = new File(['<html><body>Content</body></html>'], 'page.html', {
        type: 'text/html',
      });
      const res = await convertHtmlToWord(file, { isFr: false });

      expect(res.blob).toBe(mockBlob);
      expect(res.filename).toBe('page.docx');
      expect(res.sizeAfter).toBe(mockBlob.size);
    });

    it('falls back to legacy endpoint if primary routes return 404', async () => {
      const mockBlob = new Blob(['PK\x03\x04 mock docx'], {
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

      const file = new File(['<html><body>Hello</body></html>'], 'test.html', {
        type: 'text/html',
      });
      const res = await convertHtmlToWord(file, { isFr: false });

      expect(global.fetch).toHaveBeenCalledTimes(3);
      expect(res.filename).toBe('test.docx');
    });

    it('throws error when server responds with 400 and message', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ message: 'Invalid HTML payload' }),
      } as Response);

      const file = new File(['<html></html>'], 'test.html', { type: 'text/html' });
      await expect(convertHtmlToWord(file, { isFr: false })).rejects.toThrow(
        'Invalid HTML payload'
      );
    });

    it('handles aborted signal gracefully', async () => {
      const controller = new AbortController();
      controller.abort();

      const file = new File(['<html></html>'], 'test.html', { type: 'text/html' });
      await expect(
        convertHtmlToWord(file, { signal: controller.signal })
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
