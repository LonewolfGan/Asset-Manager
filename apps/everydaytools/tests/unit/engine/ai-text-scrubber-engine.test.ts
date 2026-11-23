import { describe, it, expect, vi, beforeEach } from 'vitest';
import { aiTextScrubberEngine } from '@/engine/engines/ai-text-scrubber-engine';

describe('aiTextScrubberEngine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('implements ToolEngineContract id and name correctly', () => {
    expect(aiTextScrubberEngine.id).toBe('ai-text-scrubber');
    expect(aiTextScrubberEngine.name).toBe('AI Text Scrubber');
  });

  it('executes in-browser scrubbing on string input and reports progress', async () => {
    const raw = 'Hello\u200B world—this is a tapestry of ideas. In conclusion, done.';
    const progressCalls: number[] = [];

    const result = await aiTextScrubberEngine.execute(raw, {
      invisibles: true,
      emDashes: true,
      stylistic: true,
      symbols: true,
      whitespace: true,
      onProgress: (p) => progressCalls.push(p.percent),
    });

    expect(progressCalls).toContain(100);
    expect(result.data.cleanedText).not.toContain('\u200B');
    expect(result.data.cleanedText).not.toContain('—');
    expect(result.data.totalModified).toBeGreaterThan(0);
    expect(result.data.executionMode).toBe('client');
    expect(result.filename).toBe('scrubbed_text.txt');
    expect(result.mimeType).toBe('text/plain');
  });

  it('executes in-browser scrubbing on File input', async () => {
    const file = new File(['Some\u200D text with — dashes'], 'input.txt', { type: 'text/plain' });
    const result = await aiTextScrubberEngine.execute(file, {
      invisibles: true,
      emDashes: true,
    });

    expect(result.data.cleanedText).not.toContain('\u200D');
    expect(result.data.cleanedText).not.toContain('—');
    expect(result.filename).toBe('input_scrubbed.txt');
    expect(result.data.executionMode).toBe('client');
  });

  it('respects AbortSignal and throws when aborted', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      aiTextScrubberEngine.execute('Hello world', {
        signal: controller.signal,
      })
    ).rejects.toThrow();
  });

  it('falls back to client when server call fails in useServer mode', async () => {
    // Mock global fetch to fail
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network error'));

    const raw = 'Text with\uFEFF invisible';
    const result = await aiTextScrubberEngine.execute(raw, {
      useServer: true,
      invisibles: true,
    });

    expect(result.data.cleanedText).toBe('Text with invisible');
    expect(result.data.executionMode).toBe('client');
  });

  it('uses server route when useServer is true and fetch succeeds', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ cleaned: 'Cleaned by server', removedCount: 3 }),
    } as Response);

    const result = await aiTextScrubberEngine.execute('Text to clean', {
      useServer: true,
      invisibles: true,
      stylistic: true,
    });

    expect(result.data.cleanedText).toBe('Cleaned by server');
    expect(result.data.executionMode).toBe('server');
    expect(result.data.totalModified).toBe(3);
  });

  it('rejects text exceeding maximum character limit', async () => {
    const hugeText = 'a'.repeat(100_001);
    await expect(aiTextScrubberEngine.execute(hugeText)).rejects.toThrow(/PAYLOAD_TOO_LARGE/);
  });

  it('rejects file exceeding 5MB size limit', async () => {
    const hugeFile = new File([''], 'huge.txt', { type: 'text/plain' });
    Object.defineProperty(hugeFile, 'size', { value: 6 * 1024 * 1024 });
    await expect(aiTextScrubberEngine.execute(hugeFile)).rejects.toThrow(/PAYLOAD_TOO_LARGE/);
  });
});
