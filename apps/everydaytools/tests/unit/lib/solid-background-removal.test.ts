import { describe, it, expect } from 'vitest';
import {
  detectSolidBackground,
  removeSolidBackgroundRgba,
  type SolidBgDetectionResult,
} from '@/lib/solid-background-removal';

describe('solid-background-removal', () => {
  describe('detectSolidBackground', () => {
    it('detects pure white solid background from 4 corners and borders', () => {
      const width = 10;
      const height = 10;
      const data = new Uint8ClampedArray(width * height * 4);
      // Fill all pixels with pure white (255, 255, 255, 255)
      for (let i = 0; i < data.length; i += 4) {
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
        data[i + 3] = 255;
      }

      // Put some dark text in the center
      const centerIdx = (5 * width + 5) * 4;
      data[centerIdx] = 0;
      data[centerIdx + 1] = 0;
      data[centerIdx + 2] = 0;

      const result: SolidBgDetectionResult = detectSolidBackground(data, width, height);

      expect(result.isSolid).toBe(true);
      expect(result.bgColor).toEqual([255, 255, 255]);
      expect(result.variance).toBeLessThanOrEqual(5);
    });

    it('detects near-white solid background (#FDFDFD)', () => {
      const width = 10;
      const height = 10;
      const data = new Uint8ClampedArray(width * height * 4);
      for (let i = 0; i < data.length; i += 4) {
        data[i] = 253;
        data[i + 1] = 253;
        data[i + 2] = 253;
        data[i + 3] = 255;
      }

      const result = detectSolidBackground(data, width, height);

      expect(result.isSolid).toBe(true);
      expect(result.bgColor).toEqual([253, 253, 253]);
    });

    it('rejects complex photo backgrounds with high border variance', () => {
      const width = 10;
      const height = 10;
      const data = new Uint8ClampedArray(width * height * 4);
      // Top-left red, top-right blue, bottom-left green, bottom-right yellow
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = (y * width + x) * 4;
          data[idx] = x < 5 ? 255 : 0;
          data[idx + 1] = y < 5 ? 255 : 0;
          data[idx + 2] = 128;
          data[idx + 3] = 255;
        }
      }

      const result = detectSolidBackground(data, width, height);
      expect(result.isSolid).toBe(false);
    });
  });

  describe('removeSolidBackgroundRgba', () => {
    it('sets solid background pixels to alpha 0 and keeps foreground text intact', () => {
      const width = 4;
      const height = 1;
      const data = new Uint8ClampedArray(width * height * 4);

      // Pixel 0: Background pure white (255, 255, 255) -> dist = 0
      data[0] = 255; data[1] = 255; data[2] = 255; data[3] = 255;
      // Pixel 1: Background near-white (250, 250, 250) -> dist = 8.66 (< tolerance 15)
      data[4] = 250; data[5] = 250; data[6] = 250; data[7] = 255;
      // Pixel 2: Foreground text dark blue (10, 20, 60) -> dist > 45
      data[8] = 10; data[9] = 20; data[10] = 60; data[11] = 255;
      // Pixel 3: Intermediate anti-aliased edge pixel (240, 240, 240) -> dist = 25.98 (in [15..45])
      data[12] = 240; data[13] = 240; data[14] = 240; data[15] = 255;

      const bgColor: [number, number, number] = [255, 255, 255];
      removeSolidBackgroundRgba(data, width, height, bgColor, {
        tolerance: 15,
        feather: 30,
      });

      // Pixel 0 should be fully transparent
      expect(data[3]).toBe(0);

      // Pixel 1 should be fully transparent
      expect(data[7]).toBe(0);

      // Pixel 2 (dark blue) should remain fully opaque
      expect(data[11]).toBe(255);
      expect(data[8]).toBe(10);
      expect(data[9]).toBe(20);
      expect(data[10]).toBe(60);

      // Pixel 3 should be semi-transparent (anti-aliased)
      expect(data[15]).toBeGreaterThan(0);
      expect(data[15]).toBeLessThan(255);
    });

    it('decontaminates color fringing on anti-aliased edges', () => {
      const width = 1;
      const height = 1;
      const data = new Uint8ClampedArray(4);
      // Pixel with edge blending of dark text over white [255, 255, 255]
      // observed color = [230, 230, 230], dist from white is ~43.3
      data[0] = 230; data[1] = 230; data[2] = 230; data[3] = 255;

      const bgColor: [number, number, number] = [255, 255, 255];
      removeSolidBackgroundRgba(data, width, height, bgColor, {
        tolerance: 20,
        feather: 60,
      });

      // Alpha should be between 0 and 255
      const alpha = data[3];
      expect(alpha).toBeGreaterThan(0);
      expect(alpha).toBeLessThan(255);

      // Defringed RGB should be darker than the observed 230 because white bleed was subtracted
      expect(data[0]).toBeLessThan(230);
      expect(data[1]).toBeLessThan(230);
      expect(data[2]).toBeLessThan(230);
    });
  });
});
