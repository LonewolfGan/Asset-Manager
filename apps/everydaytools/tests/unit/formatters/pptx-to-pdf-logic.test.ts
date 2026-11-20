import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  formatFileSize,
  buildPdfFilename,
  validatePptxFile,
  convertPptxToPdf,
  triggerDownload,
  openPreview,
  getSourceFormat,
  getTargetFormat,
} from '@/lib/pptx-to-pdf-logic';

describe('pptx-to-pdf-logic [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('Format metadata & helpers', () => {
    it('returns valid source and target format configurations', () => {
      const src = getSourceFormat(false);
      const tgt = getTargetFormat(false);

      expect(src.name).toBe('PowerPoint');
      expect(src.extension).toBe('pptx');
      expect(src.icon).toBe('/icons/pptx.svg');

      expect(tgt.name).toBe('PDF');
      expect(tgt.extension).toBe('pdf');
      expect(tgt.icon).toBe('/icons/pdf.svg');
    });

    it('formats file sizes accurately', () => {
      expect(formatFileSize(0)).toBe('0 B');
      expect(formatFileSize(1024)).toBe('1 Ko');
      expect(formatFileSize(1024 * 1024 * 4.5)).toBe('4.5 Mo');
    });

    it('sanitizes and builds valid PDF output filenames', () => {
      expect(buildPdfFilename('diaporama.pptx')).toBe('diaporama.pdf');
      expect(buildPdfFilename('presentation_2026.ppt')).toBe('presentation_2026.pdf');
      expect(buildPdfFilename('../../../etc/passwd.pptx')).toBe('passwd.pdf');
      expect(buildPdfFilename('...hidden.pptx')).toBe('hidden.pdf');
      expect(buildPdfFilename('')).toBe('presentation.pdf');
      expect(buildPdfFilename(null as any)).toBe('presentation.pdf');
    });
  });

  describe('validatePptxFile', () => {
    it('accepts valid .pptx and .ppt files within 50MB ceiling', () => {
      const validFile = new File(['PK\x03\x04 dummy pptx content'], 'deck.pptx', {
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      });
      const result = validatePptxFile(validFile, false);
      expect(result.isValid).toBe(true);
    });

    it('rejects unsupported extensions with localized error messages', () => {
      const invalidFile = new File(['text'], 'readme.txt', {
        type: 'text/plain',
      });
      const resEn = validatePptxFile(invalidFile, false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.errorTitle).toBe('Unsupported format');

      const resFr = validatePptxFile(invalidFile, true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.errorTitle).toBe('Format non supporté');
    });

    it('rejects files exceeding 50MB ceiling', () => {
      const largeFile = new File(['dummy'], 'giant.pptx', {
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      });
      Object.defineProperty(largeFile, 'size', { value: 51 * 1024 * 1024 });

      const resEn = validatePptxFile(largeFile, false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.errorTitle).toBe('File too large');

      const resFr = validatePptxFile(largeFile, true);
      expect(resFr.isValid).toBe(false);
      expect(resFr.errorTitle).toBe('Fichier trop volumineux');
    });
  });

  describe('convertPptxToPdf', () => {
    it('sends multipart request to /convert/pptx-to-pdf and parses PDF blob', async () => {
      const mockBlob = new Blob(['%PDF-1.7 sample content'], { type: 'application/pdf' });

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        headers: new Headers({
          'content-disposition': 'attachment; filename="result.pdf"',
          'x-original-size': '15000',
          'x-converted-size': '25000',
        }),
        blob: vi.fn().mockResolvedValue(mockBlob),
      });

      const inputFile = new File(['PK\x03\x04 data'], 'slides.pptx', {
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      });

      const result = await convertPptxToPdf(inputFile, {}, false);

      expect(result.blob).toBe(mockBlob);
      expect(result.filename).toBe('slides.pdf');
      expect(result.sizeAfter).toBe(mockBlob.size);
    });

    it('throws localized descriptive error when API returns an error response', async () => {
      const mockResponse = {
        ok: false,
        status: 415,
        statusText: 'Unsupported Media Type',
        json: async () => ({ error: 'Corrupt PPTX container' }),
        text: async () => JSON.stringify({ error: 'Corrupt PPTX container' }),
        clone() {
          return this;
        },
      } as unknown as Response;

      globalThis.fetch = vi.fn().mockResolvedValue(mockResponse);

      const inputFile = new File(['bad data'], 'bad.pptx');

      await expect(convertPptxToPdf(inputFile, {}, false)).rejects.toThrow(
        'Corrupt PPTX container'
      );
    });

    it('handles aborted signal gracefully', async () => {
      const controller = new AbortController();
      controller.abort();

      const file = new File(['PK\x03\x04'], 'test.pptx', {
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      });
      await expect(
        convertPptxToPdf(file, {}, false, controller.signal)
      ).rejects.toThrow(/annulée|cancelled/i);
    });
  });

  describe('Browser actions (download & preview)', () => {
    it('triggers file download creating anchor link', () => {
      const blob = new Blob(['%PDF-1.7 data'], { type: 'application/pdf' });
      const appendChildSpy = vi.spyOn(document.body, 'appendChild');
      const removeChildSpy = vi.spyOn(document.body, 'removeChild');

      triggerDownload(blob, 'presentation.pdf');
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
    });

    it('opens preview window for PDF blob', () => {
      const blob = new Blob(['%PDF-1.7 data'], { type: 'application/pdf' });
      const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);

      openPreview(blob);
      expect(openSpy).toHaveBeenCalled();
    });
  });
});
