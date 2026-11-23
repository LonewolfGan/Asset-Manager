import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checksumEngine } from '@/engine/engines/checksum-engine';

describe('checksumEngine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('implements ToolEngineContract id and name correctly', () => {
    expect(checksumEngine.id).toBe('checksum');
    expect(checksumEngine.name).toBe('File Checksum');
  });

  it('computes all cryptographic checksums for a File and reports progress', async () => {
    const file = new File(['hello world'], 'hello.txt', { type: 'text/plain' });
    const progressList: number[] = [];

    const result = await checksumEngine.execute(file, {
      onProgress: (p) => progressList.push(p.percent),
    });

    expect(progressList).toContain(100);
    expect(result.data.hashes['SHA-256']).toBe('b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9');
    expect(result.data.hashes['MD5']).toBe('5eb63bbbe01eeed093cb22bb8f5acdc3');
    expect(result.data.hashes['SHA-1']).toBe('2aae6c35c94fcfb415dbe95f408b9ce91ee846ed');
    expect(result.data.filename).toBe('hello.txt');
    expect(result.data.size).toBe(11);
    expect(result.data.executionMode).toBe('client');
    expect(result.filename).toBe('hello.txt.checksums.txt');
    expect(result.mimeType).toBe('text/plain');
  });

  it('respects AbortSignal and throws when aborted', async () => {
    const controller = new AbortController();
    controller.abort();

    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    await expect(
      checksumEngine.execute(file, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('rejects empty file (0 bytes)', async () => {
    const emptyFile = new File([''], 'empty.txt', { type: 'text/plain' });
    await expect(checksumEngine.execute(emptyFile)).rejects.toThrow(/EMPTY_FILE/);
  });

  it('rejects file exceeding 500MB size limit', async () => {
    const bigFile = new File([''], 'big.iso', { type: 'application/octet-stream' });
    Object.defineProperty(bigFile, 'size', { value: 600 * 1024 * 1024 });

    await expect(checksumEngine.execute(bigFile)).rejects.toThrow(/PAYLOAD_TOO_LARGE/);
  });
});
