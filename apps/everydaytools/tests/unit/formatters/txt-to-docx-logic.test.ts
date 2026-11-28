import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  getSourceFormat,
  getTargetFormat,
  validateTxtFile,
  buildDocxFilename,
  convertTxtToDocx,
  convertTxtToDocxClientFallback,
  triggerDownload,
} from '@/lib/txt-to-docx-logic';

describe('txt-to-docx-logic (TDD High-Fidelity API & Client Fallback)', () => {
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
      expect(target.name).toBe('Word');
      expect(target.extension).toBe('docx');
      expect(target.subLabel).toBe('Microsoft Word');
    });
  });

  describe('validateTxtFile', () => {
    it('accepts valid txt and log files under 2MB', () => {
      const txtFile = new File(['Some notes'], 'notes.txt', { type: 'text/plain' });
      expect(validateTxtFile(txtFile, false)).toEqual({ isValid: true });

      const logFile = new File(['Access log'], 'access.log', { type: 'text/plain' });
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
      const resultEn = validateTxtFile(largeFile, false);
      expect(resultEn.isValid).toBe(false);
      expect(resultEn.error).toContain('2 MB');

      const resultFr = validateTxtFile(largeFile, true);
      expect(resultFr.isValid).toBe(false);
      expect(resultFr.error).toContain('2 Mo');
    });
  });

  describe('buildDocxFilename', () => {
    it('replaces txt extensions with docx in upload mode', () => {
      const file = new File([''], 'notes.txt');
      expect(buildDocxFilename('upload', file, false)).toBe('notes.docx');

      const logFile = new File([''], 'server.log');
      expect(buildDocxFilename('upload', logFile, false)).toBe('server.docx');
    });

    it('returns localized filename in paste mode', () => {
      expect(buildDocxFilename('paste', undefined, true)).toBe('texte-converti.docx');
      expect(buildDocxFilename('paste', undefined, false)).toBe('converted-text.docx');
    });
  });

  describe('convertTxtToDocx API integration', () => {
    beforeEach(() => {
      vi.stubGlobal('fetch', vi.fn());
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('converts file via FormData in upload mode', async () => {
      const mockBlob = new Blob(['PK mock docx'], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const mockResponse = {
        ok: true,
        blob: vi.fn().mockResolvedValue(mockBlob),
      };
      (globalThis.fetch as any).mockResolvedValue(mockResponse);

      const file = new File(['Notes de synthèse 2026'], 'test.txt', {
        type: 'text/plain',
      });

      const resBlob = await convertTxtToDocx({
        mode: 'upload',
        file,
        options: {
          fontFamily: 'Calibri',
          fontSize: 11,
          lineSpacing: '1.15',
          margin: 'normal',
        },
      });

      expect(resBlob).toBe(mockBlob);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/convert/txt-to-docx'),
        expect.objectContaining({
          method: 'POST',
          body: expect.any(FormData),
        })
      );
    });

    it('converts pasted text via JSON body in paste mode', async () => {
      const mockBlob = new Blob(['PK mock docx'], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const mockResponse = {
        ok: true,
        blob: vi.fn().mockResolvedValue(mockBlob),
      };
      (globalThis.fetch as any).mockResolvedValue(mockResponse);

      const text = 'Compte-rendu de réunion.';
      const resBlob = await convertTxtToDocx({
        mode: 'paste',
        textInput: text,
        options: {
          fontFamily: 'Arial',
          fontSize: 12,
        },
      });

      expect(resBlob).toBe(mockBlob);
      expect(globalThis.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/convert/txt-to-docx'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: expect.stringContaining(text),
        })
      );
    });

    it('falls back to client generation if backend fetch fails', async () => {
      (globalThis.fetch as any).mockRejectedValue(new Error('Network error'));

      const resBlob = await convertTxtToDocx({
        mode: 'paste',
        textInput: 'Contenu en repli client.',
        options: {
          fontFamily: 'Calibri',
          lineNumbers: true,
        },
      });

      expect(resBlob).toBeInstanceOf(Blob);
      expect(resBlob.size).toBeGreaterThan(100);
    });
  });

  describe('triggerDownload', () => {
    it('creates anchor and schedules URL.revokeObjectURL cleanup after 1000ms', () => {
      vi.useFakeTimers();
      const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test-url');
      const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
      const clickSpy = vi.fn();

      const origCreateElement = document.createElement.bind(document);
      vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
        const el = origCreateElement(tagName);
        if (tagName === 'a') {
          el.click = clickSpy;
        }
        return el;
      });

      const blob = new Blob(['sample docx content']);
      triggerDownload(blob, 'export.docx');

      expect(createObjectURLSpy).toHaveBeenCalledWith(blob);
      expect(clickSpy).toHaveBeenCalled();
      expect(revokeObjectURLSpy).not.toHaveBeenCalled();

      vi.advanceTimersByTime(1000);
      expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:test-url');

      vi.useRealTimers();
      vi.restoreAllMocks();
    });
  });
});
