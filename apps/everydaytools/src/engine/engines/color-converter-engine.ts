import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  type RGB,
  type HSL,
  type HSV,
  type CMYK,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
  rgbToCmyk,
  getLuminance,
  getContrastRatio,
  generateTintsAndShades,
  parseAnyColor,
} from '@/lib/color-converter-logic';
import { getContrastTextColor } from '@/lib/color-palette-logic';
import { generateSpectrumStrip } from '@/lib/color-converter-export-logic';

export interface ColorConverterEngineInput {
  color?: string | RGB;
  tintsCount?: number;
}

export interface ColorConverterExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface ColorConverterResultData {
  rgb: RGB;
  hex: string;
  hsl: HSL;
  hsv: HSV;
  cmyk: CMYK;
  luminance: number;
  contrastTextColor: string;
  contrastWithWhite: number;
  contrastWithBlack: number;
  tints: string[];
  shades: string[];
  spectrumStrip: string[];
}

const DEFAULT_RGB: RGB = { r: 26, g: 107, b: 255 }; // #1A6BFF

export class ColorConverterEngine
  implements
    ToolEngineContract<
      ColorConverterEngineInput,
      ColorConverterExecuteOptions,
      ColorConverterResultData
    >
{
  readonly id = 'color-converter';
  readonly name = 'Universal Colorimetry & Color Conversion Engine';
  readonly description =
    'Bidirectional precision colorimetry engine for HEX, RGB, HSL, HSV, CMYK, with luminance analysis, contrast calculations, and harmonic tint/shade generation';

  private resolveRgb(inputColor?: string | RGB): RGB {
    if (!inputColor) return DEFAULT_RGB;
    if (typeof inputColor === 'object' && 'r' in inputColor && 'g' in inputColor && 'b' in inputColor) {
      return {
        r: Math.max(0, Math.min(255, Math.round(inputColor.r))),
        g: Math.max(0, Math.min(255, Math.round(inputColor.g))),
        b: Math.max(0, Math.min(255, Math.round(inputColor.b))),
      };
    }
    if (typeof inputColor === 'string') {
      const parsed = parseAnyColor(inputColor);
      if (parsed) return parsed;
    }
    return DEFAULT_RGB;
  }

  executeSync(
    input: ColorConverterEngineInput = {},
    options: ColorConverterExecuteOptions = {}
  ): ColorConverterResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const rgb = this.resolveRgb(input.color);
    const hex = rgbToHex(rgb);
    const hsl = rgbToHsl(rgb);
    const hsv = rgbToHsv(rgb);
    const cmyk = rgbToCmyk(rgb);

    const luminance = getLuminance(rgb);
    const contrastTextColor = getContrastTextColor(hex);
    const contrastWithWhite = getContrastRatio(rgb, { r: 255, g: 255, b: 255 });
    const contrastWithBlack = getContrastRatio(rgb, { r: 0, g: 0, b: 0 });

    const tintsCount = Math.max(1, Math.min(12, input.tintsCount ?? 6));
    const { tints, shades } = generateTintsAndShades(rgb, tintsCount);
    const spectrumStrip = generateSpectrumStrip(tints, hex, shades);

    return {
      rgb,
      hex,
      hsl,
      hsv,
      cmyk,
      luminance,
      contrastTextColor,
      contrastWithWhite,
      contrastWithBlack,
      tints,
      shades,
      spectrumStrip,
    };
  }

  async execute(
    input: ColorConverterEngineInput = {},
    options: ColorConverterExecuteOptions = {}
  ): Promise<ToolResult<ColorConverterResultData>> {
    options.onProgress?.({ percent: 10, stage: 'init' });
    const data = this.executeSync(input, options);
    options.onProgress?.({ percent: 100, stage: 'complete' });

    const cleanHex = data.hex.replace('#', '').toLowerCase();
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });

    return {
      data,
      filename: `color-${cleanHex}.json`,
      mimeType: 'application/json',
      originalSize: new Blob([JSON.stringify(input)]).size,
      resultSize: blob.size,
    };
  }
}

export const colorConverterEngine = new ColorConverterEngine();
