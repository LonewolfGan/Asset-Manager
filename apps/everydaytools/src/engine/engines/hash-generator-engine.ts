import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  type SupportedHashAlgo,
  validateHashGeneratorInput,
  cleanErrorMessage,
  verifyHashMatch,
} from '@/lib/hash-logic';
import {
  calculateCurrentHashes,
  EMPTY_HASHES,
} from '@/lib/hash-calculator-service';
import { generateManifestContent } from '@/lib/hash-generator-export';

export interface HashGeneratorEngineInput {
  inputMode?: 'text' | 'file';
  text?: string;
  fileBuffer?: ArrayBuffer | null;
  fileName?: string;
  enableHmac?: boolean;
  hmacSecret?: string;
  uppercase?: boolean;
  compareHash?: string;
}

export interface HashGeneratorExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface HashGeneratorResultData {
  hashes: Record<SupportedHashAlgo, string>;
  isHmac: boolean;
  matchedAlgorithm?: string;
  isMatched: boolean;
  manifest: string;
}

export class HashGeneratorEngine
  implements
    ToolEngineContract<
      HashGeneratorEngineInput,
      HashGeneratorExecuteOptions,
      HashGeneratorResultData
    >
{
  readonly id = 'hash-generator';
  readonly name = 'Cryptographic Hash Generator Engine';
  readonly description =
    'Hardware-accelerated SubtleCrypto & pure JS multi-algorithm cryptographic hashing engine';

  async execute(
    input: HashGeneratorEngineInput = {},
    options: HashGeneratorExecuteOptions = {}
  ): Promise<ToolResult<HashGeneratorResultData>> {
    const isFr = Boolean(options.isFr);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    try {
      const validation = validateHashGeneratorInput(
        {
          inputMode: input.inputMode,
          text: input.text,
          fileBuffer: input.fileBuffer,
          enableHmac: input.enableHmac,
          hmacSecret: input.hmacSecret,
        },
        isFr
      );

      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      options.onProgress?.({
        percent: 10,
        stage: 'init',
        message: isFr
          ? 'Initialisation des moteurs cryptographiques...'
          : 'Initializing cryptographic engines...',
      });

      const inputMode = input.inputMode || 'text';
      const inputText = input.text || '';
      const fileBuffer = input.fileBuffer || null;
      const enableHmac = Boolean(input.enableHmac);
      const hmacSecret = input.hmacSecret || '';
      const isUppercase = Boolean(input.uppercase);

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 50,
        stage: 'hashing',
        message: isFr
          ? 'Calcul des empreintes cryptographiques...'
          : 'Computing cryptographic hashes...',
      });

      const { hashes: rawHashes } = await calculateCurrentHashes({
        inputMode,
        inputText,
        fileBuffer,
        enableHmac,
        hmacSecret,
        isFr,
      });

      const formattedHashes: Record<SupportedHashAlgo, string> = { ...EMPTY_HASHES };
      for (const [algo, hashVal] of Object.entries(rawHashes) as Array<[SupportedHashAlgo, string]>) {
        formattedHashes[algo] = isUppercase ? hashVal.toUpperCase() : hashVal.toLowerCase();
      }

      const matchInfo = input.compareHash
        ? verifyHashMatch(input.compareHash, formattedHashes)
        : { matched: false };

      const sourceLabel =
        inputMode === 'file'
          ? input.fileName || 'file.bin'
          : isFr
          ? 'Texte UTF-8'
          : 'UTF-8 Text';

      const manifest = generateManifestContent({
        sourceLabel,
        isFr,
        enableHmac,
        hmacSecret,
        isUppercase,
        hashes: formattedHashes,
      });

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 100,
        stage: 'complete',
        message: isFr ? 'Calcul terminé.' : 'Calculation complete.',
      });

      const filename =
        inputMode === 'file' && input.fileName
          ? `${input.fileName}.checksums.txt`
          : 'checksums.txt';

      return {
        data: {
          hashes: formattedHashes,
          isHmac: enableHmac && !!hmacSecret,
          matchedAlgorithm: matchInfo.algorithm,
          isMatched: matchInfo.matched,
          manifest,
        },
        filename,
        mimeType: 'text/plain;charset=utf-8',
        resultSize: new Blob([manifest]).size,
      };
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export const hashGeneratorEngine = new HashGeneratorEngine();
