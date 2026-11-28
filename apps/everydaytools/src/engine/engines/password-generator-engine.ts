import type {
  ToolEngineContract,
  ToolResult,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  generatePassword,
  generatePassphrase,
  calculateEntropyBits,
  estimateCrackTime,
  calculateStrength,
  validatePasswordGeneratorInput,
  cleanErrorMessage,
  type CrackTimeEstimation,
  type StrengthLevel,
  type PasswordOptions,
  type PassphraseOptions,
} from '@/lib/password-generator-logic';

export interface PasswordGeneratorEngineInput {
  mode: 'random' | 'passphrase';
  length?: number;
  uppercase?: boolean;
  lowercase?: boolean;
  numbers?: boolean;
  symbols?: boolean;
  excludeAmbiguous?: boolean;
  pronounceable?: boolean;
  wordCount?: number;
  separator?: string;
  capitalizeWords?: boolean;
  includeNumberInPassphrase?: boolean;
}

export interface PasswordGeneratorExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface PasswordGeneratorResultData {
  password: string;
  entropyBits: number;
  crackTime: CrackTimeEstimation;
  strengthLevel: StrengthLevel;
  mode: 'random' | 'passphrase';
}

export class PasswordGeneratorEngine
  implements
    ToolEngineContract<
      PasswordGeneratorEngineInput,
      PasswordGeneratorExecuteOptions,
      PasswordGeneratorResultData
    >
{
  readonly id = 'password-generator';
  readonly name = 'Password Generator Engine';
  readonly description =
    'Cryptographically secure in-browser random password and passphrase engine with Shannon entropy analysis';

  async execute(
    input: PasswordGeneratorEngineInput,
    options: PasswordGeneratorExecuteOptions = {}
  ): Promise<ToolResult<PasswordGeneratorResultData>> {
    const isFr = Boolean(options.isFr);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    try {
      const validation = validatePasswordGeneratorInput(input, isFr);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      options.onProgress?.({
        percent: 10,
        stage: 'init',
        message: isFr ? 'Initialisation des paramètres...' : 'Initializing parameters...',
      });

      const mode = input.mode;

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 50,
        stage: 'generating',
        message: isFr ? 'Génération cryptographique sécurisée...' : 'Secure cryptographic generation...',
      });

      let password = '';
      if (mode === 'passphrase') {
        const passphraseOpts: PassphraseOptions = {
          wordCount: input.wordCount ?? 4,
          separator: input.separator ?? '-',
          capitalizeWords: input.capitalizeWords ?? true,
          includeNumberInPassphrase: input.includeNumberInPassphrase ?? true,
        };
        password = generatePassphrase(passphraseOpts);
      } else {
        const randomOpts: PasswordOptions = {
          length: input.length ?? 16,
          uppercase: input.uppercase ?? true,
          lowercase: input.lowercase ?? true,
          numbers: input.numbers ?? true,
          symbols: input.symbols ?? true,
          excludeAmbiguous: input.excludeAmbiguous ?? false,
          pronounceable: input.pronounceable ?? false,
        };
        password = generatePassword(randomOpts);
      }

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      options.onProgress?.({
        percent: 90,
        stage: 'evaluating-entropy',
        message: isFr ? "Calcul de l'entropie et de la robustesse..." : 'Computing entropy and strength...',
      });

      const entropyBits = calculateEntropyBits(password);
      const crackTime = estimateCrackTime(entropyBits, isFr);
      const strengthLevel = calculateStrength(password);

      const filename =
        mode === 'passphrase'
          ? `passphrase-${input.wordCount ?? 4}-words.txt`
          : `password-random-${input.length ?? 16}.txt`;

      options.onProgress?.({
        percent: 100,
        stage: 'completed',
        message: isFr ? 'Mot de passe généré avec succès' : 'Password generated successfully',
      });

      return {
        data: {
          password,
          entropyBits,
          crackTime,
          strengthLevel,
          mode,
        },
        filename,
        mimeType: 'text/plain;charset=utf-8',
        resultSize: new Blob([password]).size,
      };
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      throw new Error(cleanErrorMessage(err, isFr));
    }
  }
}

export const passwordGeneratorEngine = new PasswordGeneratorEngine();
