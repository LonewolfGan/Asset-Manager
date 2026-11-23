import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { metadataCleanerEngine } from '@/engine/engines/metadata-cleaner-engine';
import * as logic from '@/lib/metadata-cleaner-logic';

describe('metadataCleanerEngine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('exposes metadata cleaner metadata conforming to ToolEngineContract', () => {
    expect(metadataCleanerEngine.id).toBe('metadata-cleaner');
    expect(metadataCleanerEngine.name).toBe('Metadata Cleaner Engine');
    expect(typeof metadataCleanerEngine.execute).toBe('function');
  });

  it('rejects invalid or oversized files immediately without network request', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const largeFile = new File([''], 'too-large.pdf', { type: 'application/pdf' });
    Object.defineProperty(largeFile, 'size', { value: 60 * 1024 * 1024 });

    await expect(metadataCleanerEngine.execute(largeFile, { isFr: true })).rejects.toThrow(
      /50 Mo/
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('executes server POST /metadata/clean when available and returns cleaned tool result', async () => {
    const mockFile = new File(['mock-image-data'], 'photo.jpg', { type: 'image/jpeg' });
    const progressSpy = vi.fn();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'image/jpeg' }),
      blob: async () => new Blob(['cleaned-server-bytes'], { type: 'image/jpeg' }),
    } as unknown as Response);

    const result = await metadataCleanerEngine.execute(mockFile, {
      isFr: false,
      onProgress: progressSpy,
    });

    expect(fetchSpy).toHaveBeenCalled();
    const [callUrl, callOptions] = fetchSpy.mock.calls[0];
    expect(String(callUrl)).toContain('/metadata/clean');
    expect(callOptions?.method).toBe('POST');
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('anonymized_photo.jpg');
    expect(result.data.type).toBe('image/jpeg');
    expect(progressSpy).toHaveBeenCalledWith(expect.objectContaining({ percent: 100 }));
  });

  it('falls back to client-side cleaning if server returns 500 error', async () => {
    const mockFile = new File(['mock-pdf-data'], 'doc.pdf', { type: 'application/pdf' });
    const clientPdfSpy = vi.spyOn(logic, 'cleanPdfMetadata').mockResolvedValueOnce(
      new Blob(['client-cleaned-pdf'], { type: 'application/pdf' })
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Internal Server Error' }),
    } as unknown as Response);

    const result = await metadataCleanerEngine.execute(mockFile, { isFr: true });

    expect(clientPdfSpy).toHaveBeenCalledWith(mockFile);
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('anonymized_doc.pdf');
    expect(result.data.type).toBe('application/pdf');
  });

  it('falls back to client-side cleaning when network throws', async () => {
    const mockFile = new File(['mock-image-data'], 'avatar.png', { type: 'image/png' });
    const clientImageSpy = vi.spyOn(logic, 'cleanImageMetadata').mockResolvedValueOnce(
      new Blob(['client-cleaned-png'], { type: 'image/png' })
    );

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const result = await metadataCleanerEngine.execute(mockFile, { isFr: false });

    expect(clientImageSpy).toHaveBeenCalledWith(mockFile, false);
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('anonymized_avatar.png');
    expect(result.data.type).toBe('image/png');
  });

  it('bypasses server when forceClient is set to true', async () => {
    const mockFile = new File(['mock-image-data'], 'vacation.jpg', { type: 'image/jpeg' });
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const clientImageSpy = vi.spyOn(logic, 'cleanImageMetadata').mockResolvedValueOnce(
      new Blob(['client-cleaned-jpg'], { type: 'image/jpeg' })
    );

    const result = await metadataCleanerEngine.execute(mockFile, {
      isFr: true,
      forceClient: true,
    });

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(clientImageSpy).toHaveBeenCalledWith(mockFile, true);
    expect(result.data).toBeInstanceOf(Blob);
    expect(result.filename).toBe('anonymized_vacation.jpg');
  });

  it('normalizes TIFF filename to .jpg when client fallback produces image/jpeg', async () => {
    const mockTiff = new File(['mock-tiff-bytes'], 'scan.tiff', { type: 'image/tiff' });
    vi.spyOn(logic, 'cleanImageMetadata').mockResolvedValueOnce(
      new Blob(['jpeg-bytes'], { type: 'image/jpeg' })
    );

    const result = await metadataCleanerEngine.execute(mockTiff, {
      forceClient: true,
      isFr: true,
    });

    expect(result.filename).toBe('anonymized_scan.jpg');
    expect(result.mimeType).toBe('image/jpeg');
  });

  it('aborts when signal is already aborted', async () => {
    const mockFile = new File(['data'], 'test.png', { type: 'image/png' });
    const controller = new AbortController();
    controller.abort();

    await expect(
      metadataCleanerEngine.execute(mockFile, { signal: controller.signal })
    ).rejects.toThrow();
  });
});
