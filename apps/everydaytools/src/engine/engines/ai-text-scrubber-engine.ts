import type {
  ToolEngineContract,
  ToolExecuteOptions,
  ToolResult,
} from '../tool-contract';
import { executeTextScrubbing, type ScrubOptions } from '@/lib/ai-scrubber-export-logic';
import { apiUrl } from '@/lib/apiBase';
import {
  MAX_SCRUBBER_TEXT_CHARS,
  MAX_SCRUBBER_FILE_BYTES,
} from '@/lib/ai-scrubber-logic';

export interface AiScrubberExecuteOptions extends ToolExecuteOptions {
  invisibles?: boolean;
  emDashes?: boolean;
  stylistic?: boolean;
  symbols?: boolean;
  whitespace?: boolean;
  useServer?: boolean;
}

export interface AiScrubberResultData {
  cleanedText: string;
  totalModified: number;
  invCount: number;
  emCount: number;
  stylCount: number;
  symCount: number;
  executionMode: 'client' | 'server';
}

export const aiTextScrubberEngine: ToolEngineContract<
  string | File,
  AiScrubberExecuteOptions,
  AiScrubberResultData
> = {
  id: 'ai-text-scrubber',
  name: 'AI Text Scrubber',

  async execute(
    input: string | File,
    options?: AiScrubberExecuteOptions
  ): Promise<ToolResult<AiScrubberResultData>> {
    if (options?.signal?.aborted) {
      throw new DOMException('Scrubbing aborted by user', 'AbortError');
    }

    options?.onProgress?.({ percent: 10, stage: 'init', message: 'Reading text...' });

    let rawText = '';
    let filename = 'scrubbed_text.txt';
    let originalSize = 0;

    if (input instanceof File) {
      if (input.size > MAX_SCRUBBER_FILE_BYTES) {
        throw new Error('PAYLOAD_TOO_LARGE: File exceeds maximum limit of 5MB');
      }
      filename = `${input.name.replace(/\.[^.]+$/, '')}_scrubbed.txt`;
      originalSize = input.size;
      rawText = await input.text();
    } else {
      rawText = String(input ?? '');
      originalSize = new Blob([rawText]).size;
    }

    if (rawText.length > MAX_SCRUBBER_TEXT_CHARS) {
      throw new Error('PAYLOAD_TOO_LARGE: Text exceeds maximum limit of 100,000 characters');
    }

    if (options?.signal?.aborted) {
      throw new DOMException('Scrubbing aborted by user', 'AbortError');
    }

    const scrubOptions: ScrubOptions = {
      invisibles: options?.invisibles ?? true,
      emDashes: options?.emDashes ?? true,
      stylistic: options?.stylistic ?? true,
      symbols: options?.symbols ?? true,
      whitespace: options?.whitespace ?? true,
    };

    // Server-side path if requested
    if (options?.useServer) {
      try {
        options?.onProgress?.({ percent: 30, stage: 'server', message: 'Sending to server...' });
        const res = await fetch(apiUrl('/text/scrub'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: rawText,
            options: {
              invisibles: scrubOptions.invisibles,
              stylistic: scrubOptions.stylistic,
            },
          }),
          signal: options?.signal,
        });

        if (res.ok) {
          const body = (await res.json()) as { cleaned: string; removedCount: number };
          const cleanedText = body.cleaned;
          const resultBlob = new Blob([cleanedText]);

          options?.onProgress?.({ percent: 100, stage: 'complete', message: 'Complete' });

          return {
            data: {
              cleanedText,
              totalModified: body.removedCount,
              invCount: body.removedCount,
              emCount: 0,
              stylCount: 0,
              symCount: 0,
              executionMode: 'server',
            },
            filename,
            mimeType: 'text/plain',
            originalSize,
            resultSize: resultBlob.size,
          };
        }
      } catch (err) {
        if (options?.signal?.aborted) {
          throw new DOMException('Scrubbing aborted by user', 'AbortError');
        }
        // Fallback transparently to in-browser execution
      }
    }

    // In-browser client path (Zero latency, 100% private)
    options?.onProgress?.({ percent: 50, stage: 'scrubbing', message: 'Scrubbing text...' });

    if (options?.signal?.aborted) {
      throw new DOMException('Scrubbing aborted by user', 'AbortError');
    }

    const result = executeTextScrubbing(rawText, scrubOptions);
    const resultBlob = new Blob([result.outputText]);

    options?.onProgress?.({ percent: 100, stage: 'complete', message: 'Complete' });

    return {
      data: {
        cleanedText: result.outputText,
        totalModified: result.totalModified,
        invCount: result.invCount,
        emCount: result.emCount,
        stylCount: result.stylCount,
        symCount: result.symCount,
        executionMode: 'client',
      },
      filename,
      mimeType: 'text/plain',
      originalSize,
      resultSize: resultBlob.size,
      metadata: {
        totalModified: result.totalModified,
        invCount: result.invCount,
        emCount: result.emCount,
        stylCount: result.stylCount,
        symCount: result.symCount,
      },
    };
  },
};
