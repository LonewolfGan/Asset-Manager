import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  type InputMode,
  type ErrorLevel,
  type WifiEnc,
  type DotStyle,
  type EyeStyle,
  buildQrPayload,
  isPayloadEmpty,
  getContrastRatio,
  getContrastAssessment,
  generateQrSvgString,
} from '@/lib/qr-code-logic';

export interface QrCodeGeneratorEngineInput {
  mode?: InputMode;
  url?: string;
  rawText?: string;
  wifiSsid?: string;
  wifiPass?: string;
  wifiEnc?: WifiEnc;
  vcardName?: string;
  vcardOrg?: string;
  vcardEmail?: string;
  vcardPhone?: string;
  vcardUrl?: string;
  payload?: string;
  dotStyle?: DotStyle;
  eyeStyle?: EyeStyle;
  fgColor?: string;
  bgColor?: string;
  logoUrl?: string | null;
  logoScale?: number;
  errLevel?: ErrorLevel;
  size?: number;
  margin?: number;
}

export interface QrCodeGeneratorExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface QrCodeGeneratorResultData {
  payload: string;
  isEmpty: boolean;
  svgString: string;
  contrastRatio: number;
  contrastAssessment: { label: string; color: string };
}

export class QrCodeGeneratorEngine
  implements
    ToolEngineContract<
      QrCodeGeneratorEngineInput,
      QrCodeGeneratorExecuteOptions,
      QrCodeGeneratorResultData
    >
{
  readonly id = 'qr-code-generator';
  readonly name = 'Universal Vector & Matrix QR Code Engine';
  readonly description =
    'High-resolution QR code generator supporting URL, Text, Wi-Fi, vCard payloads with custom styling, dot patterns, eye styles, logo embedding, and SVG/PNG vector generation';

  executeSync(
    input: QrCodeGeneratorEngineInput = {},
    options: QrCodeGeneratorExecuteOptions = {}
  ): QrCodeGeneratorResultData {
    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    const mode: InputMode = input.mode ?? 'url';
    const fgColor = input.fgColor ?? '#09090b';
    const bgColor = input.bgColor ?? '#ffffff';
    const isFr = Boolean(options.isFr);

    const payload =
      input.payload !== undefined
        ? input.payload
        : buildQrPayload(mode, {
            url: input.url ?? '',
            rawText: input.rawText ?? '',
            wifiSsid: input.wifiSsid ?? '',
            wifiPass: input.wifiPass ?? '',
            wifiEnc: input.wifiEnc ?? 'WPA',
            vcardName: input.vcardName ?? '',
            vcardOrg: input.vcardOrg ?? '',
            vcardEmail: input.vcardEmail ?? '',
            vcardPhone: input.vcardPhone ?? '',
            vcardUrl: input.vcardUrl ?? '',
          });

    const isEmpty = isPayloadEmpty(payload, mode);
    const contrastRatio = getContrastRatio(fgColor, bgColor);
    const contrastAssessment = getContrastAssessment(contrastRatio, isFr);

    let svgString = '';
    if (!isEmpty) {
      try {
        svgString = generateQrSvgString({
          content: payload,
          errLevel: input.errLevel ?? 'H',
          size: input.size ?? 1024,
          margin: input.margin ?? 2,
          fgColor,
          bgColor,
          dotStyle: input.dotStyle ?? 'rounded',
          eyeStyle: input.eyeStyle ?? 'rounded',
          logoUrl: input.logoUrl ?? null,
          logoScale: input.logoScale ?? 22,
        });
      } catch {
        svgString = '';
      }
    }

    return {
      payload,
      isEmpty,
      svgString,
      contrastRatio,
      contrastAssessment,
    };
  }

  async execute(
    input: QrCodeGeneratorEngineInput = {},
    options: QrCodeGeneratorExecuteOptions = {}
  ): Promise<ToolResult<QrCodeGeneratorResultData>> {
    options.onProgress?.({ percent: 10, stage: 'init' });
    const data = this.executeSync(input, options);
    options.onProgress?.({ percent: 100, stage: 'complete' });

    const payloadBlob = new Blob([data.payload]);
    const svgBlob = new Blob([data.svgString]);

    return {
      data,
      filename: 'qrcode.svg',
      mimeType: 'image/svg+xml',
      originalSize: payloadBlob.size,
      resultSize: svgBlob.size,
    };
  }
}

export const qrCodeGeneratorEngine = new QrCodeGeneratorEngine();
