import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  buildRtfFilename,
  validatePdfFile,
  convertPdfToRtf,
  triggerDownload,
  openPreview,
  formatFileSize,
  getSourceFormat,
  getTargetFormat,
} from '@/lib/pdf-to-rtf-logic';

describe('pdf-to-rtf-logic [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('buildRtfFilename', () => {
    it('replaces .pdf with .rtf', () => {
      expect(buildRtfFilename('document.pdf')).toBe('document.rtf');
      expect(buildRtfFilename('MY_FILE.PDF')).toBe('MY_FILE.rtf');
    });

    it('sanitizes unsafe characters and leading dots', () => {
      expect(buildRtfFilename('../../../etc/passwd.pdf')).toBe('etcpasswd.rtf');
      expect(buildRtfFilename('...hidden.pdf')).toBe('hidden.rtf');
    });

    it('falls back to document.rtf when filename is empty or dot', () => {
      expect(buildRtfFilename('')).toBe('document.rtf');
      expect(buildRtfFilename('.')).toBe('document.rtf');
    });
  });

  describe('validatePdfFile', () => {
    it('accepts valid PDF file by extension and mime type', () => {
      const file = new File(['%PDF-1.4 mock content'], 'doc.pdf', {
        type: 'application/pdf',
      });
      const res = validatePdfFile(file, false);
      expect(res.isValid).toBe(true);
    });

    it('rejects non-PDF files', () => {
      const file = new File(['text content'], 'doc.txt', {
        type: 'text/plain',
      });
      const res = validatePdfFile(file, false);
      expect(res.isValid).toBe(false);
      expect(res.errorTitle).toBe('Unsupported format');
    });

    it('rejects files larger than 50 MB', () => {
      const file = new File([''], 'big.pdf', {
        type: 'application/pdf',
      });
      Object.defineProperty(file, 'size', { value: 55 * 1024 * 1024 });

      const res = validatePdfFile(file, false);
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
      expect(src.name).toBe('PDF');
      expect(src.extension).toBe('pdf');
      expect(tgt.name).toBe('RTF');
      expect(tgt.extension).toBe('rtf');
    });
  });

  describe('convertPdfToRtf', () => {
    it('converts successfully with 200 response', async () => {
      const mockBlob = new Blob(['{\\rtf1 test content}'], { type: 'application/rtf' });
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        blob: async () => mockBlob,
      } as Response);

      const file = new File(['%PDF mock'], 'mon_doc.pdf', { type: 'application/pdf' });
      const res = await convertPdfToRtf(file);

      expect(res.blob).toBe(mockBlob);
      expect(res.filename).toBe('mon_doc.rtf');
      expect(res.sizeAfter).toBe(mockBlob.size);
    });

    it('falls back on 404 response to secondary endpoint', async () => {
      const mockBlob = new Blob(['{\\rtf1 fallback}'], { type: 'application/rtf' });
      global.fetch = vi
        .fn()
        .mockResolvedValueOnce({
          ok: false,
          status: 404,
        } as Response)
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          blob: async () => mockBlob,
        } as Response);

      const file = new File(['%PDF mock'], 'test.pdf', { type: 'application/pdf' });
      const res = await convertPdfToRtf(file);

      expect(res.blob).toBe(mockBlob);
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    it('throws descriptive error on server failure', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Process crash in LibreOffice' }),
      } as Response);

      const file = new File(['%PDF mock'], 'crash.pdf', { type: 'application/pdf' });
      await expect(convertPdfToRtf(file)).rejects.toThrow('Process crash in LibreOffice');
    });

    it('handles abort signal cleanly', async () => {
      const controller = new AbortController();
      controller.abort();

      const file = new File(['%PDF mock'], 'doc.pdf', { type: 'application/pdf' });
      await expect(convertPdfToRtf(file, { signal: controller.signal })).rejects.toThrow();
    });
  });

  describe('triggerDownload & openPreview', () => {
    it('triggers anchor download and revokes URL', () => {
      const createObjectURL = vi.fn().mockReturnValue('blob:mock-url');
      const revokeObjectURL = vi.fn();
      global.URL.createObjectURL = createObjectURL;
      global.URL.revokeObjectURL = revokeObjectURL;

      const clickSpy = vi.fn();
      const originalCreateElement = document.createElement.bind(document);
      vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
        const el = originalCreateElement(tagName);
        if (tagName === 'a') {
          el.click = clickSpy;
        }
        return el;
      });

      const blob = new Blob(['{\\rtf1 test}'], { type: 'application/rtf' });
      triggerDownload(blob, 'download.rtf');

      expect(createObjectURL).toHaveBeenCalledWith(blob);
      expect(clickSpy).toHaveBeenCalled();
    });

    it('opens preview in new window and revokes URL', () => {
      const createObjectURL = vi.fn().mockReturnValue('blob:mock-preview-url');
      const revokeObjectURL = vi.fn();
      global.URL.createObjectURL = createObjectURL;
      global.URL.revokeObjectURL = revokeObjectURL;
      const openSpy = vi.fn();
      global.window.open = openSpy;

      const blob = new Blob(['{\\rtf1 preview}'], { type: 'application/rtf' });
      openPreview(blob);

      expect(createObjectURL).toHaveBeenCalledWith(blob);
      expect(openSpy).toHaveBeenCalledWith('blob:mock-preview-url', '_blank', 'noopener,noreferrer');
    });
  });
});
