import { describe, it, expect } from 'vitest';
import { ColorConverterEngine } from '@/engine/engines/color-converter-engine';

describe('ColorConverterEngine (TDD)', () => {
  const engine = new ColorConverterEngine();

  it('handles empty input by defaulting to studio blue (#1A6BFF)', async () => {
    const res = (await engine.execute({})).data;
    expect(res.hex).toBe('#1A6BFF');
    expect(res.rgb).toEqual({ r: 26, g: 107, b: 255 });
    expect(res.hsl.h).toBeGreaterThan(200);
    expect(res.tints.length).toBe(6);
    expect(res.shades.length).toBe(6);
    expect(res.spectrumStrip.length).toBe(13); // 6 tints + 1 center + 6 shades
  });

  it('converts HEX string into RGB, HSL, HSV, CMYK', async () => {
    const res = (await engine.execute({ color: '#FF0000' })).data;
    expect(res.hex).toBe('#FF0000');
    expect(res.rgb).toEqual({ r: 255, g: 0, b: 0 });
    expect(res.hsl).toEqual({ h: 0, s: 100, l: 50 });
    expect(res.hsv).toEqual({ h: 0, s: 100, v: 100 });
    expect(res.cmyk).toEqual({ c: 0, m: 100, y: 100, k: 0 });
  });

  it('accepts RGB object directly as input', async () => {
    const res = (await engine.execute({ color: { r: 0, g: 255, b: 0 } })).data;
    expect(res.hex).toBe('#00FF00');
    expect(res.rgb).toEqual({ r: 0, g: 255, b: 0 });
    expect(res.hsl.h).toBe(120);
  });

  it('parses functional CSS color strings', async () => {
    const resHsl = (await engine.execute({ color: 'hsl(240, 100%, 50%)' })).data;
    expect(resHsl.hex).toBe('#0000FF');

    const resRgb = (await engine.execute({ color: 'rgb(255, 255, 255)' })).data;
    expect(resRgb.hex).toBe('#FFFFFF');
    expect(resRgb.luminance).toBe(1);
    expect(resRgb.contrastTextColor).toBe('#09090b'); // Dark text on white
  });

  it('computes luminance and accessibility contrast ratios accurately', async () => {
    const blackRes = (await engine.execute({ color: '#000000' })).data;
    expect(blackRes.luminance).toBe(0);
    expect(blackRes.contrastWithWhite).toBeCloseTo(21, 1);
    expect(blackRes.contrastWithBlack).toBeCloseTo(1, 1);
    expect(blackRes.contrastTextColor).toBe('#ffffff'); // Light text on black
  });

  it('generates customized number of tints and shades', async () => {
    const res = (await engine.execute({ color: '#1A6BFF', tintsCount: 4 })).data;
    expect(res.tints.length).toBe(4);
    expect(res.shades.length).toBe(4);
    expect(res.spectrumStrip.length).toBe(9); // 4 + 1 + 4
  });

  it('provides synchronous executeSync method', () => {
    const res = engine.executeSync({ color: '#10B981' });
    expect(res.hex).toBe('#10B981');
    expect(res.rgb.g).toBe(185);
  });
});
