import React from 'react';
import { CopyButton } from '@/components/ui/copy-button';
import { WrapButton } from '@/components/ui/wrap-button';
import { StudioCodeEditor } from '@/components/ui/studio-code-editor';
import { UrlMode } from '@/hooks/use-url-encoder-workflow';
import { UrlEncodeMode } from '@/lib/url-logic';
import { UrlByteStats } from '@/lib/url-export-logic';

interface UrlOutputPaneProps {
  isFr: boolean;
  output: string;
  mode: UrlMode;
  encodeMode: UrlEncodeMode;
  wordWrap: boolean;
  setWordWrap?: (wrap: boolean) => void;
  hasInput: boolean;
  hasOutput: boolean;
  outputStats: UrlByteStats;
  copiedLabel: string;
  hideHeader?: boolean;
}

export const UrlOutputPane: React.FC<UrlOutputPaneProps> = ({
  isFr,
  output,
  mode,
  encodeMode,
  wordWrap,
  setWordWrap,
  hasInput,
  hasOutput,
  outputStats,
  copiedLabel,
  hideHeader = false,
}) => {
  return (
    <div className="flex flex-col relative flex-1 h-full min-h-0 bg-zinc-50/30 dark:bg-zinc-900/10">
      {/* Barre d'en-tête volet droit */}
      {!hideHeader && (
        <div className="h-10 px-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 font-semibold">
              {mode === 'encode'
                ? isFr
                  ? 'Résultat Encodé'
                  : 'Encoded Result'
                : isFr
                ? 'Résultat Décodé'
                : 'Decoded Result'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <WrapButton
              wrapped={wordWrap}
              onToggle={setWordWrap}
              size="xs"
              label="Wrap"
            />
            {hasOutput && (
              <span className="text-[11px] font-mono text-zinc-400">
                {outputStats.chars} {isFr ? 'car.' : 'chars'} · {outputStats.bytes}{' '}
                {isFr ? 'octets' : 'bytes'}
              </span>
            )}

            {hasOutput && (
              <CopyButton
                text={output}
                label={isFr ? 'Copier' : 'Copy'}
                copiedLabel={copiedLabel}
                variant="ghost"
                size="sm"
                className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              />
            )}
          </div>
        </div>
      )}

      {/* Zone de lecture seule CodeMirror 6 */}
      <div className="relative flex-1 min-h-0 w-full h-full overflow-hidden">
        <StudioCodeEditor
          value={output}
          readOnly
          wordWrap={wordWrap}
          placeholder={
            hasInput
              ? ''
              : isFr
              ? '(En attente de saisie...)'
              : '(Waiting for input...)'
          }
        />
      </div>
    </div>
  );
};
