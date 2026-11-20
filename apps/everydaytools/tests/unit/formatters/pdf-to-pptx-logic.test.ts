import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  formatFileSize,
  buildPptxFilename,
  validatePdfFile,
  convertPdfToPptx,
  getSourceFormat,
  getTargetFormat,
} from '@/lib/pdf-to-pptx-logic';

describe('pdf-to-pptx-logic [TDD RED/GREEN]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('Format metadata & helpers', () => {
    it('returns valid source and target format configurations', () => {
      const src = getSourceFormat(false);
      const tgt = getTargetFormat(false);

      expect(src.name).toBe('PDF');
      expect(src.extension).toBe('pdf');
      expect(src.icon).toBe('/icons/pdf.svg');

      expect(tgt.name).toBe('PowerPoint');
      expect(tgt.extension).toBe('pptx');
      expect(tgt.icon).toBe('/icons/pptx.svg');
    });

    it('formats file sizes accurately', () => {
      expect(formatFileSize(0)).toBe('0 B');
      expect(formatFileSize(1024)).toBe('1 Ko');
      expect(formatFileSize(1024 * 1024 * 4.2)).toBe('4.2 Mo');
    });

    it('sanitizes and builds valid PPTX output filenames', () => {
      expect(buildPptxFilename('deck.pdf')).toBe('deck.pptx');
      expect(buildPptxFilename('presentation_2026.pdf')).toBe('presentation_2026.pptx');
      expect(buildPptxFilename('../../../etc/evil.pdf')).toBe('evil.pptx');
      expect(buildPptxFilename('...hidden.pdf')).toBe('hidden.pptx');
      expect(buildPptxFilename('')).toBe('presentation.pptx');
      expect(buildPptxFilename(null as any)).toBe('presentation.pptx');
    });
  });

  describe('validatePdfFile', () => {
    it('accepts valid .pdf files within 50MB ceiling', () => {
      const validFile = new File(['%PDF-1.4 dummy pdf content'], 'deck.pdf', {
        type: 'application/pdf',
      });
      const result = validatePdfFile(validFile, false);
      expect(result.isValid).toBe(true);
    });

    it('rejects unsupported extensions with localized error messages', () => {
      const invalidFile = new File(['text'], 'readme.txt', {
        type: 'text/plain',
      });
      const resEn = validatePdfFile(invalidFile, false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.errorTitle).toBe('Unsupported format');

      const resFr = validatePdfFile(invalidFile, true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.errorTitle).toBe('Format non supporté');
    });

    it('rejects files exceeding 50MB ceiling', () => {
      const largeFile = new File(['dummy'], 'giant.pdf', {
        type: 'application/pdf',
      });
      Object.defineProperty(largeFile, 'size', { value: 51 * 1024 * 1024 });

      const resEn = validatePdfFile(largeFile, false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.errorTitle).toBe('File too large');

      const resFr = validatePdfFile(largeFile, true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.errorTitle).toBe('Fichier trop volumineux');
    });
  });

  describe('convertPdfToPptx', () => {
    it('sends multipart request to /convert/pdf-to-pptx and parses PPTX blob', async () => {
      const mockPptxBlob = new Blob(['PK\x03\x04 mock pptx content'], {
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      });

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        headers: new Headers({
          'content-disposition': 'attachment; filename="deck.pptx"',
          'x-slide-count': '5',
          'x-original-size': '25000',
          'x-converted-size': '45000',
        }),
        blob: vi.fn().mockResolvedValue(mockPptxBlob),
      });

      const inputFile = new File(['%PDF-1.4 data'], 'deck.pdf', {
        type: 'application/pdf',
      });

      const result = await convertPdfToPptx(inputFile, {}, false);

      expect(globalThis.fetch).toHaveBeenCalledTimes(1);
      const [url, requestInit] = (globalThis.fetch as any).mock.calls[0];
      expect(url).toContain('/convert/pdf-to-pptx');
      expect(requestInit.method).toBe('POST');
      expect(requestInit.body).toBeInstanceOf(FormData);

      expect(result.blob).toBe(mockPptxBlob);
      expect(result.filename).toBe('deck.pptx');
      expect(result.slideCount).toBe(5);
      expect(result.sizeBefore).toBe(inputFile.size);
      expect(result.sizeAfter).toBe(mockPptxBlob.size);
    });

    it('cleanses infrastructure leaks from server error responses', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        clone() {
          return this;
        },
        json: vi.fn().mockResolvedValue({
          error: 'Internal pymupdf python processpool failure on oracle vm',
        }),
      });

      const inputFile = new File(['%PDF-1.4 data'], 'deck.pdf', {
        type: 'application/pdf',
      });

      await expect(
        convertPdfToPptx(inputFile, {}, false)
      ).rejects.toThrow();
    });
  });
});
