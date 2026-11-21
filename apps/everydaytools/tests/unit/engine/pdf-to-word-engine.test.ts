import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  pdfToWordEngine,
  createPdfToWordEngine,
} from '@/engine/engines/pdf-to-word-engine';
import * as pdfToWordLogic from '@/lib/pdf-to-word-logic';

describe('pdf-to-word-engine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes a valid default engine with proper identifier', () => {
    expect(pdfToWordEngine.id).toBe('pdf-to-word');
    expect(pdfToWordEngine.name).toBe('PDF to Word Engine');
  });

  it('executes conversion and triggers progress stages', async () => {
    const mockBlob = new Blob(['mock-docx-data'], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    vi.spyOn(pdfToWordLogic, 'convertPdfToWord').mockResolvedValueOnce({
      blob: mockBlob,
      filename: 'report.docx',
      sizeBefore: 100,
      sizeAfter: 200,
      pageCount: 2,
    });

    const progressReports: number[] = [];
    const engine = createPdfToWordEngine();

    const file = new File(['%PDF-1.4 content'], 'report.pdf', {
      type: 'application/pdf',
    });

    const result = await engine.execute(file, {
      onProgress: (p) => progressReports.push(p.percent),
      isFr: false,
    });

    expect(result.data).toBe(mockBlob);
    expect(result.filename).toBe('report.docx');
    expect(result.mimeType).toBe(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    expect(progressReports).toEqual([20, 50, 85, 100]);
  });

  it('honors custom baseName in options', async () => {
    const mockBlob = new Blob(['mock-docx-data'], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    vi.spyOn(pdfToWordLogic, 'convertPdfToWord').mockResolvedValueOnce({
      blob: mockBlob,
      filename: 'report.docx',
      sizeBefore: 100,
      sizeAfter: 200,
      pageCount: 2,
    });

    const engine = createPdfToWordEngine();
    const file = new File(['%PDF-1.4 content'], 'report.pdf', {
      type: 'application/pdf',
    });

    const result = await engine.execute(file, {
      baseName: 'custom-export.docx',
      isFr: true,
    });

    expect(result.filename).toBe('custom-export.docx');
  });

  it('rejects invalid file immediately', async () => {
    const engine = createPdfToWordEngine();
    const file = new File(['txt'], 'report.txt', { type: 'text/plain' });

    await expect(engine.execute(file)).rejects.toThrow(/Veuillez|Please|format/i);
  });

  it('aborts execution when signal is already aborted', async () => {
    const engine = createPdfToWordEngine();
    const file = new File(['%PDF-1.4 content'], 'report.pdf', {
      type: 'application/pdf',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(engine.execute(file, { signal: controller.signal })).rejects.toThrow(
      /aborted/i
    );
  });
});
