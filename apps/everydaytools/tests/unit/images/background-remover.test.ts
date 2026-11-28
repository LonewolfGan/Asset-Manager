import { describe, it, expect } from 'vitest';
import {
  COLOR_PRESETS,
  getOutputFilename,
} from '../../../src/lib/background-remover-logic';

describe('background-remover-logic', () => {
  it('defines comprehensive color presets including neutral, pastel and vibrant gradients', () => {
    expect(COLOR_PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(COLOR_PRESETS.some((p) => p.id === 'white')).toBe(true);
    expect(COLOR_PRESETS.some((p) => p.type === 'gradient')).toBe(true);
  });

  it('generates appropriate output filenames according to background mode', () => {
    expect(getOutputFilename('portrait.jpg', 'transparent')).toBe('portrait-no-bg.png');
    expect(getOutputFilename('product.png', 'color')).toBe('product-no-bg-color.png');
    expect(getOutputFilename('avatar.webp', 'gradient')).toBe('avatar-no-bg-gradient.png');
    expect(getOutputFilename('photo.jpeg', 'blur')).toBe('photo-no-bg-blur.png');
  });

  it('computes correct stage background style according to backdrop type and view mode', async () => {
    const { getStageBackgroundStyle } = await import('../../../src/lib/background-remover-logic');
    // Original viewMode always returns neutral background
    expect(getStageBackgroundStyle('original', 'transparent', '#ffffff', null)).toEqual({
      backgroundColor: '#f8f9fa',
    });

    // White backdrop
    expect(getStageBackgroundStyle('cutout', 'white', '#ffffff', null)).toEqual({
      backgroundColor: '#ffffff',
    });

    // Dark backdrop
    expect(getStageBackgroundStyle('cutout', 'dark', '#ffffff', null)).toEqual({
      backgroundColor: '#18181b',
    });

    // Custom color
    expect(getStageBackgroundStyle('cutout', 'custom', '#2563eb', null)).toEqual({
      backgroundColor: '#2563eb',
    });

    // Image background
    expect(getStageBackgroundStyle('cutout', 'image', '#ffffff', 'blob:http://localhost/custom')).toEqual({
      backgroundImage: 'url(blob:http://localhost/custom)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
    });

    // Transparent checkerboard
    const transparentStyle = getStageBackgroundStyle('cutout', 'transparent', '#ffffff', null);
    expect(transparentStyle.backgroundImage).toContain('repeating-conic-gradient');
  });

  it('validates background remover engine options and error sanitization', async () => {
    const { backgroundRemoverEngine } = await import('../../../src/engine/engines/background-remover-engine');
    const { cleanErrorMessage } = await import('../../../src/lib/background-remover-logic');

    // Engine validation
    const invalidValidation = await backgroundRemoverEngine.validate(null as unknown as File);
    expect(invalidValidation.valid).toBe(false);

    // Sanitization masks neural network/python runtime leaks
    const leaked = 'onnxruntime::InferenceSession failed with u2net model in python';
    const sanitizedFr = cleanErrorMessage(leaked, true);
    expect(sanitizedFr).not.toContain('onnx');
    expect(sanitizedFr).not.toContain('u2net');
    expect(sanitizedFr).toContain('erreur');
  });
});
