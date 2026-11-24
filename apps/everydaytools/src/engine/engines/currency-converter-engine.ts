import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import { FALLBACK_RATES } from '@/config/currencies.config';
import {
  convertCurrency,
  getDirectRate,
  formatConvertedValue,
  parseCurrencyAmount,
  validateCurrencyConverterInput,
  cleanErrorMessage,
} from '@/lib/currency-converter-logic';

export interface CurrencyConverterEngineInput {
  amount: string | number;
  fromCurrency: string;
  toCurrency: string;
  rates?: Record<string, number>;
  locale?: string;
}

export interface CurrencyConverterExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface CurrencyConverterResultData {
  convertedValue: string;
  numericValue: number;
  directRate: number | null;
  inverseRate: number | null;
  fromCurrency: string;
  toCurrency: string;
  formattedDirectRate: string;
  formattedInverseRate: string;
}

export class CurrencyConverterEngine
  implements
    ToolEngineContract<
      CurrencyConverterEngineInput,
      CurrencyConverterExecuteOptions,
      CurrencyConverterResultData
    >
{
  readonly id = 'currency-converter';
  readonly name = 'Currency Converter Engine';
  readonly description =
    'Real-time ISO 4217 multi-tier currency exchange calculation engine';

  async execute(
    input: CurrencyConverterEngineInput,
    options: CurrencyConverterExecuteOptions = {}
  ): Promise<ToolResult<CurrencyConverterResultData>> {
    const isFr = Boolean(options.isFr);
    const locale = input.locale || (isFr ? 'fr-FR' : 'en-US');

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    try {
      const validation = validateCurrencyConverterInput(
        {
          amount: input.amount,
          fromCurrency: input.fromCurrency,
          toCurrency: input.toCurrency,
        },
        isFr
      );

      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      options.onProgress?.({
        percent: 10,
        stage: 'init',
        message: isFr ? 'Initialisation des devises...' : 'Initializing currencies...',
      });

      const rates = input.rates && Object.keys(input.rates).length > 0
        ? input.rates
        : FALLBACK_RATES;

      const fromCurrency = input.fromCurrency.trim().toUpperCase();
      const toCurrency = input.toCurrency.trim().toUpperCase();
      const rawInput = String(input.amount ?? '').trim();
      const parsedAmount =
        typeof input.amount === 'number'
          ? input.amount
          : parseCurrencyAmount(rawInput);

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 50,
        stage: 'converting',
        message: isFr ? 'Calcul du taux de change...' : 'Calculating exchange rates...',
      });

      const convertedValue = formatConvertedValue(
        parsedAmount,
        fromCurrency,
        toCurrency,
        rates,
        locale,
        rawInput
      );

      const numericValue =
        convertCurrency(parsedAmount, fromCurrency, toCurrency, rates) ?? 0;

      const directRate = getDirectRate(fromCurrency, toCurrency, rates);
      const inverseRate = getDirectRate(toCurrency, fromCurrency, rates);

      const formattedDirectRate = directRate !== null
        ? `1 ${fromCurrency} = ${directRate} ${toCurrency}`
        : '—';
      const formattedInverseRate = inverseRate !== null
        ? `1 ${toCurrency} = ${inverseRate} ${fromCurrency}`
        : '—';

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
          directRate,
          inverseRate,
          fromCurrency,
          toCurrency,
          formattedDirectRate,
          formattedInverseRate,
        },
        filename: `currency-conversion-${fromCurrency}-to-${toCurrency}.txt`,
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

export const currencyConverterEngine = new CurrencyConverterEngine();
