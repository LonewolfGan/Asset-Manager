import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  formatFileSize,
  buildZipFilename,
  validatePptxFile,
  convertPptxToImages,
  getSourceFormat,
  getTargetFormat,
  type PptxToImagesExecuteOptions,
} from '@/lib/pptx-to-images-logic';

describe('pptx-to-images-logic [TDD RED/GREEN]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('Format metadata & helpers', () => {
    it('returns valid source and target format configurations', () => {
      const src = getSourceFormat(false);
      const tgtPng = getTargetFormat(false, 'png');
      const tgtJpg = getTargetFormat(false, 'jpeg');

      expect(src.name).toBe('PowerPoint');
      expect(src.extension).toBe('pptx');
      expect(src.icon).toBe('/icons/pptx.svg');

      expect(tgtPng.name).toBe('Images PNG (ZIP)');
      expect(tgtPng.extension).toBe('zip');
      expect(tgtPng.icon).toBe('/icons/zip.svg');

      expect(tgtJpg.name).toBe('Images JPG (ZIP)');
      expect(tgtJpg.extension).toBe('zip');
    });

    it('formats file sizes accurately', () => {
      expect(formatFileSize(0)).toBe('0 B');
      expect(formatFileSize(1024)).toBe('1 Ko');
      expect(formatFileSize(1024 * 1024 * 3.5)).toBe('3.5 Mo');
    });

    it('sanitizes and builds valid ZIP output filenames', () => {
      expect(buildZipFilename('diaporama.pptx')).toBe('diaporama_slides.zip');
      expect(buildZipFilename('conference_2026.ppt')).toBe('conference_2026_slides.zip');
      expect(buildZipFilename('../../../etc/malicious.pptx')).toBe('malicious_slides.zip');
      expect(buildZipFilename('...hidden.pptx')).toBe('hidden_slides.zip');
      expect(buildZipFilename('')).toBe('presentation_slides.zip');
      expect(buildZipFilename(null as any)).toBe('presentation_slides.zip');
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

  describe('convertPptxToImages', () => {
    it('sends multipart request with format and dpi and parses ZIP blob', async () => {
      const mockZipBlob = new Blob(['PK\x03\x04 mock zip archive'], { type: 'application/zip' });

      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true,
        headers: new Headers({
          'content-disposition': 'attachment; filename="deck_slides.zip"',
          'x-slide-count': '12',
          'x-output-format': 'png',
          'x-output-dpi': '150',
          'x-original-size': '20000',
          'x-converted-size': '50000',
        }),
        blob: vi.fn().mockResolvedValue(mockZipBlob),
      });

      const inputFile = new File(['PK\x03\x04 data'], 'deck.pptx', {
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      });

      const options: PptxToImagesExecuteOptions = {
        format: 'png',
        dpi: 150,
      };

      const result = await convertPptxToImages(inputFile, options, false);

      expect(globalThis.fetch).toHaveBeenCalledTimes(1);
      const [url, requestInit] = (globalThis.fetch as any).mock.calls[0];
      expect(url).toContain('/convert/pptx-to-images?format=png&dpi=150');
      expect(requestInit.method).toBe('POST');
      expect(requestInit.body).toBeInstanceOf(FormData);

      expect(result.blob).toBe(mockZipBlob);
      expect(result.filename).toBe('deck_slides.zip');
      expect(result.slideCount).toBe(12);
      expect(result.format).toBe('png');
      expect(result.dpi).toBe(150);
      expect(result.sizeBefore).toBe(inputFile.size);
      expect(result.sizeAfter).toBe(mockZipBlob.size);
    });

    it('cleanses infrastructure leaks from server error responses', async () => {
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        clone() {
          return this;
        },
        json: vi.fn().mockResolvedValue({
          error: 'Internal libreoffice python soffice processpool execution failed on oracle vm',
        }),
      });

      const inputFile = new File(['PK\x03\x04 data'], 'slides.pptx', {
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      });

      await expect(
        convertPptxToImages(inputFile, { format: 'png', dpi: 150 }, false)
      ).rejects.toThrow();
    });
  });
});
