import { describe, it, expect, vi } from 'vitest';
import {
  LoremIpsumEngine,
  loremIpsumEngine,
} from '../../../src/engine/engines/lorem-ipsum-engine';

describe('LoremIpsumEngine', () => {
  it('instantiates as a valid ToolEngineContract singleton', () => {
    expect(loremIpsumEngine).toBeInstanceOf(LoremIpsumEngine);
    expect(loremIpsumEngine.id).toBe('lorem-ipsum');
    expect(loremIpsumEngine.name).toBe('Lorem Ipsum Generator Engine');
  });

  it('generates classical Latin paragraphs with correct result metadata', async () => {
    const progressSpy = vi.fn();
    const result = await loremIpsumEngine.execute(
      {
        unit: 'paragraphs',
        count: 2,
        flavor: 'classic',
        format: 'plain',
        startWithClassic: true,
      },
      {
        isFr: true,
        onProgress: progressSpy,
      }
    );

    expect(result.data.blocks).toHaveLength(2);
    expect(result.data.fullText).toContain('Lorem ipsum dolor sit amet');
    expect(result.data.stats.words).toBeGreaterThan(10);
    expect(result.data.stats.lines).toBe(3);
    expect(result.filename).toBe('lorem-ipsum-classic-paragraphs.txt');
    expect(result.mimeType).toBe('text/plain;charset=utf-8');

    expect(progressSpy).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 10 })
    );
    expect(progressSpy).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 100 })
    );
  });

  it('generates HTML format with semantic tags and corresponding mimeType', async () => {
    const result = await loremIpsumEngine.execute({
      unit: 'sentences',
      count: 3,
      flavor: 'tech',
      format: 'html',
    });

    expect(result.data.fullText).toContain('<p>');
    expect(result.data.fullText).toContain('</p>');
    expect(result.filename).toBe('lorem-ipsum-tech-sentences.html');
    expect(result.mimeType).toBe('text/html;charset=utf-8');
  });

  it('generates Markdown format for lists with - bullet syntax', async () => {
    const result = await loremIpsumEngine.execute({
      unit: 'lists',
      count: 4,
      flavor: 'culinary',
      format: 'markdown',
    });

    expect(result.data.fullText).toContain('- ');
    expect(result.filename).toBe('lorem-ipsum-culinary-lists.md');
    expect(result.mimeType).toBe('text/markdown;charset=utf-8');
  });

  it('generates JSON format with application/json mimeType', async () => {
    const result = await loremIpsumEngine.execute({
      unit: 'words',
      count: 15,
      flavor: 'business',
      format: 'json',
    });

    const parsed = JSON.parse(result.data.fullText);
    expect(Array.isArray(parsed)).toBe(true);
    expect(result.filename).toBe('lorem-ipsum-business-words.json');
    expect(result.mimeType).toBe('application/json;charset=utf-8');
  });

  it('cooperatively aborts when AbortSignal is triggered', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      loremIpsumEngine.execute(
        { unit: 'paragraphs', count: 5 },
        { signal: controller.signal }
      )
    ).rejects.toThrow();
  });

  it('rejects invalid inputs with descriptive error message', async () => {
    await expect(
      loremIpsumEngine.execute(
        { count: -10 },
        { isFr: true }
      )
    ).rejects.toThrow();
  });
});
