import { describe, it, expect, vi } from 'vitest';
import {
  passwordGeneratorEngine,
  type PasswordGeneratorEngineInput,
} from '@/engine/engines/password-generator-engine';

describe('passwordGeneratorEngine', () => {
  it('has valid metadata conforming to ToolEngineContract', () => {
    expect(passwordGeneratorEngine.id).toBe('password-generator');
    expect(passwordGeneratorEngine.name).toBe('Password Generator Engine');
    expect(passwordGeneratorEngine.description).toBeDefined();
  });

  it('generates a cryptographically strong random password with entropy and crack time', async () => {
    const input: PasswordGeneratorEngineInput = {
      mode: 'random',
      length: 20,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
    };

    const result = await passwordGeneratorEngine.execute(input);

    expect(result.data.password).toHaveLength(20);
    expect(result.data.entropyBits).toBeGreaterThan(90);
    expect(['strong', 'exceptional']).toContain(result.data.strengthLevel);
    expect(result.data.crackTime.offlineFast).toBeDefined();
    expect(result.filename).toBe('password-random-20.txt');
    expect(result.mimeType).toBe('text/plain;charset=utf-8');
  });

  it('generates a passphrase with words, separator and entropy', async () => {
    const input: PasswordGeneratorEngineInput = {
      mode: 'passphrase',
      wordCount: 5,
      separator: '-',
      capitalizeWords: true,
      includeNumberInPassphrase: true,
    };

    const result = await passwordGeneratorEngine.execute(input);

    expect(result.data.password.split('-').length).toBe(6); // 5 words + 1 number
    expect(result.data.entropyBits).toBeGreaterThan(50);
    expect(result.filename).toBe('passphrase-5-words.txt');
  });

  it('emits progressive execution stages via onProgress', async () => {
    const progressCalls: Array<{ percent: number; stage: string }> = [];

    await passwordGeneratorEngine.execute(
      { mode: 'random', length: 16 },
      {
        onProgress: (p) => progressCalls.push({ percent: p.percent, stage: p.stage }),
      }
    );

    expect(progressCalls.length).toBeGreaterThanOrEqual(4);
    expect(progressCalls[0].percent).toBe(10);
    expect(progressCalls[progressCalls.length - 1].percent).toBe(100);
  });

  it('honors cooperative cancellation via AbortSignal', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      passwordGeneratorEngine.execute({ mode: 'random', length: 16 }, { signal: controller.signal })
    ).rejects.toThrow();
  });

  it('validates input bounds and rejects invalid lengths', async () => {
    await expect(
      passwordGeneratorEngine.execute({ mode: 'random', length: 2 })
    ).rejects.toThrow();

    await expect(
      passwordGeneratorEngine.execute({ mode: 'random', length: 500 })
    ).rejects.toThrow();
  });

  it('rejects passphrases with invalid word counts', async () => {
    await expect(
      passwordGeneratorEngine.execute({ mode: 'passphrase', wordCount: 1 })
    ).rejects.toThrow();

    await expect(
      passwordGeneratorEngine.execute({ mode: 'passphrase', wordCount: 50 })
    ).rejects.toThrow();
  });
});
