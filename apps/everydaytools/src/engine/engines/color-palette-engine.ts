import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  generateHarmonyPalette,
  type PaletteColor,
  type HarmonyMode,
} from '@/lib/color-palette-logic';

export interface ColorPaletteEngineInput {
  mode?: HarmonyMode;
  current?: PaletteColor[];
  count?: number;
}

export interface ColorPaletteExecuteOptions extends ToolExecuteOptions {
  format?: 'json' | 'css' | 'tailwind' | 'svg';
  isFr?: boolean;
}

export interface ColorPaletteResultData {
  palette: PaletteColor[];
  mode: HarmonyMode;
  count: number;
  lockedCount: number;
}

export class ColorPaletteEngine
  implements
    ToolEngineContract<
      ColorPaletteEngineInput,
      ColorPaletteExecuteOptions,
      ColorPaletteResultData
    >
{
  readonly id = 'color-palette';
  readonly name = 'Universal Chromatic Harmony & Palette Engine';
  readonly description =
    'Generative color harmony engine supporting trending, monochromatic, analogous, complementary, triadic, pastel, and dark-ui modes with lockable swatches and token exports';

  executeSync(
    input: ColorPaletteEngineInput = {},
    options: ColorPaletteExecuteOptions = {}
  ): ColorPaletteResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const mode: HarmonyMode = input.mode ?? 'trending';
    const count = Math.max(3, Math.min(8, input.count ?? 5));
    const palette = generateHarmonyPalette(mode, input.current ?? [], count);
    const lockedCount = palette.filter((c) => c.isLocked).length;

    return {
      palette,
      mode,
      count,
      lockedCount,
    };
  }

  async execute(
    input: ColorPaletteEngineInput = {},
    options: ColorPaletteExecuteOptions = {}
  ): Promise<ToolResult<ColorPaletteResultData>> {
    options.onProgress?.({ percent: 10, stage: 'init' });
    const data = this.executeSync(input, options);
    options.onProgress?.({ percent: 100, stage: 'complete' });

    const jsonStr = JSON.stringify(data.palette, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });

    return {
      data,
      filename: `palette-${data.mode}.json`,
      mimeType: 'application/json',
      originalSize: new Blob([JSON.stringify(input)]).size,
      resultSize: blob.size,
    };
  }
}

export const colorPaletteEngine = new ColorPaletteEngine();
