import { describe, it, expect } from 'vitest';
import {
  JsonFormatterEngine,
  jsonFormatterEngine,
  validateJsonFormatterInput,
} from '@/engine/engines/json-formatter-engine';

describe('JsonFormatterEngine', () => {
  it('instantiates with proper id, name, and description', () => {
    expect(jsonFormatterEngine.id).toBe('json-formatter');
    expect(jsonFormatterEngine.name).toBeTruthy();
    expect(jsonFormatterEngine.description).toBeTruthy();
  });

  it('validates input correctly', () => {
    const invalid = validateJsonFormatterInput(null as any, true);
    expect(invalid.isValid).toBe(false);

    const valid = validateJsonFormatterInput({ text: '{"a": 1}' });
    expect(valid.isValid).toBe(true);
  });

  it('formats JSON with custom indent', async () => {
    const engine = new JsonFormatterEngine();
    const result = await engine.execute({
      text: '{"b":1,"a":2}',
      mode: 'format',
      indentSize: 4,
    });

    expect(result.data.isValid).toBe(true);
    expect(result.data.output).toContain('    "b": 1');
  });

  it('minifies JSON to a single line', async () => {
    const engine = new JsonFormatterEngine();
    const result = await engine.execute({
      text: '{\n  "b": 1,\n  "a": 2\n}',
      mode: 'minify',
    });

    expect(result.data.isValid).toBe(true);
    expect(result.data.output).toBe('{"b":1,"a":2}');
    expect(result.data.output).not.toContain('\n');
  });

  it('recursively sorts keys alphabetically', async () => {
    const engine = new JsonFormatterEngine();
    const result = await engine.execute({
      text: '{"z": 1, "a": {"y": 2, "b": 3}}',
      mode: 'sort',
      indentSize: 2,
    });

    expect(result.data.isValid).toBe(true);
    const keys = Object.keys(JSON.parse(result.data.output));
    expect(keys[0]).toBe('a');
    expect(keys[1]).toBe('z');
  });

  it('converts JSON to YAML when mode is yaml', async () => {
    const engine = new JsonFormatterEngine();
    const result = await engine.execute({
      text: '{"name": "EverydayTools", "version": 2}',
      mode: 'yaml',
    });

    expect(result.data.isValid).toBe(true);
    expect(result.data.output).toContain('name: EverydayTools');
    expect(result.data.output).toContain('version: 2');
    expect(result.mimeType).toBe('text/yaml');
  });

  it('repairs malformed JSON (unquoted keys, trailing comma)', async () => {
    const engine = new JsonFormatterEngine();
    const malformed = '{ name: "Alice", age: 30, }';
    const result = await engine.execute({
      text: malformed,
      mode: 'repair',
    });

    expect(result.data.isValid).toBe(true);
    const parsed = JSON.parse(result.data.output);
    expect(parsed.name).toBe('Alice');
    expect(parsed.age).toBe(30);
  });

  it('handles abort signal properly', async () => {
    const controller = new AbortController();
    controller.abort();
    const engine = new JsonFormatterEngine();

    await expect(
      engine.execute(
        { text: '{"a": 1}' },
        { signal: controller.signal }
      )
    ).rejects.toThrow('Operation was aborted');
  });
});
