import { describe, it, expect, vi } from 'vitest';
import {
  getSourceImagesFormat,
  getTargetPdfFormat,
  filterValidImageFiles,
  validateImageFiles,
  buildCombinedPdfFilename,
  calculatePageAndImageGeometry,
  cleanErrorMessage,
  normaliseToEmbeddable,
  MARGIN_VALUES,
  A4_DIMENSIONS,
} from '@/lib/image-to-pdf-logic';

describe('image-to-pdf-logic (TDD)', () => {
  it('provides localized format metadata descriptors', () => {
    const src = getSourceImagesFormat();
    expect(src.name).toBe('Images');
    expect(src.color).toBe('#FF6B35');

    const targetFr = getTargetPdfFormat(true);
    expect(targetFr.name).toBe('PDF');
    expect(targetFr.color).toBe('#EC1C24');
    expect(targetFr.subLabel).toBe('Document PDF Unique');

    const targetEn = getTargetPdfFormat(false);
    expect(targetEn.color).toBe('#EC1C24');
    expect(targetEn.subLabel).toBe('Single PDF Document');
  });

  it('filters valid image extensions properly', () => {
    const files = [
      new File([''], 'photo.jpg', { type: 'image/jpeg' }),
      new File([''], 'graphic.PNG', { type: 'image/png' }),
      new File([''], 'banner.webp', { type: 'image/webp' }),
      new File([''], 'document.pdf', { type: 'application/pdf' }),
      new File([''], 'notes.txt', { type: 'text/plain' }),
    ];

    const { validFiles, invalidCount } = filterValidImageFiles(files);
    expect(validFiles.length).toBe(3);
    expect(invalidCount).toBe(2);
    expect(validFiles.map((f) => f.name)).toEqual(['photo.jpg', 'graphic.PNG', 'banner.webp']);
  });

  it('validates image files and catches empty lists or oversized total sizes', () => {
    expect(validateImageFiles([])).toEqual({ valid: false, error: 'no_files' });

    const smallFile = new File(['123'], 'pic.jpg', { type: 'image/jpeg' });
    expect(validateImageFiles([smallFile])).toEqual({ valid: true });

    const hugeFile = new File([''], 'huge.jpg', { type: 'image/jpeg' });
    Object.defineProperty(hugeFile, 'size', { value: 105 * 1024 * 1024 });
    expect(validateImageFiles([hugeFile])).toEqual({ valid: false, error: 'files_too_large' });
  });

  it('builds combined PDF filename for single and multiple files', () => {
    const file1 = new File([''], 'my_scan.png');
    expect(buildCombinedPdfFilename([file1], true)).toBe('my-scan.pdf');
    expect(buildCombinedPdfFilename([file1], false)).toBe('my-scan.pdf');

    const file2 = new File([''], 'page2.jpg');
    expect(buildCombinedPdfFilename([file1, file2], true)).toBe('images-combined.pdf');
    expect(buildCombinedPdfFilename([file1, file2], false)).toBe('images-combined.pdf');
  });

  describe('calculatePageAndImageGeometry', () => {
    it('fit mode: page adopts exact image dimensions with zero margins', () => {
      const geo = calculatePageAndImageGeometry(800, 600, { pageSize: 'fit' });
      expect(geo.pageWidth).toBe(800);
      expect(geo.pageHeight).toBe(600);
      expect(geo.drawWidth).toBe(800);
      expect(geo.drawHeight).toBe(600);
      expect(geo.imgX).toBe(0);
      expect(geo.imgY).toBe(0);
    });

    it('a4 auto mode: wide image produces landscape page', () => {
      const geo = calculatePageAndImageGeometry(1200, 800, {
        pageSize: 'a4',
        orientation: 'auto',
        margin: 'none',
      });
      expect(geo.pageWidth).toBe(A4_DIMENSIONS.height); // 841.89
      expect(geo.pageHeight).toBe(A4_DIMENSIONS.width); // 595.28
      expect(geo.drawWidth).toBeLessThanOrEqual(geo.pageWidth);
      expect(geo.drawHeight).toBeLessThanOrEqual(geo.pageHeight);
      expect(geo.imgX).toBeGreaterThanOrEqual(0);
      expect(geo.imgY).toBeGreaterThanOrEqual(0);
    });

    it('a4 auto mode: tall image produces portrait page', () => {
      const geo = calculatePageAndImageGeometry(600, 1000, {
        pageSize: 'a4',
        orientation: 'auto',
        margin: 'none',
      });
      expect(geo.pageWidth).toBe(A4_DIMENSIONS.width); // 595.28
      expect(geo.pageHeight).toBe(A4_DIMENSIONS.height); // 841.89
    });

    it('a4 mode with small margin (20pt) shrinks drawable area', () => {
      const geo = calculatePageAndImageGeometry(1000, 1000, {
        pageSize: 'a4',
        orientation: 'portrait',
        margin: 'small',
      });
      const maxW = A4_DIMENSIONS.width - 2 * MARGIN_VALUES.small;
      expect(geo.drawWidth).toBeLessThanOrEqual(maxW + 0.01);
      expect(geo.imgX).toBeGreaterThanOrEqual(MARGIN_VALUES.small - 0.01);
    });

    it('a4 mode with normal margin (40pt) centers image properly', () => {
      const geo = calculatePageAndImageGeometry(500, 500, {
        pageSize: 'a4',
        orientation: 'portrait',
        margin: 'normal',
      });
      const maxW = A4_DIMENSIONS.width - 2 * MARGIN_VALUES.normal;
      expect(geo.drawWidth).toBeLessThanOrEqual(maxW + 0.01);
      expect(geo.imgX).toBeCloseTo((geo.pageWidth - geo.drawWidth) / 2, 1);
      expect(geo.imgY).toBeCloseTo((geo.pageHeight - geo.drawHeight) / 2, 1);
    });
  });

  describe('normaliseToEmbeddable', () => {
    it('returns direct arrayBuffer for png without network request', async () => {
      const file = new File(['png-data'], 'test.png', { type: 'image/png' });
      const { buffer, mime } = await normaliseToEmbeddable(file);
      expect(mime).toBe('image/png');
      expect(buffer.byteLength).toBe(8);
    });

    it('returns direct arrayBuffer for jpeg without network request', async () => {
      const file = new File(['jpg-data'], 'test.jpg', { type: 'image/jpeg' });
      const { buffer, mime } = await normaliseToEmbeddable(file);
      expect(mime).toBe('image/jpeg');
      expect(buffer.byteLength).toBe(8);
    });

    it('invokes /api/convert/image for other formats like webp', async () => {
      const file = new File(['webp-data'], 'photo.webp', { type: 'image/webp' });
      const mockConvertedBuffer = new Uint8Array([1, 2, 3, 4]).buffer;

      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        arrayBuffer: async () => mockConvertedBuffer,
      } as Response);

      const { buffer, mime } = await normaliseToEmbeddable(file);
      expect(mime).toBe('image/jpeg');
      expect(buffer).toBe(mockConvertedBuffer);
      expect(fetchSpy).toHaveBeenCalledWith(
        '/api/convert/image',
        expect.objectContaining({ method: 'POST' })
      );

      fetchSpy.mockRestore();
    });
  });

  describe('cleanErrorMessage', () => {
    it('sanitizes internal paths and engine jargon', () => {
      const dirty = 'Error at /home/user/tmp/node_modules/sharp/libvips: Image corrupted';
      const cleaned = cleanErrorMessage(dirty, false);
      expect(cleaned).not.toContain('/home/');
      expect(cleaned).not.toContain('sharp');
      expect(cleaned).toBe('Image corrupted');
    });

    it('returns bilingual fallback when error is empty', () => {
      expect(cleanErrorMessage('', true)).toBe("Échec de la génération du document PDF.");
      expect(cleanErrorMessage('', false)).toBe("Failed to generate PDF document.");
    });
  });
});
