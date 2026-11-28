import { describe, it, expect } from 'vitest';
import {
  BarcodeGeneratorEngine,
  validateBarcodeGeneratorInput,
  cleanErrorMessage,
} from '@/engine/engines/barcode-generator-engine';

describe('BarcodeGeneratorEngine (TDD RED Phase)', () => {
  const engine = new BarcodeGeneratorEngine();

  it('should instantiate BarcodeGeneratorEngine with correct metadata', () => {
    expect(engine.id).toBe('barcode-generator');
    expect(engine.name).toBe('Barcode Generator & Vector Symbology Engine');
    expect(typeof engine.execute).toBe('function');
  });

  it('should validate input correctly', () => {
    expect(validateBarcodeGeneratorInput({ value: '' }, false).isValid).toBe(false);
    expect(validateBarcodeGeneratorInput({ symbologyId: 'EAN13', value: '4006381333931' }, false).isValid).toBe(true);
    expect(validateBarcodeGeneratorInput({ symbologyId: 'CODE128', value: 'HELLO-2026' }, false).isValid).toBe(true);
  });

  it('should sanitize error messages in English and French', () => {
    expect(cleanErrorMessage(new Error('Sample error'), false)).toBe('Sample error');
    expect(cleanErrorMessage(null, true)).toBe('Une erreur inattendue est survenue');
    expect(cleanErrorMessage(null, false)).toBe('An unexpected error occurred');
  });

  it('should generate valid vector SVG for default EAN-13 sample', async () => {
    const res = await engine.execute({
      symbologyId: 'EAN13',
      value: '4006381333931',
    });
    expect(res.data.validation.isValid).toBe(true);
    expect(res.data.sanitizedValue).toBe('4006381333931');
    expect(res.data.svgString).toContain('<svg');
    expect(res.data.svgString).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(res.filename).toContain('barcode-ean13-4006381333931.svg');
    expect(res.mimeType).toBe('image/svg+xml');
  });

  it('should generate valid vector SVG for CODE128 alphanumeric barcode', async () => {
    const res = await engine.execute({
      symbologyId: 'CODE128',
      value: 'PRODUCT-XYZ-99',
    });
    expect(res.data.validation.isValid).toBe(true);
    expect(res.data.sanitizedValue).toBe('PRODUCT-XYZ-99');
    expect(res.data.svgString).toContain('<svg');
  });

  it('should handle invalid barcode value gracefully without throwing', async () => {
    const res = await engine.execute({
      symbologyId: 'EAN13',
      value: '123', // invalid length for EAN13
    });
    expect(res.data.validation.isValid).toBe(false);
    expect(res.data.svgString).toBe('');
  });

  it('should throw AbortError when AbortSignal is triggered', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      engine.execute(
        { symbologyId: 'EAN13', value: '4006381333931' },
        { signal: controller.signal }
      )
    ).rejects.toThrow();
  });
});
