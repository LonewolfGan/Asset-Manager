import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import type { UnitDef } from '@/config/units.config';
import {
  findUnitCategoryAndDef,
  validateUnitConverterInput,
  parseUnitInputValue,
  formatUnitResult,
  getFormulaExplanation,
  cleanErrorMessage,
} from '@/lib/unit-converter-logic';

export interface UnitConverterEngineInput {
  value: string | number;
  sourceUnitId: string;
  targetUnitId: string;
  categoryId?: string;
  locale?: string;
}

export interface UnitConverterExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface UnitConverterResultData {
  convertedValue: string;
  numericValue: number;
  formulaExplanation: string;
  sourceDef: UnitDef;
  targetDef: UnitDef;
  directRate: string;
  categoryId: string;
}

export class UnitConverterEngine
  implements
    ToolEngineContract<
      UnitConverterEngineInput,
      UnitConverterExecuteOptions,
      UnitConverterResultData
    >
{
  readonly id = 'unit-converter';
  readonly name = 'Unit Converter Engine';
  readonly description =
    'High-precision in-browser dimensional metrology and unit conversion engine';

  async execute(
    input: UnitConverterEngineInput,
    options: UnitConverterExecuteOptions = {}
  ): Promise<ToolResult<UnitConverterResultData>> {
    const isFr = Boolean(options.isFr);
    const locale = input.locale || (isFr ? 'fr-FR' : 'en-US');

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    try {
      const validation = validateUnitConverterInput(input, isFr);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      options.onProgress?.({
        percent: 10,
        stage: 'init',
        message: isFr ? 'Initialisation des unités...' : 'Initializing units...',
      });

      const sourceInfo = findUnitCategoryAndDef(input.sourceUnitId, input.categoryId)!;
      const targetInfo = findUnitCategoryAndDef(input.targetUnitId, input.categoryId || sourceInfo.category.id)!;
      const categoryId = sourceInfo.category.id;
      const sourceDef = sourceInfo.unit;
      const targetDef = targetInfo.unit;

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 50,
        stage: 'converting',
        message: isFr ? 'Calcul de conversion métrologique...' : 'Calculating metrological conversion...',
      });

      // Direct rate for 1 unit
      const baseFor1 = sourceDef.toBase(1);
      const rawDirectRate = targetDef.fromBase(baseFor1);
      const directRate = formatUnitResult(rawDirectRate, locale);

      const formulaExplanation = getFormulaExplanation(
        categoryId,
        sourceDef.id,
        targetDef.id,
        sourceDef.symbol,
        targetDef.symbol,
        directRate
      );

      const strVal = String(input.value ?? '');
      const { clean, num } = parseUnitInputValue(strVal);

      let numericValue = 0;
      let convertedValue = '';

      if (clean !== '') {
        if (num === null) {
          convertedValue = '—';
        } else {
          const baseVal = sourceDef.toBase(num);
          numericValue = targetDef.fromBase(baseVal);
          convertedValue = formatUnitResult(numericValue, locale);
        }
      }

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 100,
        stage: 'complete',
        message: isFr ? 'Conversion terminée.' : 'Conversion complete.',
      });

      return {
        data: {
          convertedValue,
          numericValue,
          formulaExplanation,
          sourceDef,
          targetDef,
          directRate,
          categoryId,
        },
        filename: `unit-conversion-${sourceDef.id}-to-${targetDef.id}.txt`,
        mimeType: 'text/plain;charset=utf-8',
        resultSize: new Blob([convertedValue]).size,
      };
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export const unitConverterEngine = new UnitConverterEngine();
