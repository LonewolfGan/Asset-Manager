import JsBarcode from 'jsbarcode';
import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  validateBarcode,
  type BarcodeValidationResult,
} from '@/lib/barcode-logic';
import { serializeSvgToString } from '@/lib/barcode-export';

export type BarcodeBackgroundMode = 'paper' | 'transparent';
export type BarcodeTextPosition = 'bottom' | 'top';

export interface BarcodeGeneratorEngineInput {
  symbologyId?: string;
  value?: string;
  barWidth?: number;
  barHeight?: number;
  quietZone?: number;
  displayValue?: boolean;
  fontSize?: number;
  textPosition?: BarcodeTextPosition;
  inkColor?: string;
  backgroundMode?: BarcodeBackgroundMode;
}

export interface BarcodeGeneratorExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface BarcodeGeneratorResultData {
  svgString: string;
  sanitizedValue: string;
  symbologyId: string;
  validation: BarcodeValidationResult;
  dimensions: {
    width: number;
    height: number;
  };
}

export function cleanErrorMessage(error: unknown, isFr: boolean = false): string {
  if (!error) return isFr ? 'Une erreur inattendue est survenue' : 'An unexpected error occurred';
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return isFr ? 'Une erreur inattendue est survenue' : 'An unexpected error occurred';
}

export function validateBarcodeGeneratorInput(
  input: BarcodeGeneratorEngineInput,
  isFr: boolean = false
): { isValid: boolean; error?: string } {
  if (!input) {
    return { isValid: false, error: isFr ? 'Entrée invalide' : 'Invalid input' };
  }
  const symbology = input.symbologyId || 'EAN13';
  const val = input.value !== undefined ? input.value : '';
  const validation = validateBarcode(symbology, val, isFr);
  if (!validation.isValid) {
    return { isValid: false, error: validation.message };
  }
  return { isValid: true };
}

function ensureCanvasContext(): void {
  if (typeof HTMLCanvasElement !== 'undefined') {
    try {
      const testCanvas = document.createElement('canvas');
      if (!testCanvas.getContext || !testCanvas.getContext('2d')) {
        const orig = HTMLCanvasElement.prototype.getContext;
        (HTMLCanvasElement.prototype as any).getContext = function (type: string, ...args: unknown[]) {
          if (type === '2d') {
            return {
              font: '',
              measureText: (text: string) => ({ width: (text || '').length * 8.5 }),
            };
          }
          return orig ? orig.apply(this, [type, ...args] as any) : null;
        };
      }
    } catch {
      // Ignore in non-DOM environments
    }
  }
}

export class BarcodeGeneratorEngine
  implements
    ToolEngineContract<
      BarcodeGeneratorEngineInput,
      BarcodeGeneratorExecuteOptions,
      BarcodeGeneratorResultData
    >
{
  readonly id = 'barcode-generator';
  readonly name = 'Barcode Generator & Vector Symbology Engine';
  readonly description =
    'GS1-compliant 1D barcode generator with vector SVG and high-resolution raster output';

  async execute(
    input: BarcodeGeneratorEngineInput = {},
    options: BarcodeGeneratorExecuteOptions = {}
  ): Promise<ToolResult<BarcodeGeneratorResultData>> {
    const isFr = Boolean(options.isFr);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    try {
      options.onProgress?.({ percent: 10, stage: 'init' });

      const symbologyId = input.symbologyId || 'EAN13';
      const rawValue = input.value !== undefined ? input.value : '4006381333931';
      const barWidth = input.barWidth ?? 2;
      const barHeight = input.barHeight ?? 85;
      const quietZone = input.quietZone ?? 14;
      const displayValue = input.displayValue ?? true;
      const fontSize = input.fontSize ?? 15;
      const textPosition = input.textPosition || 'bottom';
      const inkColor = input.inkColor || '#18181b';
      const backgroundMode = input.backgroundMode || 'paper';

      const validation = validateBarcode(symbologyId, rawValue, isFr);
      const sanitizedValue = ['EAN13', 'UPC', 'EAN8', 'ITF14'].includes(symbologyId)
        ? rawValue.replace(/\s+/g, '')
        : rawValue.trim();

      options.onProgress?.({ percent: 40, stage: 'validating' });

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      if (!validation.isValid || !sanitizedValue) {
        return {
          data: {
            svgString: '',
            sanitizedValue,
            symbologyId,
            validation,
            dimensions: { width: 0, height: 0 },
          },
          filename: `barcode-${symbologyId.toLowerCase()}.svg`,
          mimeType: 'image/svg+xml',
        };
      }

      options.onProgress?.({ percent: 70, stage: 'rendering' });

      ensureCanvasContext();
      const svgNode = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      JsBarcode(svgNode, sanitizedValue, {
        format: symbologyId,
        lineColor: inkColor,
        width: barWidth,
        height: barHeight,
        displayValue,
        textPosition,
        font: 'monospace',
        fontSize,
        textMargin: 4,
        margin: quietZone,
        background: backgroundMode === 'transparent' ? 'transparent' : '#ffffff',
      });

      const svgString = serializeSvgToString(svgNode);
      const widthAttr = parseFloat(svgNode.getAttribute('width') || '0') || 200;
      const heightAttr = parseFloat(svgNode.getAttribute('height') || '0') || 100;

      options.onProgress?.({ percent: 100, stage: 'complete' });

      const filenameSafeVal = sanitizedValue.replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `barcode-${symbologyId.toLowerCase()}-${filenameSafeVal}.svg`;

      return {
        data: {
          svgString,
          sanitizedValue,
          symbologyId,
          validation,
          dimensions: {
            width: widthAttr,
            height: heightAttr,
          },
        },
        filename,
        mimeType: 'image/svg+xml',
        resultSize: new Blob([svgString]).size,
      };
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export const barcodeGeneratorEngine = new BarcodeGeneratorEngine();
