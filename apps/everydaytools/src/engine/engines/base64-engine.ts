import {
  ToolEngineContract,
  ToolExecuteOptions,
  ToolResult,
} from '@/engine/tool-contract';
import {
  encodeBase64,
  decodeBase64,
  fileToBase64,
  applyLineBreaks,
  detectBase64Binary,
  validateBase64File,
  cleanErrorMessage,
  MAX_BASE64_TEXT_CHARS,
  type ChunkSize,
  type DetectedBase64Binary,
} from '@/lib/base64-logic';
import { prepareEncodedFileResult } from '@/lib/base64-file-helpers';

export type Base64EngineInput =
  | { type: 'text'; text: string }
  | { type: 'file'; file: File };

export interface Base64ExecuteOptions extends ToolExecuteOptions {
  mode: 'encode' | 'decode';
  urlSafe?: boolean;
  stripPadding?: boolean;
  dataUriPrefix?: boolean;
  chunkSize?: ChunkSize;
  isFr?: boolean;
}

export interface Base64ResultData {
  output: string;
  detectedBinary: DetectedBase64Binary | null;
  inputBytes: number;
  outputBytes: number;
  fileInfo?: { name: string; type: string; size: number } | null;
}

export class Base64Engine
  implements ToolEngineContract<Base64EngineInput, Base64ExecuteOptions, Base64ResultData>
{
  readonly id = 'base64';
  readonly name = 'Base64 Encoder / Decoder Engine';

  async execute(
    input: Base64EngineInput,
    options: Base64ExecuteOptions = { mode: 'encode' }
  ): Promise<ToolResult<Base64ResultData>> {
    const isFr = Boolean(options.isFr);
    const { mode, urlSafe = false, stripPadding = false, dataUriPrefix = false, chunkSize = 0 } = options;

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    options.onProgress?.({
      percent: 10,
      stage: 'init',
      message: isFr ? "Initialisation de l'atelier Base64..." : 'Initializing Base64 workbench...',
    });

    let output = '';
    let fileInfo: { name: string; type: string; size: number } | null = null;
    let inputBytes = 0;

    if (input.type === 'file') {
      const validation = validateBase64File(input.file, isFr);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }
      fileInfo = {
        name: input.file.name,
        type: input.file.type || 'application/octet-stream',
        size: input.file.size,
      };
      inputBytes = input.file.size;

      options.onProgress?.({
        percent: 40,
        stage: 'reading',
        message: isFr ? 'Lecture et conversion binaire...' : 'Reading binary stream...',
      });

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      const dataUrl = await fileToBase64(input.file);
      output = prepareEncodedFileResult(dataUrl, {
        urlSafe,
        stripPadding,
        dataUriPrefix,
        chunkSize,
      });
    } else {
      inputBytes = new TextEncoder().encode(input.text).length;

      if (input.text.length > MAX_BASE64_TEXT_CHARS) {
        throw new Error(
          isFr
            ? 'Texte trop volumineux pour le décodage in-browser (> 100M caractères).'
            : 'Text too large for in-browser decode (> 100M characters).'
        );
      }

      options.onProgress?.({
        percent: 40,
        stage: 'processing',
        message: isFr
          ? mode === 'encode'
            ? 'Encodage UTF-8 en cours...'
            : 'Décodage Base64 en cours...'
          : mode === 'encode'
          ? 'Encoding UTF-8 stream...'
          : 'Decoding Base64 stream...',
      });

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      if (!input.text.trim()) {
        output = '';
      } else if (mode === 'encode') {
        let b64 = encodeBase64(input.text, { urlSafe, stripPadding });
        if (dataUriPrefix) {
          b64 = `data:text/plain;charset=utf-8;base64,${b64}`;
        } else if (chunkSize > 0) {
          b64 = applyLineBreaks(b64, chunkSize);
        }
        output = b64;
      } else {
        let rawToDecode = input.text.trim();
        const dataUriMatch = rawToDecode.match(/^data:([^;]+);base64,([\s\S]+)$/i);
        if (dataUriMatch) {
          rawToDecode = dataUriMatch[2];
        }
        rawToDecode = rawToDecode.replace(/[\r\n\s]+/g, '');

        const binaryCheck = detectBase64Binary(input.text);
        const res = decodeBase64(rawToDecode);
        if (res.error) {
          if (!binaryCheck?.isImage && !binaryCheck?.isPdf) {
            throw new Error(res.error);
          }
        } else {
          output = res.output;
        }
      }
    }

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    options.onProgress?.({
      percent: 85,
      stage: 'inspecting',
      message: isFr ? 'Analyse des signatures binaires...' : 'Analyzing binary signatures...',
    });

    const detectedBinary = detectBase64Binary(mode === 'encode' ? output : (input.type === 'text' ? input.text : ''));
    const outputBytes = new TextEncoder().encode(output).length;

    options.onProgress?.({
      percent: 100,
      stage: 'completed',
      message: isFr ? 'Conversion Base64 terminée avec succès.' : 'Base64 operation completed successfully.',
    });

    const filename =
      mode === 'encode'
        ? fileInfo
          ? `${fileInfo.name}.b64.txt`
          : 'encoded-base64.txt'
        : detectedBinary
        ? `decoded-file.${detectedBinary.extension}`
        : 'decoded-text.txt';

    const mimeType =
      mode === 'decode' && detectedBinary
        ? detectedBinary.mimeType
        : 'text/plain;charset=utf-8';

    return {
      data: {
        output,
        detectedBinary,
        inputBytes,
        outputBytes,
        fileInfo,
      },
      filename,
      mimeType,
      originalSize: inputBytes,
      resultSize: outputBytes,
    };
  }
}

export const base64Engine = new Base64Engine();
