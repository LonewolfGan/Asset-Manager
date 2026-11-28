import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getSourceFormat,
  getTargetFormat,
  validatePdfFile,
  convertPdfToText,
  downloadPdfToTextResult,
  buildTextFilename,
  cleanErrorMessage,
  type PdfToTextResult,
} from '@/lib/pdf-to-text-logic';

describe('pdf-to-text-logic', () => {
  describe('Format descriptors', () => {
    it('returns correct source format metadata', () => {
      const frSource = getSourceFormat(true);
      expect(frSource.name).toBe('PDF');
      expect(frSource.extension).toBe('pdf');
      expect(frSource.icon).toBe('/icons/pdf.svg');
      expect(frSource.color).toBe('#EC1C24');
      expect(frSource.subLabel).toBe('Document Adobe Acrobat');

      const enSource = getSourceFormat(false);
      expect(enSource.subLabel).toBe('Adobe Acrobat Document');
    });

    it('returns correct target format metadata', () => {
      const frTarget = getTargetFormat(true);
      expect(frTarget.name).toBe('TXT');
      expect(frTarget.extension).toBe('txt');
      expect(frTarget.icon).toBe('/icons/txt.svg');
      expect(frTarget.color).toBe('#4B5563');
      expect(frTarget.subLabel).toBe('Texte brut UTF-8');

      const enTarget = getTargetFormat(false);
      expect(enTarget.subLabel).toBe('UTF-8 Plain Text');
    });
  });

  describe('buildTextFilename', () => {
    it('formats clean txt filename and strips invalid characters', () => {
      expect(buildTextFilename('contract.pdf')).toBe('contract.txt');
      expect(buildTextFilename('my-report.txt')).toBe('my-report.txt');
      expect(buildTextFilename('')).toBe('document.txt');
      expect(buildTextFilename('foo/bar:test*.pdf')).toBe('foobartest.txt');
    });
  });

  describe('cleanErrorMessage', () => {
    it('sanitizes infrastructure paths and library names', () => {
      const err = new Error('Failure in /var/task/pymupdf/fitz.py processpool error');
      const sanitizedFr = cleanErrorMessage(err, true);
      expect(sanitizedFr).not.toContain('/var/task');
      expect(sanitizedFr).not.toContain('pymupdf');
      expect(sanitizedFr).not.toContain('processpool');

      const corruptedErr = new Error('Corrupted syntax in stream');
      expect(cleanErrorMessage(corruptedErr, true)).toBe('Le document PDF est corrompu ou illisible.');
      expect(cleanErrorMessage(corruptedErr, false)).toBe('The PDF document is invalid or corrupted.');
    });
  });

  describe('validatePdfFile', () => {
    it('accepts valid pdf files under 50MB', () => {
      const pdfFile = new File(['%PDF-1.4 sample content'], 'sample.pdf', {
        type: 'application/pdf',
      });
      expect(validatePdfFile(pdfFile, false)).toEqual({ isValid: true });

      const nameOnlyPdf = new File(['%PDF'], 'document.pdf', { type: '' });
      expect(validatePdfFile(nameOnlyPdf, true)).toEqual({ isValid: true });
    });

    it('rejects non-pdf files with localized error', () => {
      const txtFile = new File(['hello'], 'hello.txt', { type: 'text/plain' });
      const frRes = validatePdfFile(txtFile, true);
      expect(frRes.isValid).toBe(false);
      expect(frRes.error).toBe('Veuillez sélectionner un document au format PDF valide.');

      const enRes = validatePdfFile(txtFile, false);
      expect(enRes.isValid).toBe(false);
      expect(enRes.error).toBe('Please select a valid PDF document.');
    });

    it('rejects files exceeding 50MB', () => {
      const hugeFile = new File([''], 'huge.pdf', { type: 'application/pdf' });
      Object.defineProperty(hugeFile, 'size', {
        value: 51 * 1024 * 1024,
      });

      const frRes = validatePdfFile(hugeFile, true);
      expect(frRes.isValid).toBe(false);
      expect(frRes.error).toBe('Le fichier dépasse la taille maximale autorisée de 50 Mo.');

      const enRes = validatePdfFile(hugeFile, false);
      expect(enRes.isValid).toBe(false);
      expect(enRes.error).toBe('File exceeds maximum allowed size of 50 MB.');
    });
  });

  describe('convertPdfToText', () => {
    beforeEach(() => {
      vi.restoreAllMocks();
    });

    it('extracts plain text and constructs result object from text response', async () => {
      const mockFile = new File(['%PDF fake data'], 'report.pdf', {
        type: 'application/pdf',
      });

      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        headers: new Headers({
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Page-Count': '3',
        }),
        text: async () => 'Extracted content from PDF',
      } as Response);

      const result = await convertPdfToText(mockFile, { isFr: false });

      expect(result.filename).toBe('report.txt');
      expect(result.textOutput).toBe('Extracted content from PDF');
      expect(result.sizeBefore).toBe(mockFile.size);
      expect(result.sizeAfter).toBeGreaterThan(0);
      expect(result.blob).toBeInstanceOf(Blob);
      expect(result.metadata?.pageCount).toBe(3);
    });

    it('extracts plain text from json response for backward compatibility', async () => {
      const mockFile = new File(['%PDF fake data'], 'report.pdf', {
        type: 'application/pdf',
      });

      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'Content-Type': 'application/json' }),
        json: async () => ({ text: 'JSON text content' }),
      } as Response);

      const result = await convertPdfToText(mockFile, { isFr: false });
      expect(result.filename).toBe('report.txt');
      expect(result.textOutput).toBe('JSON text content');
    });

    it('throws sanitized server error message if response not ok', async () => {
      const mockFile = new File(['bad pdf'], 'corrupt.pdf', {
        type: 'application/pdf',
      });

      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: false,
        clone: () => ({
          json: async () => ({ error: 'PDF is password-protected' }),
        }),
      } as any);

      await expect(
        convertPdfToText(mockFile, { isFr: true })
      ).rejects.toThrow('Le document PDF est protégé par un mot de passe.');
    });
  });

  describe('downloadPdfToTextResult', () => {
    it('creates download anchor and clicks it', () => {
      vi.useFakeTimers();
      const createObjectURLMock = vi.fn().mockReturnValue('blob:mock-url');
      const revokeObjectURLMock = vi.fn();
      globalThis.URL.createObjectURL = createObjectURLMock;
      globalThis.URL.revokeObjectURL = revokeObjectURLMock;

      const appendChildSpy = vi.spyOn(document.body, 'appendChild');
      const removeChildSpy = vi.spyOn(document.body, 'removeChild');

      const mockResult: PdfToTextResult = {
        blob: new Blob(['hello world'], { type: 'text/plain' }),
        filename: 'test.txt',
        sizeBefore: 100,
        sizeAfter: 11,
        textOutput: 'hello world',
      };

      const onAfterDownload = vi.fn();
      downloadPdfToTextResult(mockResult, onAfterDownload);

      expect(createObjectURLMock).toHaveBeenCalledWith(mockResult.blob);
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
      vi.advanceTimersByTime(1500);
      expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:mock-url');
      expect(onAfterDownload).toHaveBeenCalled();
      vi.useRealTimers();
    });
  });
});
