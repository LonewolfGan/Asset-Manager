import { describe, it, expect, vi } from 'vitest';
import {
  UnitConverterEngine,
  unitConverterEngine,
  type UnitConverterEngineInput,
} from '@/engine/engines/unit-converter-engine';

describe('UnitConverterEngine', () => {
  it('instantiates properly and exposes engine metadata', () => {
    const engine = new UnitConverterEngine();
    expect(engine.id).toBe('unit-converter');
    expect(engine.name).toBe('Unit Converter Engine');
    expect(typeof engine.execute).toBe('function');
  });

  it('converts linear units accurately (km -> m)', async () => {
    const input: UnitConverterEngineInput = {
      value: '2.5',
      sourceUnitId: 'kilometer',
      targetUnitId: 'meter',
      categoryId: 'length',
      locale: 'en-US',
    };

    const result = await unitConverterEngine.execute(input);
    expect(result.data.numericValue).toBe(2500);
    expect(result.data.convertedValue).toBe('2,500');
    expect(result.data.sourceDef.symbol).toBe('km');
    expect(result.data.targetDef.symbol).toBe('m');
  });

  it('converts affine temperature units correctly (celsius -> fahrenheit)', async () => {
    const input: UnitConverterEngineInput = {
      value: '100',
      sourceUnitId: 'celsius',
      targetUnitId: 'fahrenheit',
      categoryId: 'temperature',
      locale: 'en-US',
    };

    const result = await unitConverterEngine.execute(input);
    expect(result.data.numericValue).toBe(212);
    expect(result.data.convertedValue).toBe('212');
    expect(result.data.formulaExplanation).toContain('°F = (°C × 9/5) + 32');
  });

  it('handles empty value input gracefully', async () => {
    const input: UnitConverterEngineInput = {
      value: '',
      sourceUnitId: 'meter',
      targetUnitId: 'kilometer',
      categoryId: 'length',
    };

    const result = await unitConverterEngine.execute(input);
    expect(result.data.convertedValue).toBe('');
    expect(result.data.numericValue).toBe(0);
  });

  it('triggers progress callbacks in sequence', async () => {
    const onProgress = vi.fn();
    const input: UnitConverterEngineInput = {
      value: '50',
      sourceUnitId: 'kilogram',
      targetUnitId: 'pound',
      categoryId: 'weight',
    };

    const result = await unitConverterEngine.execute(input, { onProgress });
    expect(result.data).toBeDefined();
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 10, stage: 'init' }));
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 50, stage: 'converting' }));
    expect(onProgress).toHaveBeenCalledWith(expect.objectContaining({ percent: 100, stage: 'complete' }));
  });

  it('respects AbortSignal if aborted before execution', async () => {
    const controller = new AbortController();
    controller.abort();

    const input: UnitConverterEngineInput = {
      value: '10',
      sourceUnitId: 'meter',
      targetUnitId: 'centimeter',
      categoryId: 'length',
    };

    await expect(
      unitConverterEngine.execute(input, { signal: controller.signal })
    ).rejects.toThrow('Operation was aborted');
  });

  it('validates unknown source or target units', async () => {
    const input: UnitConverterEngineInput = {
      value: '10',
      sourceUnitId: 'non_existent_unit',
      targetUnitId: 'meter',
      categoryId: 'length',
    };

    await expect(unitConverterEngine.execute(input)).rejects.toThrow();
  });
});
