import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getSourceFormat,
  getTargetFormat,
  validatePdfFile,
  buildMarkdownFilename,
  convertPdfToMarkdown,
  downloadPdfToMarkdownResult,
  triggerDownload,
  cleanErrorMessage,
  type PdfToMarkdownResult,
} from '@/lib/pdf-to-markdown-logic';

describe('pdf-to-markdown-logic', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('Format descriptors', () => {
    it('returns valid source format metadata', () => {
      const sourceFr = getSourceFormat(true);
      expect(sourceFr.name).toBe('PDF');
      expect(sourceFr.extension).toBe('pdf');
      expect(sourceFr.icon).toBe('/icons/pdf.svg');
      expect(sourceFr.color).toBe('#EC1C24');
      expect(sourceFr.subLabel).toBe('Document Adobe Acrobat');

      const sourceEn = getSourceFormat(false);
      expect(sourceEn.subLabel).toBe('Adobe Acrobat Document');
    });

    it('returns valid target format metadata', () => {
      const targetFr = getTargetFormat(true);
      expect(targetFr.name).toBe('Markdown');
      expect(targetFr.extension).toBe('md');
      expect(targetFr.icon).toBe('/icons/markdown.svg');
      expect(targetFr.color).toBe('#0284C7');
      expect(targetFr.subLabel).toBe('Format CommonMark / GFM');

      const targetEn = getTargetFormat(false);
      expect(targetEn.subLabel).toBe('CommonMark / GFM');
    });
  });

  describe('buildMarkdownFilename', () => {
    it('replaces extension with .md and cleans invalid characters', () => {
      expect(buildMarkdownFilename('article.pdf')).toBe('article.md');
      expect(buildMarkdownFilename('DOCUMENT.PDF')).toBe('DOCUMENT.md');
      expect(buildMarkdownFilename('')).toBe('document.md');
      expect(buildMarkdownFilename('foo/bar:test*.pdf')).toBe('foobartest.md');
    });
  });

  describe('cleanErrorMessage', () => {
    it('sanitizes internal infrastructure leaks and provides localized fallback', () => {
      const err = new Error('Failure in /var/task/pymupdf4llm/engine.py processpool error');
      const sanitizedFr = cleanErrorMessage(err, true);
      expect(sanitizedFr).not.toContain('/var/task');
      expect(sanitizedFr).not.toContain('pymupdf4llm');
      expect(sanitizedFr).not.toContain('processpool');

      const corruptErr = new Error('corrupted stream data');
      expect(cleanErrorMessage(corruptErr, true)).toBe('Le document PDF est corrompu ou illisible.');
      expect(cleanErrorMessage(corruptErr, false)).toBe('The PDF document is invalid or corrupted.');
    });
  });

  describe('validatePdfFile', () => {
    it('accepts valid pdf files under 50MB', () => {
      const pdf = new File(['%PDF-1.5 content'], 'sample.pdf', {
        type: 'application/pdf',
      });
      expect(validatePdfFile(pdf, false)).toEqual({ isValid: true });

      const nameOnlyPdf = new File(['%PDF'], 'document.pdf', { type: '' });
      expect(validatePdfFile(nameOnlyPdf, true)).toEqual({ isValid: true });
    });

    it('rejects unsupported file formats', () => {
      const txt = new File(['hello'], 'document.txt', { type: 'text/plain' });
      const frRes = validatePdfFile(txt, true);
      expect(frRes.isValid).toBe(false);
      expect(frRes.errorTitle).toBe('Format non supporté');
      expect(frRes.errorDesc).toContain('PDF');

      const enRes = validatePdfFile(txt, false);
      expect(enRes.isValid).toBe(false);
      expect(enRes.errorTitle).toBe('Unsupported format');
    });

    it('rejects files larger than 50MB', () => {
      const huge = new File([''], 'huge.pdf', { type: 'application/pdf' });
      Object.defineProperty(huge, 'size', { value: 51 * 1024 * 1024 });

      const res = validatePdfFile(huge, true);
      expect(res.isValid).toBe(false);
      expect(res.errorTitle).toBe('Fichier trop volumineux');
      expect(res.errorDesc).toContain('50 Mo');
    });
  });

  describe('convertPdfToMarkdown', () => {
    it('extracts Markdown and constructs result object from text response', async () => {
      const mockFile = new File(['%PDF fake data'], 'report.pdf', {
        type: 'application/pdf',
      });

      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        headers: new Headers({
          'Content-Type': 'text/markdown; charset=utf-8',
          'X-Page-Count': '4',
        }),
        text: async () => '# Converted Markdown\n\n| Col 1 | Col 2 |\n| --- | --- |',
      } as Response);

      const result = await convertPdfToMarkdown(mockFile, { isFr: false });

      expect(result.filename).toBe('report.md');
      expect(result.textOutput).toContain('# Converted Markdown');
      expect(result.sizeBefore).toBe(mockFile.size);
      expect(result.sizeAfter).toBeGreaterThan(0);
      expect(result.blob).toBeInstanceOf(Blob);
      expect(result.metadata?.pageCount).toBe(4);
    });

    it('extracts Markdown from json response for backward compatibility', async () => {
      const mockFile = new File(['%PDF fake data'], 'report.pdf', {
        type: 'application/pdf',
      });

      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'Content-Type': 'application/json' }),
        json: async () => ({ markdown: '# JSON Markdown' }),
      } as Response);

      const result = await convertPdfToMarkdown(mockFile, { isFr: false });
      expect(result.filename).toBe('report.md');
      expect(result.textOutput).toBe('# JSON Markdown');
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
        convertPdfToMarkdown(mockFile, { isFr: true })
      ).rejects.toThrow('Le document PDF est protégé par un mot de passe.');
    });
  });

  describe('downloadPdfToMarkdownResult & triggerDownload', () => {
    it('creates download anchor and clicks it', () => {
      vi.useFakeTimers();
      const createObjectURLMock = vi.fn().mockReturnValue('blob:mock-url');
      const revokeObjectURLMock = vi.fn();
      globalThis.URL.createObjectURL = createObjectURLMock;
      globalThis.URL.revokeObjectURL = revokeObjectURLMock;

      const appendChildSpy = vi.spyOn(document.body, 'appendChild');
      const removeChildSpy = vi.spyOn(document.body, 'removeChild');

      const mockResult: PdfToMarkdownResult = {
        blob: new Blob(['# Hello'], { type: 'text/markdown' }),
        filename: 'test.md',
        sizeBefore: 100,
        sizeAfter: 7,
        textOutput: '# Hello',
      };

      const onAfterDownload = vi.fn();
      downloadPdfToMarkdownResult(mockResult, onAfterDownload);

      expect(createObjectURLMock).toHaveBeenCalledWith(mockResult.blob);
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
      vi.advanceTimersByTime(1500);
      expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:mock-url');
      expect(onAfterDownload).toHaveBeenCalled();
      vi.useRealTimers();
    });

    it('triggerDownload alias works identically', () => {
      expect(triggerDownload).toBe(downloadPdfToMarkdownResult);
    });
  });
});
