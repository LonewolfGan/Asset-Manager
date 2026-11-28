import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRtfToPdfEngine, rtfToPdfEngine } from '@/engine/engines/rtf-to-pdf-engine';

describe('rtfToPdfEngine [TDD-Lock ECC]', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes contract compliant identifier and label', () => {
    expect(rtfToPdfEngine.id).toBe('rtf-to-pdf');
    expect(rtfToPdfEngine.name).toBe('RTF to PDF');
  });

  it('converts an RTF file and invokes onProgress callback', async () => {
    const mockFile = new File(['{\\rtf1\\ansi\\deff0 Hello World}'], 'document.rtf', {
      type: 'application/rtf',
    });
    const mockPdfBlob = new Blob(['%PDF-1.4 mock pdf content'], { type: 'application/pdf' });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockPdfBlob,
    } as Response);

    const progressCalls: Array<{ percent: number; stage: string }> = [];

    const result = await rtfToPdfEngine.execute(mockFile, {
      pdfa: false,
      onProgress: (p) => progressCalls.push({ percent: p.percent, stage: p.stage }),
    });

    expect(result.data).toBe(mockPdfBlob);
    expect(result.filename).toBe('document.pdf');
    expect(result.mimeType).toBe('application/pdf');
    expect(result.metadata?.originalSize).toBe(mockFile.size);
    expect(result.metadata?.resultSize).toBe(mockPdfBlob.size);
    expect(progressCalls.length).toBeGreaterThanOrEqual(3);
  });

  it('honors AbortSignal when cancelled early', async () => {
    const mockFile = new File(['{\\rtf1 test}'], 'test.rtf', {
      type: 'application/rtf',
    });
    const controller = new AbortController();
    controller.abort();

    await expect(
      rtfToPdfEngine.execute(mockFile, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects oversized files exceeding 50MB', async () => {
    const oversized = new File([''], 'huge.rtf', {
      type: 'application/rtf',
    });
    Object.defineProperty(oversized, 'size', { value: 55 * 1024 * 1024 });

    await expect(rtfToPdfEngine.execute(oversized)).rejects.toThrow();
  });

  it('supports custom baseName in options', async () => {
    const mockFile = new File(['{\\rtf1 test}'], 'my_file.rtf', {
      type: 'application/rtf',
    });
    const mockPdfBlob = new Blob(['%PDF-1.4 test'], { type: 'application/pdf' });

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => mockPdfBlob,
    } as Response);

    const result = await rtfToPdfEngine.execute(mockFile, {
      baseName: 'custom_output.pdf',
    });

    expect(result.filename).toBe('custom_output.pdf');
  });
});
