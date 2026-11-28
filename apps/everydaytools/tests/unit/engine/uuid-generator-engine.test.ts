import { describe, it, expect, vi } from 'vitest';
import {
  UuidGeneratorEngine,
  uuidGeneratorEngine,
} from '@/engine/engines/uuid-generator-engine';
import { parseUuidInfo } from '@/lib/uuid-logic';

describe('UuidGeneratorEngine (TDD RED-GREEN Phase)', () => {
  it('implements ToolEngineContract with correct id, name and metadata', () => {
    expect(uuidGeneratorEngine.id).toBe('uuid-generator');
    expect(uuidGeneratorEngine.name).toBe('UUID / GUID Generator Engine');
    expect(uuidGeneratorEngine.description).toBeDefined();
    expect(typeof uuidGeneratorEngine.execute).toBe('function');
  });

  it('generates a default single RFC 4122 v4 UUID with standard format', async () => {
    const result = await uuidGeneratorEngine.execute();

    expect(result.data.count).toBe(1);
    expect(result.data.version).toBe('v4');
    expect(result.data.uuids).toHaveLength(1);

    const id = result.data.uuids[0];
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(result.filename).toBe('uuids-v4-1.txt');
    expect(result.mimeType).toBe('text/plain;charset=utf-8');
  });

  it('generates a valid RFC 9562 v7 time-ordered UUID with valid timestamp', async () => {
    const result = await uuidGeneratorEngine.execute({
      version: 'v7',
      count: 1,
    });

    expect(result.data.version).toBe('v7');
    const id = result.data.uuids[0];
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);

    const info = parseUuidInfo(id);
    expect(info.valid).toBe(true);
    expect(info.version).toBe(7);
    expect(info.timestamp?.getTime()).toBeGreaterThan(0);
  });

  it('generates Nil UUID with all zero digits', async () => {
    const result = await uuidGeneratorEngine.execute({
      version: 'nil',
      count: 3,
    });

    expect(result.data.version).toBe('nil');
    expect(result.data.uuids).toHaveLength(3);
    expect(result.data.uuids[0]).toBe('00000000-0000-0000-0000-000000000000');
    expect(result.data.uuids[1]).toBe('00000000-0000-0000-0000-000000000000');
  });

  it('generates a batch of distinct UUIDs up to requested count', async () => {
    const result = await uuidGeneratorEngine.execute({
      version: 'v4',
      count: 25,
    });

    expect(result.data.count).toBe(25);
    expect(result.data.uuids).toHaveLength(25);
    const unique = new Set(result.data.uuids);
    expect(unique.size).toBe(25);
    expect(result.data.formattedOutput.split('\n')).toHaveLength(25);
  });

  it('formats UUIDs cleanly with combinations of options', async () => {
    const result = await uuidGeneratorEngine.execute({
      version: 'v4',
      count: 1,
      hyphens: false,
      uppercase: true,
      enclosure: 'braces',
    });

    const formatted = result.data.uuids[0];
    expect(formatted).toMatch(/^\{[0-9A-F]{32}\}$/);
  });

  it('formats UUIDs with quotes enclosure', async () => {
    const result = await uuidGeneratorEngine.execute({
      version: 'v4',
      count: 1,
      enclosure: 'quotes',
    });

    const formatted = result.data.uuids[0];
    expect(formatted.startsWith('"')).toBe(true);
    expect(formatted.endsWith('"')).toBe(true);
  });

  it('emits non-blocking progress notifications across all execution stages', async () => {
    const onProgress = vi.fn();
    await uuidGeneratorEngine.execute(
      { version: 'v4', count: 5 },
      { onProgress }
    );

    expect(onProgress).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 10, stage: 'init' })
    );
    expect(onProgress).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 50, stage: 'generating' })
    );
    expect(onProgress).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 100, stage: 'complete' })
    );
  });

  it('respects pre-aborted AbortSignal', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      uuidGeneratorEngine.execute({ count: 10 }, { signal: controller.signal })
    ).rejects.toThrow('Operation was aborted');
  });

  it('rejects invalid inputs with clean localized error messages', async () => {
    await expect(
      uuidGeneratorEngine.execute({
        // @ts-expect-error test invalid version
        version: 'v99',
      })
    ).rejects.toThrow();

    await expect(
      uuidGeneratorEngine.execute({
        count: -5,
      })
    ).rejects.toThrow();

    await expect(
      uuidGeneratorEngine.execute({
        count: 50000,
      })
    ).rejects.toThrow();
  });
});
