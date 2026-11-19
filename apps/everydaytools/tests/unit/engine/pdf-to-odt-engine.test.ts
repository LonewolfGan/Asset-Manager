import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createPdfToOdtEngine,
  pdfToOdtEngine,
} from '@/engine/engines/pdf-to-odt-engine';
import * as logic from '@/lib/pdf-to-odt-logic';

describe('pdfToOdtEngine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes correct engine id and name', () => {
    expect(pdfToOdtEngine.id).toBe('pdf-to-odt');
    expect(pdfToOdtEngine.name).toBe('PDF to ODT');
  });

  it('executes conversion successfully and returns valid ToolResult', async () => {
    const mockBlob = new Blob(['odt payload'], {
      type: 'application/vnd.oasis.opendocument.text',
    });
    vi.spyOn(logic, 'convertPdfToOdt').mockResolvedValue({
      blob: mockBlob,
      filename: 'rapport.odt',
      sizeBefore: 100,
      sizeAfter: mockBlob.size,
    });

    const file = new File(['%PDF-1.4 dummy'], 'rapport.pdf', {
      type: 'application/pdf',
    });
    const progressCalls: any[] = [];

    const result = await pdfToOdtEngine.execute(file, {
      onProgress: (p) => progressCalls.push(p),
    });

    expect(result.data).toBe(mockBlob);
    expect(result.filename).toBe('rapport.odt');
    expect(result.mimeType).toBe('application/vnd.oasis.opendocument.text');
    expect(result.metadata.originalSize).toBe(file.size);
    expect(result.metadata.resultSize).toBe(mockBlob.size);
    expect(progressCalls.length).toBeGreaterThanOrEqual(4);
  });

  it('throws descriptive error if input file is invalid', async () => {
    const invalidFile = new File(['not pdf'], 'image.png', {
      type: 'image/png',
    });

    await expect(pdfToOdtEngine.execute(invalidFile)).rejects.toThrow(
      'Please select a valid PDF'
    );
  });

  it('honors AbortSignal and throws AbortError', async () => {
    const controller = new AbortController();
    controller.abort();

    const file = new File(['%PDF-1.4 dummy'], 'doc.pdf', {
      type: 'application/pdf',
    });

    await expect(
      pdfToOdtEngine.execute(file, { signal: controller.signal })
    ).rejects.toThrow('Operation aborted');
  });
});
