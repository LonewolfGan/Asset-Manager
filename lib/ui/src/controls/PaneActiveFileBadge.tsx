import React from 'react';
import { FileText, X } from 'lucide-react';
import type { PaneActiveFileBadgeProps } from './types';
import { formatBytes } from '../utils';

export const PaneActiveFileBadge: React.FC<PaneActiveFileBadgeProps> = ({
  fileName,
  fileSize,
  onRemove,
  removeLabel,
  isFr = true,
  className = '',
}) => {
  const formattedSize =
    typeof fileSize === 'number'
      ? formatBytes(fileSize, 1, isFr)
      : typeof fileSize === 'string'
      ? fileSize
      : null;

  const defaultRemoveText = isFr ? 'Retirer le fichier' : 'Remove file';

  return (
    <div
      className={`h-8 px-4 bg-zinc-100/60 dark:bg-zinc-900/60 border-b border-zinc-200/70 dark:border-white/5 flex items-center justify-between text-xs select-none ${className}`}
    >
      <div className="flex items-center gap-2 min-w-0 pr-2">
        <FileText className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
        <span
          className="font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[200px] sm:max-w-[280px]"
          title={fileName}
        >
          {fileName}
        </span>
        {formattedSize && (
          <span className="text-zinc-400 dark:text-zinc-500 text-[11px] font-mono shrink-0">
            ({formattedSize})
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onRemove}
        aria-label={removeLabel || defaultRemoveText}
        title={removeLabel || defaultRemoveText}
        className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-600"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
