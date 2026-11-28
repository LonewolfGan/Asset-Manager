import { describe, it, expect, vi } from 'vitest';
import {
  CurrencyConverterEngine,
  currencyConverterEngine,
} from '@/engine/engines/currency-converter-engine';

describe('CurrencyConverterEngine (TDD RED-GREEN Phase)', () => {
  const mockRates: Record<string, number> = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    JPY: 155.5,
    VND: 25400,
  };

  it('implements ToolEngineContract with correct id, name and metadata', () => {
    expect(currencyConverterEngine.id).toBe('currency-converter');
    expect(currencyConverterEngine.name).toBe('Currency Converter Engine');
    expect(currencyConverterEngine.description).toBeDefined();
    expect(typeof currencyConverterEngine.execute).toBe('function');
  });

  it('correctly converts 100 USD to EUR with accurate direct and inverse rates', async () => {
    const result = await currencyConverterEngine.execute({
      amount: '100',
      fromCurrency: 'USD',
      toCurrency: 'EUR',
      rates: mockRates,
      locale: 'en-US',
    });

    expect(result.data.numericValue).toBe(92);
    expect(result.data.convertedValue).toBe('92.00');
    expect(result.data.directRate).toBe(0.92);
    expect(result.data.inverseRate).toBeCloseTo(1.087, 2);
    expect(result.data.formattedDirectRate).toBe('1 USD = 0.92 EUR');
    expect(result.filename).toBe('currency-conversion-USD-to-EUR.txt');
    expect(result.mimeType).toBe('text/plain;charset=utf-8');
  });

  it('converts between two non-USD currencies (EUR to GBP)', async () => {
    const result = await currencyConverterEngine.execute({
      amount: 100,
      fromCurrency: 'EUR',
      toCurrency: 'GBP',
      rates: mockRates,
      locale: 'en-US',
    });

    expect(result.data.numericValue).toBeCloseTo(85.87, 2);
    expect(result.data.convertedValue).toBe('85.8696');
    expect(result.data.directRate).toBeCloseTo(0.8587, 2);
  });

  it('handles same-currency conversions symmetrically (EUR to EUR)', async () => {
    const result = await currencyConverterEngine.execute({
      amount: '250',
      fromCurrency: 'EUR',
      toCurrency: 'EUR',
      rates: mockRates,
    });

    expect(result.data.numericValue).toBe(250);
    expect(result.data.directRate).toBe(1);
    expect(result.data.inverseRate).toBe(1);
  });

  it('preserves micro-rates without premature zero truncation (VND to USD)', async () => {
    const result = await currencyConverterEngine.execute({
      amount: '100000',
      fromCurrency: 'VND',
      toCurrency: 'USD',
      rates: mockRates,
      locale: 'en-US',
    });

    expect(result.data.numericValue).toBeGreaterThan(0);
    expect(result.data.directRate).toBeGreaterThan(0);
    expect(result.data.directRate).toBeCloseTo(0.000039, 5);
  });

  it('uses static fallback rates when rates are not explicitly provided', async () => {
    const result = await currencyConverterEngine.execute({
      amount: '100',
      fromCurrency: 'USD',
      toCurrency: 'EUR',
    });

    expect(result.data.numericValue).toBeGreaterThan(0);
    expect(result.data.directRate).not.toBeNull();
  });

  it('emits non-blocking progress notifications across all execution stages', async () => {
    const onProgress = vi.fn();
    await currencyConverterEngine.execute(
      {
        amount: '50',
        fromCurrency: 'USD',
        toCurrency: 'EUR',
        rates: mockRates,
      },
      { onProgress }
    );

    expect(onProgress).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 10, stage: 'init' })
    );
    expect(onProgress).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 50, stage: 'converting' })
    );
    expect(onProgress).toHaveBeenCalledWith(
      expect.objectContaining({ percent: 100, stage: 'complete' })
    );
  });

  it('respects pre-aborted AbortSignal', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      currencyConverterEngine.execute(
        {
          amount: '100',
          fromCurrency: 'USD',
          toCurrency: 'EUR',
          rates: mockRates,
        },
        { signal: controller.signal }
      )
    ).rejects.toThrow('Operation was aborted');
  });

  it('rejects invalid inputs with clean localized error messages', async () => {
    await expect(
      currencyConverterEngine.execute({
        amount: '100',
        fromCurrency: '',
        toCurrency: 'EUR',
        rates: mockRates,
      })
    ).rejects.toThrow();

    await expect(
      currencyConverterEngine.execute({
        amount: '100',
        fromCurrency: 'USD',
        toCurrency: '',
        rates: mockRates,
      })
    ).rejects.toThrow();

    await expect(
      currencyConverterEngine.execute({
        amount: '-50',
        fromCurrency: 'USD',
        toCurrency: 'EUR',
        rates: mockRates,
      })
    ).rejects.toThrow();
  });
});
