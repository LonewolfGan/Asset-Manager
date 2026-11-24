import { describe, it, expect } from 'vitest';
import {
  RegexTesterEngine,
  regexTesterEngine,
  validateRegexTesterInput,
} from '@/engine/engines/regex-tester-engine';

describe('RegexTesterEngine', () => {
  it('instantiates with proper id, name, and description', () => {
    expect(regexTesterEngine.id).toBe('regex-tester');
    expect(regexTesterEngine.name).toBeTruthy();
    expect(regexTesterEngine.description).toBeTruthy();
  });

  it('validates valid regex patterns', () => {
    const result = validateRegexTesterInput({
      pattern: '[a-z]+',
      flags: 'g',
    });
    expect(result.isValid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('detects invalid regex syntax in validation', () => {
    const result = validateRegexTesterInput({
      pattern: '[a-z',
      flags: 'g',
    }, true);
    expect(result.isValid).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('evaluates matches and returns structured result data', async () => {
    const engine = new RegexTesterEngine();
    const result = await engine.execute({
      pattern: '\\d+',
      flags: 'g',
      testString: 'Item 42 and 108',
      replaceWith: '#',
    });

    expect(result.data.evaluation.isValid).toBe(true);
    expect(result.data.evaluation.matches).toHaveLength(2);
    expect(result.data.evaluation.matches[0].value).toBe('42');
    expect(result.data.evaluation.matches[1].value).toBe('108');
    expect(result.data.evaluation.replacedText).toBe('Item # and #');
    expect(result.data.highlightedChunks.length).toBeGreaterThan(0);
    expect(result.data.executionTimeMs).toBeGreaterThanOrEqual(0);
  });

  it('supports capture groups (numbered and named)', async () => {
    const engine = new RegexTesterEngine();
    const result = await engine.execute({
      pattern: '(?<word>[a-z]+):(?<num>\\d+)',
      flags: 'gi',
      testString: 'test:123',
    });

    expect(result.data.evaluation.matches).toHaveLength(1);
    const match = result.data.evaluation.matches[0];
    expect(match.groups.some((g) => g.name === 'word' && g.value === 'test')).toBe(true);
    expect(match.groups.some((g) => g.name === 'num' && g.value === '123')).toBe(true);
  });

  it('handles empty pattern gracefully', async () => {
    const engine = new RegexTesterEngine();
    const result = await engine.execute({
      pattern: '',
      flags: 'g',
      testString: 'Hello world',
    });

    expect(result.data.evaluation.isValid).toBe(true);
    expect(result.data.evaluation.matches).toHaveLength(0);
    expect(result.data.evaluation.replacedText).toBe('Hello world');
  });

  it('handles abort signal properly', async () => {
    const controller = new AbortController();
    controller.abort();
    const engine = new RegexTesterEngine();

    await expect(
      engine.execute(
        { pattern: '\\d+', flags: 'g', testString: '123' },
        { signal: controller.signal }
      )
    ).rejects.toThrow('Operation was aborted');
  });
});
