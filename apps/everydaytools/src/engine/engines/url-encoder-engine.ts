import {
  ToolEngineContract,
  ToolExecuteOptions,
  ToolResult,
} from '@/engine/tool-contract';
import {
  encodeUrlLines,
  decodeUrlLines,
  parseUrlDetails,
  validateUrlInput,
  type UrlEncodeMode,
  type UrlDetails,
} from '@/lib/url-logic';

export type UrlEngineInput =
  | { type: 'text'; text: string }
  | { type: 'file'; file: File };

export interface UrlExecuteOptions extends ToolExecuteOptions {
  mode: 'encode' | 'decode';
  encodeMode?: UrlEncodeMode;
  multiline?: boolean;
  isFr?: boolean;
}

export interface UrlResultData {
  output: string;
  urlInspection: UrlDetails;
  inputBytes: number;
  outputBytes: number;
}

export class UrlEncoderEngine
  implements ToolEngineContract<UrlEngineInput, UrlExecuteOptions, UrlResultData>
{
  readonly id = 'url-encoder';
  readonly name = 'URL Encoder / Decoder Engine';

  async execute(
    input: UrlEngineInput,
    options: UrlExecuteOptions = { mode: 'encode' }
  ): Promise<ToolResult<UrlResultData>> {
    const isFr = Boolean(options.isFr);
    const { mode, encodeMode = 'component', multiline = true } = options;

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    options.onProgress?.({
      percent: 10,
      stage: 'init',
      message: isFr ? 'Initialisation de l’atelier URL...' : 'Initializing URL workbench...',
    });

    let rawText = '';
    let inputBytes = 0;

    if (input.type === 'file') {
      const validation = validateUrlInput(input.file, isFr);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }
      inputBytes = input.file.size;

      options.onProgress?.({
        percent: 40,
        stage: 'reading',
        message: isFr ? 'Lecture du fichier...' : 'Reading file content...',
      });

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      rawText = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = () => reject(new Error(isFr ? 'Échec de lecture du fichier' : 'Failed to read file'));
        reader.readAsText(input.file);
      });
    } else {
      const validation = validateUrlInput(input.text, isFr);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }
      rawText = input.text;
      inputBytes = new TextEncoder().encode(rawText).length;

      options.onProgress?.({
        percent: 40,
        stage: 'processing',
        message: isFr
          ? mode === 'encode'
            ? 'Encodage de la chaîne URL...'
            : 'Décodage de la chaîne URL...'
          : mode === 'encode'
          ? 'Encoding URL string...'
          : 'Decoding URL string...',
      });
    }

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    let output = '';
    if (rawText.trim()) {
      if (mode === 'encode') {
        output = encodeUrlLines(rawText, encodeMode, multiline);
      } else {
        output = decodeUrlLines(rawText, multiline);
      }
    }

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    options.onProgress?.({
      percent: 80,
      stage: 'analyzing',
      message: isFr ? 'Analyse des paramètres de requête...' : 'Analyzing query parameters...',
    });

    const candidateForInspection = mode === 'decode' ? output : rawText;
    const urlInspection = parseUrlDetails(candidateForInspection);
    const outputBytes = new TextEncoder().encode(output).length;

    options.onProgress?.({
      percent: 100,
      stage: 'completed',
      message: isFr ? 'Traitement URL terminé.' : 'URL operation completed.',
    });

    const filename = mode === 'encode' ? 'encoded-url.txt' : 'decoded-url.txt';

    return {
      data: {
        output,
        urlInspection,
        inputBytes,
        outputBytes,
      },
      filename,
      mimeType: 'text/plain;charset=utf-8',
      originalSize: inputBytes,
      resultSize: outputBytes,
    };
  }
}

export const urlEncoderEngine = new UrlEncoderEngine();
