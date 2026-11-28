import React from 'react';
import type { StudioMobileTabsProps } from './types';

export const StudioMobileTabs: React.FC<StudioMobileTabsProps> = ({
  activeTab,
  onTabChange,
  sourceLabel = 'Entrée',
  outputLabel = 'Résultat',
  sourceBadge,
  outputBadge,
  isFr = true,
  className = '',
}) => {
  const defaultSource = isFr ? 'Entrée' : 'Input';
  const defaultOutput = isFr ? 'Résultat' : 'Output';

  return (
    <div
      role="tablist"
      aria-label={isFr ? 'Basculer entre entrée et résultat' : 'Switch between input and output'}
      className={`lg:hidden flex items-center p-1 bg-zinc-100/80 dark:bg-zinc-900/80 border-b border-zinc-200/80 dark:border-white/10 ${className}`}
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'source'}
        onClick={() => onTabChange('source')}
        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-medium transition-[background-color,color] duration-150 select-none active:scale-[0.98] ${
          activeTab === 'source'
            ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
            : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
        }`}
      >
        <span>{sourceLabel || defaultSource}</span>
        {sourceBadge !== undefined && (
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-200/70 dark:bg-zinc-700/60 text-zinc-600 dark:text-zinc-300">
            {sourceBadge}
          </span>
        )}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'output'}
        onClick={() => onTabChange('output')}
        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-medium transition-[background-color,color] duration-150 select-none active:scale-[0.98] ${
          activeTab === 'output'
            ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs'
            : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
        }`}
      >
        <span>{outputLabel || defaultOutput}</span>
        {outputBadge !== undefined && (
          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-200/70 dark:bg-zinc-700/60 text-zinc-600 dark:text-zinc-300">
            {outputBadge}
          </span>
        )}
      </button>
    </div>
  );
};
