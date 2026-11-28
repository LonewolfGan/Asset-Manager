import { describe, it, expect, vi } from 'vitest';
import { urlEncoderEngine } from '@/engine/engines/url-encoder-engine';
import { MAX_URL_FILE_BYTES } from '@/lib/url-logic';

describe('UrlEncoderEngine (ToolEngineContract)', () => {
  it('has correct engine identification', () => {
    expect(urlEncoderEngine.id).toBe('url-encoder');
    expect(urlEncoderEngine.name).toContain('URL');
  });

  it('encodes component URL with progress reporting', async () => {
    const onProgress = vi.fn();
    const result = await urlEncoderEngine.execute(
      { type: 'text', text: 'name=Alice & Bob?key=100%' },
      { mode: 'encode', encodeMode: 'component', isFr: true, onProgress }
    );

    expect(result.data.output).toBe('name%3DAlice%20%26%20Bob%3Fkey%3D100%25');
    expect(result.filename).toBe('encoded-url.txt');
    expect(result.originalSize).toBeGreaterThan(0);
    expect(result.resultSize).toBeGreaterThan(0);

    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 10 }));
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 40 }));
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 80 }));
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 100 }));
  });

  it('encodes in full and form modes', async () => {
    const fullRes = await urlEncoderEngine.execute(
      { type: 'text', text: 'https://example.com/path with spaces' },
      { mode: 'encode', encodeMode: 'full' }
    );
    expect(fullRes.data.output).toBe('https://example.com/path%20with%20spaces');

    const formRes = await urlEncoderEngine.execute(
      { type: 'text', text: 'query=hello world' },
      { mode: 'encode', encodeMode: 'form' }
    );
    expect(formRes.data.output).toBe('query%3Dhello+world');
  });

  it('decodes percent-encoded text to original URL string', async () => {
    const result = await urlEncoderEngine.execute(
      { type: 'text', text: 'https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dtest%20term' },
      { mode: 'decode' }
    );

    expect(result.data.output).toBe('https://example.com/search?q=test term');
    expect(result.filename).toBe('decoded-url.txt');
    expect(result.mimeType).toBe('text/plain;charset=utf-8');
  });

  it('parses URL query inspection and parameters', async () => {
    const result = await urlEncoderEngine.execute(
      { type: 'text', text: 'https://example.com/items?category=books&page=1&sort=asc' },
      { mode: 'encode' }
    );

    expect(result.data.urlInspection.isValid).toBe(true);
    expect(result.data.urlInspection.params).toHaveLength(3);
    expect(result.data.urlInspection.params[0]).toEqual({ key: 'category', value: 'books' });
  });

  it('processes file input and reads content', async () => {
    const mockFile = new File(['https://example.com/page?ref=home'], 'urls.txt', {
      type: 'text/plain',
    });

    const result = await urlEncoderEngine.execute(
      { type: 'file', file: mockFile },
      { mode: 'encode', encodeMode: 'component' }
    );

    expect(result.data.output).toBe('https%3A%2F%2Fexample.com%2Fpage%3Fref%3Dhome');
    expect(result.originalSize).toBe(mockFile.size);
  });

  it('throws on empty file or file exceeding 50MB ceiling', async () => {
    const emptyFile = new File([], 'empty.txt', { type: 'text/plain' });
    await expect(
      urlEncoderEngine.execute({ type: 'file', file: emptyFile }, { mode: 'encode' })
    ).rejects.toThrow();

    const hugeFile = {
      name: 'huge.txt',
      size: MAX_URL_FILE_BYTES + 10,
      type: 'text/plain',
    } as unknown as File;
    await expect(
      urlEncoderEngine.execute({ type: 'file', file: hugeFile }, { mode: 'encode' })
    ).rejects.toThrow();
  });

  it('respects AbortSignal cancellation', async () => {
    const ac = new AbortController();
    ac.abort();

    await expect(
      urlEncoderEngine.execute(
        { type: 'text', text: 'test' },
        { mode: 'encode', signal: ac.signal }
      )
    ).rejects.toThrow('Operation was aborted');
  });
});
