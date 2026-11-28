import React from 'react';
import { Minimize2, ArrowUpDown } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import type { IndentSize } from '@/lib/json-repair-logic';

export interface JsonTransformActionsProps {
  isMinified: boolean;
  isSorted: boolean;
  yamlMode: boolean;
  indentSize: IndentSize;
  isActionDisabled: boolean;
  onFormat: (indent?: IndentSize) => void;
  onMinify: () => void;
  onSortKeys: () => void;
  isFr: boolean;
}

export function JsonTransformActions({
  isMinified,
  isSorted,
  yamlMode,
  indentSize,
  isActionDisabled,
  onFormat,
  onMinify,
  onSortKeys,
  isFr,
}: JsonTransformActionsProps) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {/* Formater avec sélection claire 2 / 4 / Tab */}
      <div className="inline-flex items-center h-7 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs shrink-0">
        <button
          onClick={() => onFormat()}
          className={`px-2.5 h-6 text-xs font-medium rounded-md transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
            !isMinified && !yamlMode
              ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
        >
          {isFr ? 'Formater' : 'Format'}
        </button>
        <div className="flex items-center gap-0.5 px-1 border-l border-zinc-200 dark:border-zinc-800 ml-1">
          {([2, 4, 'tab'] as IndentSize[]).map((n) => (
            <button
              key={n}
              onClick={() => onFormat(n)}
              className={`px-1.5 h-6 text-[11px] font-mono rounded transition-[color,background-color,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                indentSize === n && !isMinified && !yamlMode
                  ? 'bg-[var(--accent)] text-white font-bold'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              {n === 'tab' ? 'Tab' : n}
            </button>
          ))}
        </div>
      </div>

      {/* Minifier (Toggle d'état) */}
      <button
        onClick={onMinify}
        aria-pressed={isMinified && !yamlMode}
        className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-lg border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0 ${
          isMinified && !yamlMode
            ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-semibold'
            : 'border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
        }`}
      >
        <Minimize2 className="w-3.5 h-3.5" />
        <span>{isFr ? 'Minifier' : 'Minify'}</span>
      </button>

      {/* Trier A-Z (Toggle d'état avec retour visuel actif/inactif) */}
      <ActionTooltip
        label={
          isFr
            ? 'Trier alphabétiquement les clés de chaque objet'
            : 'Sort keys alphabetically in each object'
        }
        side="bottom"
      >
        <button
          onClick={onSortKeys}
          disabled={isActionDisabled}
          aria-pressed={isSorted}
          className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-lg border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer shadow-2xs shrink-0 ${
            isSorted && !yamlMode
              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-semibold'
              : 'border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>{isFr ? 'Trier A-Z' : 'Sort A-Z'}</span>
        </button>
      </ActionTooltip>
    </div>
  );
}
