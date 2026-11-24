import { describe, it, expect } from 'vitest';
import { ColorPaletteEngine } from '@/engine/engines/color-palette-engine';
import type { PaletteColor } from '@/lib/color-palette-logic';

describe('ColorPaletteEngine (TDD)', () => {
  const engine = new ColorPaletteEngine();

  it('generates a default 5-color trending palette when input is empty', async () => {
    const res = (await engine.execute({})).data;
    expect(res.palette).toHaveLength(5);
    expect(res.mode).toBe('trending');
    expect(res.count).toBe(5);
    expect(res.lockedCount).toBe(0);

    for (const color of res.palette) {
      expect(color.hex).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(color.isLocked).toBe(false);
      expect(color.rgb).toBeDefined();
      expect(color.hsl).toBeDefined();
    }
  });

  it('generates specified number of swatches clamped between 3 and 8', async () => {
    const resMin = (await engine.execute({ count: 1 })).data;
    expect(resMin.palette).toHaveLength(3);

    const resMax = (await engine.execute({ count: 12 })).data;
    expect(resMax.palette).toHaveLength(8);

    const resExact = (await engine.execute({ count: 6 })).data;
    expect(resExact.palette).toHaveLength(6);
  });

  it('supports all harmony modes', async () => {
    const modes = [
      'trending',
      'monochromatic',
      'analogous',
      'complementary',
      'triadic',
      'pastel',
      'dark-ui',
    ] as const;

    for (const mode of modes) {
      const res = (await engine.execute({ mode, count: 5 })).data;
      expect(res.mode).toBe(mode);
      expect(res.palette).toHaveLength(5);
    }
  });

  it('preserves locked colors when regenerating', async () => {
    const lockedColor: PaletteColor = {
      id: 'locked-1',
      hex: '#FF5733',
      hsl: { h: 11, s: 100, l: 60 },
      rgb: { r: 255, g: 87, b: 51 },
      isLocked: true,
    };

    const current: PaletteColor[] = [
      lockedColor,
      {
        id: 'unlocked-2',
        hex: '#000000',
        hsl: { h: 0, s: 0, l: 0 },
        rgb: { r: 0, g: 0, b: 0 },
        isLocked: false,
      },
    ];

    const res = (await engine.execute({
      mode: 'trending',
      current,
      count: 4,
    })).data;

    expect(res.palette[0].hex).toBe('#FF5733');
    expect(res.palette[0].isLocked).toBe(true);
    expect(res.lockedCount).toBe(1);
    expect(res.palette).toHaveLength(4);
  });

  it('provides synchronous executeSync method', () => {
    const res = engine.executeSync({ mode: 'pastel', count: 4 });
    expect(res.palette).toHaveLength(4);
    expect(res.mode).toBe('pastel');
    expect(res.lockedCount).toBe(0);
  });
});
