import React from 'react';
import { Copy, Check, Download } from 'lucide-react';
import type { CopyActionMeta, DownloadActionMeta } from './types';

export interface StudioOutputActionsProps {
  outputCopy?: CopyActionMeta;
  outputDownload?: DownloadActionMeta;
  copied: boolean;
  onCopy: () => void;
  isFr?: boolean;
}

export const StudioOutputActions: React.FC<StudioOutputActionsProps> = ({
  outputCopy,
  outputDownload,
  copied,
  onCopy,
  isFr = true,
}) => {
  return (
    <>
      {outputCopy && (
        <button
          type="button"
          data-testid="studio-output-copy"
          onClick={onCopy}
          disabled={!outputCopy.text}
          title={outputCopy.label || (isFr ? 'Copier le résultat' : 'Copy result')}
          className="inline-flex items-center gap-1 h-7 px-2 rounded text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors select-none disabled:opacity-40 disabled:pointer-events-none active:scale-[0.98]"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-100" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? (isFr ? 'Copié' : 'Copied') : isFr ? 'Copier' : 'Copy'}</span>
        </button>
      )}

      {outputDownload && (
        <button
          type="button"
          data-testid="studio-output-download"
          onClick={outputDownload.onDownload}
          title={outputDownload.label || (isFr ? 'Télécharger le résultat' : 'Download result')}
          className="inline-flex items-center gap-1 h-7 px-2.5 rounded text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors select-none active:scale-[0.98]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{outputDownload.label || (isFr ? 'Télécharger' : 'Download')}</span>
        </button>
      )}
    </>
  );
};
