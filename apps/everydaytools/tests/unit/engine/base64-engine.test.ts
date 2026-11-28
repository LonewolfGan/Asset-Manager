import { describe, it, expect, vi } from 'vitest';
import { base64Engine } from '@/engine/engines/base64-engine';
import { MAX_BASE64_FILE_BYTES } from '@/lib/base64-logic';

describe('Base64Engine (ToolEngineContract)', () => {
  it('has correct engine identification', () => {
    expect(base64Engine.id).toBe('base64');
    expect(base64Engine.name).toContain('Base64');
  });

  it('encodes UTF-8 text with progress reporting', async () => {
    const onProgress = vi.fn();
    const result = await base64Engine.execute(
      { type: 'text', text: 'Bonjour le monde 🚀' },
      { mode: 'encode', isFr: true, onProgress }
    );

    expect(result.data.output).toBe('Qm9uam91ciBsZSBtb25kZSDwn5qA');
    expect(result.filename).toBe('encoded-base64.txt');
    expect(result.originalSize).toBeGreaterThan(0);
    expect(result.resultSize).toBeGreaterThan(0);

    // Verify progress checkpoints
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 10 }));
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 40 }));
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 85 }));
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 100 }));
  });

  it('decodes Base64 text to original UTF-8', async () => {
    const result = await base64Engine.execute(
      { type: 'text', text: 'Qm9uam91ciBsZSBtb25kZSDwn5qA' },
      { mode: 'decode', isFr: false }
    );

    expect(result.data.output).toBe('Bonjour le monde 🚀');
    expect(result.filename).toBe('decoded-text.txt');
    expect(result.mimeType).toBe('text/plain;charset=utf-8');
  });

  it('applies URL-safe and padding options during text encoding', async () => {
    const text = '>>> ??? &&& *** +++ ///';
    const result = await base64Engine.execute(
      { type: 'text', text },
      { mode: 'encode', urlSafe: true, stripPadding: true }
    );

    expect(result.data.output).not.toContain('+');
    expect(result.data.output).not.toContain('/');
    expect(result.data.output).not.toContain('=');

    // Decode back
    const decoded = await base64Engine.execute(
      { type: 'text', text: result.data.output },
      { mode: 'decode' }
    );
    expect(decoded.data.output).toBe(text);
  });

  it('applies dataUriPrefix and chunkSize during text encoding', async () => {
    const result = await base64Engine.execute(
      { type: 'text', text: 'Short line of text' },
      { mode: 'encode', dataUriPrefix: true }
    );
    expect(result.data.output.startsWith('data:text/plain;charset=utf-8;base64,')).toBe(true);

    const chunkResult = await base64Engine.execute(
      { type: 'text', text: 'A long string to be chunked into multiple lines' },
      { mode: 'encode', chunkSize: 64 }
    );
    expect(chunkResult.data.output).toBeDefined();
  });

  it('encodes binary file input and returns file metadata', async () => {
    const mockFile = new File(['binary-payload-data'], 'sample.bin', {
      type: 'application/octet-stream',
    });

    const result = await base64Engine.execute(
      { type: 'file', file: mockFile },
      { mode: 'encode' }
    );

    expect(result.data.fileInfo?.name).toBe('sample.bin');
    expect(result.data.fileInfo?.size).toBe(mockFile.size);
    expect(result.filename).toBe('sample.bin.b64.txt');
    expect(result.data.output).toBeDefined();
  });

  it('detects binary image format and sets appropriate filename and MIME type', async () => {
    const pngDataUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const result = await base64Engine.execute(
      { type: 'text', text: pngDataUri },
      { mode: 'decode' }
    );

    expect(result.data.detectedBinary?.isImage).toBe(true);
    expect(result.data.detectedBinary?.mimeType).toBe('image/png');
    expect(result.filename).toBe('decoded-file.png');
    expect(result.mimeType).toBe('image/png');
  });

  it('throws when file is empty or exceeds boundary', async () => {
    const emptyFile = new File([], 'empty.txt', { type: 'text/plain' });
    await expect(
      base64Engine.execute({ type: 'file', file: emptyFile }, { mode: 'encode' })
    ).rejects.toThrow();

    const hugeFile = {
      name: 'large.iso',
      size: MAX_BASE64_FILE_BYTES + 100,
      type: 'application/octet-stream',
    } as unknown as File;
    await expect(
      base64Engine.execute({ type: 'file', file: hugeFile }, { mode: 'encode' })
    ).rejects.toThrow();
  });

  it('respects AbortSignal cancellation', async () => {
    const ac = new AbortController();
    ac.abort();

    await expect(
      base64Engine.execute(
        { type: 'text', text: 'test abort' },
        { mode: 'encode', signal: ac.signal }
      )
    ).rejects.toThrow('Operation was aborted');
  });
});
