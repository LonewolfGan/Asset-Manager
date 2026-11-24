import type {
  ToolEngineContract,
  ToolResult,
  ToolProgress,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  generateLoremBlocks,
  generateLoremText,
  calculateLoremStats,
  validateLoremIpsumInput,
  cleanErrorMessage,
  type LoremFlavor,
  type LoremUnit,
  type LoremOptions,
} from '@/lib/lorem-ipsum-logic';

export type LoremFormat = 'plain' | 'html' | 'markdown' | 'json';

export interface LoremIpsumEngineInput {
  flavor?: LoremFlavor;
  unit?: LoremUnit;
  count?: number;
  startWithClassic?: boolean;
  format?: LoremFormat;
}

export interface LoremIpsumExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface LoremIpsumResultData {
  blocks: string[];
  fullText: string;
  stats: {
    words: number;
    chars: number;
    lines: number;
  };
  unit: LoremUnit;
  flavor: LoremFlavor;
  format: LoremFormat;
}

export class LoremIpsumEngine
  implements ToolEngineContract<LoremIpsumEngineInput, LoremIpsumExecuteOptions, LoremIpsumResultData>
{
  readonly id = 'lorem-ipsum';
  readonly name = 'Lorem Ipsum Generator Engine';
  readonly description = 'High-speed client-side placeholder text generator with semantic markup support';

  async execute(
    input: LoremIpsumEngineInput = {},
    options: LoremIpsumExecuteOptions = {}
  ): Promise<ToolResult<LoremIpsumResultData>> {
    const isFr = Boolean(options.isFr);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    try {
      const validation = validateLoremIpsumInput(input as LoremOptions, isFr);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      options.onProgress?.({
        percent: 10,
        stage: 'init',
        message: isFr ? 'Initialisation des paramètres...' : 'Initializing parameters...',
      });

      const flavor = input.flavor ?? 'classic';
      const unit = input.unit ?? 'paragraphs';
      const count = input.count ?? 3;
      const startWithClassic = input.startWithClassic ?? true;
      const format = input.format ?? 'plain';

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 50,
        stage: 'generating',
        message: isFr ? 'Génération du corpus textuel...' : 'Generating text corpus...',
      });

      const optionsPayload: LoremOptions = {
        flavor,
        unit,
        count,
        startWithClassic,
        format,
      };

      const blocks = generateLoremBlocks(optionsPayload);
      const fullText = generateLoremText(optionsPayload);

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 90,
        stage: 'calculating-stats',
        message: isFr ? 'Calcul de la télémétrie...' : 'Computing telemetry...',
      });

      const stats = calculateLoremStats(fullText);

      const ext = format === 'html' ? 'html' : format === 'markdown' ? 'md' : format === 'json' ? 'json' : 'txt';
      const mimeType =
        format === 'html'
          ? 'text/html;charset=utf-8'
          : format === 'json'
          ? 'application/json;charset=utf-8'
          : format === 'markdown'
          ? 'text/markdown;charset=utf-8'
          : 'text/plain;charset=utf-8';

      const filename = `lorem-ipsum-${flavor}-${unit}.${ext}`;
      const resultSize = new Blob([fullText]).size;

      options.onProgress?.({
        percent: 100,
        stage: 'completed',
        message: isFr ? 'Génération terminée avec succès' : 'Generation completed successfully',
      });

      return {
        data: {
          blocks,
          fullText,
          stats,
          unit,
          flavor,
          format,
        },
        filename,
        mimeType,
        resultSize,
      };
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export const loremIpsumEngine = new LoremIpsumEngine();
