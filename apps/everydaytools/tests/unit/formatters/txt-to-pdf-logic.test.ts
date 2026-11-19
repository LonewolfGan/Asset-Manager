import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  getSourceFormat,
  getTargetFormat,
  validateTxtFile,
  buildPdfFilename,
  convertTxtToPdf,
  triggerDownload,
  openPdfPreview,
} from '@/lib/txt-to-pdf-logic';

describe('txt-to-pdf-logic (TDD High-Fidelity Gotenberg/PDFKit)', () => {
  describe('Format descriptors', () => {
    it('returns correct source format metadata', () => {
      const frSource = getSourceFormat(true);
      expect(frSource.name).toBe('Texte');
      expect(frSource.extension).toBe('txt');
      expect(frSource.subLabel).toBe('Texte Brut UTF-8');

      const enSource = getSourceFormat(false);
      expect(enSource.name).toBe('Text');
      expect(enSource.subLabel).toBe('Plain Text UTF-8');
    });

    it('returns correct target format metadata', () => {
      const target = getTargetFormat();
      expect(target.name).toBe('PDF');
      expect(target.extension).toBe('pdf');
      expect(target.subLabel).toBe('Adobe Acrobat');
    });
  });

  describe('validateTxtFile', () => {
    it('accepts valid txt files under 2MB', () => {
      const txtFile = new File(['Some simple text'], 'notes.txt', { type: 'text/plain' });
      expect(validateTxtFile(txtFile, false)).toEqual({ isValid: true });

      const logFile = new File(['Log entry'], 'access.log', { type: 'text/plain' });
      expect(validateTxtFile(logFile, true)).toEqual({ isValid: true });
    });

    it('rejects unsupported file formats', () => {
      const pdfFile = new File(['%PDF'], 'test.pdf', { type: 'application/pdf' });
      const result = validateTxtFile(pdfFile, true);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('texte (.txt');
    });

    it('rejects files larger than 2MB', () => {
      const largeFile = new File([''], 'huge.txt', { type: 'text/plain' });
      Object.defineProperty(largeFile, 'size', { value: 3 * 1024 * 1024 });
      const result = validateTxtFile(largeFile, false);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('2 MB');
    });
  });

  describe('buildPdfFilename', () => {
    it('replaces txt extensions with pdf in upload mode', () => {
      const file = new File([''], 'notes.txt');
      expect(buildPdfFilename('upload', file, false)).toBe('notes.pdf');

      const logFile = new File([''], 'server.log');
      expect(buildPdfFilename('upload', logFile, false)).toBe('server.pdf');
    });

    it('returns localized filename in paste mode', () => {
      expect(buildPdfFilename('paste', undefined, true)).toBe('texte-converti.pdf');
      expect(buildPdfFilename('paste', undefined, false)).toBe('converted-text.pdf');
    });
  });

  describe('convertTxtToPdf API integration', () => {
    beforeEach(() => {
      vi.stubGlobal('fetch', vi.fn());
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('converts file via FormData in upload mode', async () => {
      const mockBlob = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
      const mockResponse = {
        ok: true,
        blob: vi.fn().mockResolvedValue(mockBlob),
      };
      (globalThis.fetch as any).mockResolvedValue(mockResponse);

      const file = new File(['Rapport de production 2026'], 'test.txt', {
        type: 'text/plain',
      });

      const resBlob = await convertTxtToPdf({
        mode: 'upload',
        file,
        options: {
          fontFamily: 'Courier',
          fontSize: 11,
          paperSize: 'A4',
          orientation: 'portrait',
        },
      });

      expect(resBlob).toBe(mockBlob);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/convert/txt-to-pdf'),
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        })
      );
    });

    it('converts pasted text via JSON body in paste mode', async () => {
      const mockBlob = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
      const mockResponse = {
        ok: true,
        blob: vi.fn().mockResolvedValue(mockBlob),
      };
      (globalThis.fetch as any).mockResolvedValue(mockResponse);

      const text = 'Note de réunion rapide.';
      const resBlob = await convertTxtToPdf({
        mode: 'paste',
        textInput: text,
        options: {
          fontFamily: 'Helvetica',
          fontSize: 12,
        },
      });

      expect(resBlob).toBe(mockBlob);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/convert/txt-to-pdf'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: expect.stringContaining(text),
        })
      );
    });

    it('throws descriptive error on API error response', async () => {
      const mockErrorResponse = {
        ok: false,
        status: 400,
        json: vi.fn().mockResolvedValue({ message: 'Empty text content' }),
      };
      (globalThis.fetch as any).mockResolvedValue(mockErrorResponse);

      await expect(
        convertTxtToPdf({
          mode: 'paste',
          textInput: '',
        })
      ).rejects.toThrow('Empty text content');
    });
  });

  describe('Download & Preview helpers', () => {
    it('triggers download with 1000ms revoke delay', () => {
      const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:http://localhost/test');
      const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
      const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');

      const blob = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
      triggerDownload(blob, 'result.pdf');

      expect(createObjectURLSpy).toHaveBeenCalledWith(blob);
      expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 1000);

      const callback = setTimeoutSpy.mock.calls.find((c) => c[1] === 1000)?.[0] as () => void;
      expect(callback).toBeDefined();
      callback();
      expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:http://localhost/test');
    });

    it('opens PDF preview in new window', () => {
      const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:http://localhost/preview');
      const windowOpenSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

      const blob = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
      openPdfPreview(blob);

      expect(createObjectURLSpy).toHaveBeenCalledWith(blob);
      expect(windowOpenSpy).toHaveBeenCalledWith('blob:http://localhost/preview', '_blank', 'noopener,noreferrer');
    });
  });
});
