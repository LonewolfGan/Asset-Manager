import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  generateUuidBatch,
  formatUuid,
  NIL_UUID,
  validateUuidGeneratorInput,
  cleanErrorMessage,
  type UuidVersion,
} from '@/lib/uuid-logic';
import {
  type EnclosureType,
  buildFormatOptions,
  buildUuidTextFileContent,
  getUuidExportFilename,
} from '@/lib/uuid-export-logic';

export interface UuidGeneratorEngineInput {
  version?: UuidVersion | 'nil';
  count?: number;
  hyphens?: boolean;
  uppercase?: boolean;
  enclosure?: EnclosureType;
}

export interface UuidGeneratorExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface UuidGeneratorResultData {
  uuids: string[];
  count: number;
  version: UuidVersion | 'nil';
  formattedOutput: string;
}

export class UuidGeneratorEngine
  implements
    ToolEngineContract<
      UuidGeneratorEngineInput,
      UuidGeneratorExecuteOptions,
      UuidGeneratorResultData
    >
{
  readonly id = 'uuid-generator';
  readonly name = 'UUID / GUID Generator Engine';
  readonly description =
    'RFC 4122 (v4) and RFC 9562 (v7 time-ordered) high-entropy cryptographic UUID generator engine';

  async execute(
    input: UuidGeneratorEngineInput = {},
    options: UuidGeneratorExecuteOptions = {}
  ): Promise<ToolResult<UuidGeneratorResultData>> {
    const isFr = Boolean(options.isFr);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    try {
      const validation = validateUuidGeneratorInput(input, isFr);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      options.onProgress?.({
        percent: 10,
        stage: 'init',
        message: isFr
          ? 'Initialisation du générateur d’identifiants...'
          : 'Initializing UUID generator...',
      });

      const selectedVersion: UuidVersion | 'nil' = input.version || 'v4';
      const count = Math.max(1, Math.min(input.count ?? 1, 10000));
      const hyphens = input.hyphens !== false;
      const uppercase = Boolean(input.uppercase);
      const enclosure: EnclosureType = input.enclosure || 'none';

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 50,
        stage: 'generating',
        message: isFr
          ? 'Génération cryptographique des UUIDs...'
          : 'Generating cryptographic UUIDs...',
      });

      const formatOptions = buildFormatOptions(
        selectedVersion,
        hyphens,
        uppercase,
        enclosure
      );

      let uuids: string[];
      if (selectedVersion === 'nil') {
        const formattedNil = formatUuid(NIL_UUID, formatOptions);
        uuids = Array(count).fill(formattedNil);
      } else {
        uuids = generateUuidBatch(count, formatOptions);
      }

      const formattedOutput = buildUuidTextFileContent(uuids);

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 100,
        stage: 'complete',
        message: isFr ? 'Génération terminée.' : 'Generation complete.',
      });

      const filename = getUuidExportFilename(selectedVersion, uuids.length, 'txt');

      return {
        data: {
          uuids,
          count: uuids.length,
          version: selectedVersion,
          formattedOutput,
        },
        filename,
        mimeType: 'text/plain;charset=utf-8',
        resultSize: new Blob([formattedOutput]).size,
      };
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export const uuidGeneratorEngine = new UuidGeneratorEngine();
