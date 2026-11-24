import { describe, it, expect, vi } from 'vitest';
import {
  HashGeneratorEngine,
  hashGeneratorEngine,
} from '@/engine/engines/hash-generator-engine';

describe('HashGeneratorEngine (TDD RED-GREEN Phase)', () => {
  it('implements ToolEngineContract with correct id, name and metadata', () => {
    expect(hashGeneratorEngine.id).toBe('hash-generator');
    expect(hashGeneratorEngine.name).toBe('Cryptographic Hash Generator Engine');
    expect(hashGeneratorEngine.description).toBeDefined();
    expect(typeof hashGeneratorEngine.execute).toBe('function');
  });

  it('computes all standard hashes for text accurately (hello)', async () => {
    const result = await hashGeneratorEngine.execute({
      inputMode: 'text',
      text: 'hello',
    });

    expect(result.data.hashes.MD5).toBe('5d41402abc4b2a76b9719d911017c592');
    expect(result.data.hashes['SHA-1']).toBe('aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d');
    expect(result.data.hashes['SHA-256']).toBe(
      '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824'
    );
    expect(result.data.hashes['SHA-384']).toBeDefined();
    expect(result.data.hashes['SHA-512']).toBeDefined();
    expect(result.data.isHmac).toBe(false);
    expect(result.filename).toBe('checksums.txt');
    expect(result.mimeType).toBe('text/plain;charset=utf-8');
  });

  it('formats hashes in uppercase when requested', async () => {
    const result = await hashGeneratorEngine.execute({
      inputMode: 'text',
      text: 'hello',
      uppercase: true,
    });

    expect(result.data.hashes.MD5).toBe('5D41402ABC4B2A76B9719D911017C592');
    expect(result.data.hashes['SHA-256']).toBe(
      '2CF24DBA5FB0A30E26E83B2AC5B9E29E1B161E5C1FA7425E73043362938B9824'
    );
  });

  it('computes HMAC signatures when HMAC mode and secret are provided', async () => {
    const result = await hashGeneratorEngine.execute({
      inputMode: 'text',
      text: 'message',
      enableHmac: true,
      hmacSecret: 'secret',
    });

    expect(result.data.isHmac).toBe(true);
    expect(result.data.hashes['SHA-256']).toBeDefined();
    expect(result.data.hashes['SHA-256'].length).toBe(64);
  });

  it('computes binary file buffer hashes with custom filename', async () => {
    const encoder = new TextEncoder();
    const buffer = encoder.encode('EverydayTools binary test content').buffer;

    const result = await hashGeneratorEngine.execute({
      inputMode: 'file',
      fileBuffer: buffer,
      fileName: 'archive.tar.gz',
    });

    expect(result.data.hashes['SHA-256']).toBeDefined();
    expect(result.filename).toBe('archive.tar.gz.checksums.txt');
  });

  it('verifies expected hash match against calculated set', async () => {
    const result = await hashGeneratorEngine.execute({
      inputMode: 'text',
      text: 'hello',
      compareHash: '5d41402abc4b2a76b9719d911017c592',
    });

    expect(result.data.isMatched).toBe(true);
    expect(result.data.matchedAlgorithm).toBe('MD5');
  });

  it('emits non-blocking progress notifications across all execution stages', async () => {
    const onProgress = vi.fn();
    await hashGeneratorEngine.execute(
      { inputMode: 'text', text: 'test' },
      { onProgress }
    );

    expect(onProgress).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 10, stage: 'init' })
    );
    expect(onProgress).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 50, stage: 'hashing' })
    );
    expect(onProgress).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 100, stage: 'complete' })
    );
  });

  it('respects pre-aborted AbortSignal', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      hashGeneratorEngine.execute(
        { inputMode: 'text', text: 'test' },
        { signal: controller.signal }
      )
    ).rejects.toThrow('Operation was aborted');
  });

  it('rejects invalid inputs with clean localized error messages', async () => {
    await expect(
      hashGeneratorEngine.execute({
        inputMode: 'file',
        fileBuffer: null,
      })
    ).rejects.toThrow();

    await expect(
      hashGeneratorEngine.execute({
        inputMode: 'text',
        text: 'test',
        enableHmac: true,
        hmacSecret: '',
      })
    ).rejects.toThrow();
  });
});
