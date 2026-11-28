import React from 'react';
import {
  Columns2,
  AlignLeft,
  ListTree,
  SlidersHorizontal,
  ArrowLeftRight,
} from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import { CopyButton } from '@/components/ui/copy-button';
import { trackToolUsed } from '@/lib/analytics';
import type { DiffViewMode } from '@/lib/json-diff-aligned-logic';

export interface JsonDiffToolbarProps {
  viewMode: DiffViewMode;
  onViewModeChange: (mode: DiffViewMode) => void;
  deltasCount: number;
  normalizeKeys: boolean;
  onToggleNormalizeKeys: () => void;
  filterOnlyDiffs: boolean;
  onToggleFilterOnlyDiffs: () => void;
  hasBothInputs: boolean;
  hasInputs?: boolean;
  onSwap: () => void;
  onClear?: () => void;
  getDiffSummary: () => string;
  isFr: boolean;
}

export function JsonDiffToolbar({
  viewMode,
  onViewModeChange,
  deltasCount,
  normalizeKeys,
  onToggleNormalizeKeys,
  filterOnlyDiffs,
  onToggleFilterOnlyDiffs,
  hasBothInputs,
  hasInputs: _hasInputs,
  onSwap,
  onClear: _onClear,
  getDiffSummary,
  isFr,
}: JsonDiffToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-200/80 dark:border-white/10">
      <div className="flex items-center gap-2.5 flex-wrap min-w-0 max-w-full">
        {/* Groupe 1 : Modes de Visualisation du Diff (Segmented Control Sculpté) */}
        <div className="inline-flex items-center max-w-full overflow-x-auto no-scrollbar rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs">
          <button
            type="button"
            onClick={() => onViewModeChange('split')}
            aria-pressed={viewMode === 'split'}
            className={`flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-md shrink-0 transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
              viewMode === 'split'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/40 dark:hover:bg-zinc-700/40'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{isFr ? 'Côte à côte' : 'Split View'}</span>
            <span className="sm:hidden">Split</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('unified')}
            aria-pressed={viewMode === 'unified'}
            className={`flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-md shrink-0 transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
              viewMode === 'unified'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/40 dark:hover:bg-zinc-700/40'
            }`}
          >
            <AlignLeft className="w-3.5 h-3.5 shrink-0" />
            <span>{isFr ? 'Unifié' : 'Unified'}</span>
          </button>

          <button
            type="button"
            onClick={() => onViewModeChange('table')}
            aria-pressed={viewMode === 'table'}
            className={`flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-md shrink-0 transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
              viewMode === 'table'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/40 dark:hover:bg-zinc-700/40'
            }`}
          >
            <ListTree className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{isFr ? 'Résumé des deltas' : 'Deltas summary'}</span>
            <span className="sm:hidden">{isFr ? 'Deltas' : 'Deltas'}</span>
            {deltasCount > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 font-mono">
                {deltasCount}
              </span>
            )}
          </button>
        </div>

        <div className="hidden sm:block h-4 w-px bg-zinc-200 dark:bg-zinc-800 shrink-0" />

        {/* Groupe 2 : Options de Comparaison Sémantique */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <ActionTooltip
            label={
              isFr
                ? "Trier récursivement les clés avant comparaison pour ignorer l'ordre d'affichage"
                : 'Recursively sort keys before comparison to ignore key order'
            }
            side="bottom"
          >
            <button
              onClick={onToggleNormalizeKeys}
              aria-pressed={normalizeKeys}
              className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-lg border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0 ${
                normalizeKeys
                  ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-semibold'
                  : 'border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{isFr ? 'Normaliser les clés' : 'Normalize keys'}</span>
              <span className="sm:hidden">{isFr ? 'Normaliser' : 'Normalize'}</span>
            </button>
          </ActionTooltip>

          {hasBothInputs && (
            <ActionTooltip
              label={
                isFr
                  ? 'Masquer les lignes identiques pour afficher uniquement les modifications'
                  : 'Hide identical lines to show only differences'
              }
              side="bottom"
            >
              <button
                onClick={onToggleFilterOnlyDiffs}
                aria-pressed={filterOnlyDiffs}
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-lg border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0 ${
                  filterOnlyDiffs
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-semibold'
                    : 'border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <span className="hidden sm:inline">{isFr ? 'Différences seules' : 'Diffs only'}</span>
                <span className="sm:hidden">{isFr ? 'Diffs' : 'Diffs'}</span>
              </button>
            </ActionTooltip>
          )}

          <ActionTooltip
            label={isFr ? 'Inverser les versions' : 'Swap versions'}
            side="bottom"
          >
            <button
              onClick={onSwap}
              className="inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-lg border border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{isFr ? 'Inverser les versions' : 'Swap versions'}</span>
              <span className="sm:hidden">{isFr ? 'Inverser' : 'Swap'}</span>
            </button>
          </ActionTooltip>
        </div>
      </div>

      {/* Groupe 3 : Dock d'Action de Sortie (Copier) */}
      <div
        data-testid="json-diff-output-action-dock"
        className="w-full sm:w-auto flex items-stretch sm:inline-flex sm:ml-auto shrink-0"
      >
        {hasBothInputs && (
          <CopyButton
            text={getDiffSummary}
            label={isFr ? 'Copier le diff' : 'Copy diff'}
            copiedLabel={isFr ? 'Diff copié !' : 'Diff copied!'}
            variant="default"
            size="sm"
            className="w-full sm:w-auto h-7 px-3 text-xs justify-center"
            onCopy={() => trackToolUsed('json-diff', 'copy')}
          />
        )}
      </div>
    </div>
  );
}
