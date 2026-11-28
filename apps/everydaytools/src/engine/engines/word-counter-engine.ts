import type {
  ToolEngineContract,
  ToolResult,
  ToolProgress,
  ToolExecuteOptions,
} from '@/engine/tool-contract';
import {
  analyzeText,
  validateWordCounterInput,
  type DetailedTextStats,
} from '@/lib/word-counter-logic';

export type WordCounterEngineInput =
  | { type: 'text'; text: string }
  | { type: 'file'; file: File };

export interface WordCounterExecuteOptions extends ToolExecuteOptions {
  isFr?: boolean;
}

export interface WordCounterResultData {
  stats: DetailedTextStats;
  text: string;
  inputBytes: number;
}

export class WordCounterEngine
  implements ToolEngineContract<WordCounterEngineInput, WordCounterExecuteOptions, WordCounterResultData>
{
  readonly id = 'word-counter';
  readonly name = 'Word Counter Engine';
  readonly description = 'High-speed client-side text metrics and lexical analysis engine';

  async execute(
    input: WordCounterEngineInput,
    options: WordCounterExecuteOptions = {}
  ): Promise<ToolResult<WordCounterResultData>> {
    const isFr = Boolean(options.isFr);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    options.onProgress?.({
      percent: 10,
      stage: 'init',
      message: isFr ? 'Initialisation de l’analyseur textuel...' : 'Initializing text analyzer...',
    });

    let rawText = '';
    let inputBytes = 0;

    if (input.type === 'file') {
      const validation = validateWordCounterInput(input.file, isFr);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }
      inputBytes = input.file.size;

      options.onProgress?.({
        percent: 40,
        stage: 'reading',
        message: isFr ? 'Lecture du document...' : 'Reading document...',
      });

      if (options.signal?.aborted) {
        throw new DOMException('Operation was aborted', 'AbortError');
      }

      rawText = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        const onAbort = () => {
          reader.abort();
          reject(new DOMException('Operation was aborted', 'AbortError'));
        };
        options.signal?.addEventListener('abort', onAbort, { once: true });

        reader.onload = () => {
          options.signal?.removeEventListener('abort', onAbort);
          resolve(typeof reader.result === 'string' ? reader.result : '');
        };
        reader.onerror = () => {
          options.signal?.removeEventListener('abort', onAbort);
          reject(new Error(isFr ? 'Échec de lecture du fichier' : 'Failed to read file'));
        };
        reader.onabort = () => {
          options.signal?.removeEventListener('abort', onAbort);
          reject(new DOMException('Operation was aborted', 'AbortError'));
        };
        reader.readAsText(input.file);
      });
    } else {
      const validation = validateWordCounterInput(input.text, isFr);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }
      rawText = input.text;
      inputBytes = new Blob([rawText]).size;

      options.onProgress?.({
        percent: 40,
        stage: 'analyzing',
        message: isFr ? 'Analyse du contenu textuel...' : 'Analyzing text content...',
      });
    }

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    options.onProgress?.({
      percent: 80,
      stage: 'computing',
      message: isFr ? 'Calcul des métriques et de la densité lexicale...' : 'Computing metrics and lexical density...',
    });

    const stats = analyzeText(rawText);

    if (options.signal?.aborted) {
      throw new DOMException('Operation was aborted', 'AbortError');
    }

    options.onProgress?.({
      percent: 100,
      stage: 'completed',
      message: isFr ? 'Analyse terminée avec succès.' : 'Analysis completed successfully.',
    });

    return {
      data: {
        stats,
        text: rawText,
        inputBytes,
      },
      filename: 'word-counter-stats.json',
      mimeType: 'application/json',
    };
  }
}

export const wordCounterEngine = new WordCounterEngine();
