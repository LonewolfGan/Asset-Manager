import React from 'react';
import { Code2, FolderTree, Table as TableIcon, FileCode } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import type { ViewTab } from '@/lib/json-repair-logic';

export interface JsonViewModeSelectorProps {
  viewTab: ViewTab;
  onViewTabChange: (tab: ViewTab) => void;
  yamlMode: boolean;
  onToggleYamlMode: () => void;
  isActionDisabled: boolean;
  isArrayRoot: boolean;
  arrayLength: number;
  isFr: boolean;
}

export function JsonViewModeSelector({
  viewTab,
  onViewTabChange,
  yamlMode,
  onToggleYamlMode,
  isActionDisabled,
  isArrayRoot,
  arrayLength,
  isFr,
}: JsonViewModeSelectorProps) {
  return (
    <div className="inline-flex items-center max-w-full overflow-x-auto no-scrollbar rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs">
      <button
        onClick={() => {
          onViewTabChange('code');
          if (yamlMode) onToggleYamlMode();
        }}
        aria-pressed={viewTab === 'code' && !yamlMode}
        className={`flex items-center gap-1.5 h-7 px-2 sm:px-2.5 text-xs font-medium rounded-md shrink-0 transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
          viewTab === 'code' && !yamlMode
            ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/40 dark:hover:bg-zinc-700/40'
        }`}
      >
        <Code2 className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">{isFr ? 'Code JSON' : 'JSON Code'}</span>
        <span className="sm:hidden">{isFr ? 'Code' : 'Code'}</span>
      </button>

      <button
        onClick={() => onViewTabChange('tree')}
        disabled={isActionDisabled}
        aria-pressed={viewTab === 'tree'}
        className={`flex items-center gap-1.5 h-7 px-2 sm:px-2.5 text-xs font-medium rounded-md shrink-0 transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-40 disabled:pointer-events-none ${
          viewTab === 'tree'
            ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/40 dark:hover:bg-zinc-700/40'
        }`}
      >
        <FolderTree className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">{isFr ? 'Arborescence' : 'Tree View'}</span>
        <span className="sm:hidden">{isFr ? 'Arbre' : 'Tree'}</span>
      </button>

      <ActionTooltip
        label={
          !isArrayRoot
            ? isFr
              ? "Nécessite un tableau d'objets à la racine"
              : 'Requires an array of objects at root'
            : isFr
              ? 'Vue tabulaire'
              : 'Table view'
        }
        side="bottom"
      >
        <button
          onClick={() => onViewTabChange('table')}
          disabled={isActionDisabled || !isArrayRoot}
          aria-pressed={viewTab === 'table'}
          className={`flex items-center gap-1.5 h-7 px-2 sm:px-2.5 text-xs font-medium rounded-md shrink-0 transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-40 disabled:pointer-events-none ${
            viewTab === 'table'
              ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/40 dark:hover:bg-zinc-700/40'
          }`}
        >
          <TableIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">{isFr ? 'Tableau' : 'Table'}</span>
          <span className="sm:hidden">{isFr ? 'Table' : 'Table'}</span>
          {isArrayRoot && (
            <span className="text-[10px] px-1 py-0.2 rounded bg-zinc-200/80 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-mono">
              {arrayLength}
            </span>
          )}
        </button>
      </ActionTooltip>

      <div className="h-3.5 w-px bg-zinc-200 dark:bg-zinc-800 mx-0.5 shrink-0" />

      <button
        onClick={() => {
          onToggleYamlMode();
          onViewTabChange('code');
        }}
        disabled={isActionDisabled}
        aria-pressed={yamlMode}
        className={`flex items-center gap-1.5 h-7 px-2 sm:px-2.5 text-xs font-medium rounded-md shrink-0 transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-40 disabled:pointer-events-none ${
          yamlMode
            ? 'bg-[var(--accent)] text-white font-semibold shadow-2xs'
            : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/40 dark:hover:bg-zinc-700/40'
        }`}
      >
        <FileCode className="w-3.5 h-3.5 shrink-0" />
        <span className="shrink-0">YAML</span>
      </button>
    </div>
  );
}
