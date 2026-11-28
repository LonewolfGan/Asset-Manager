import React from 'react';
import {
  Edit3,
  Columns2,
  AlignLeft,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import { CopyButton } from '@/components/ui/copy-button';
import { useLocale } from '@/hooks/use-locale';
import { trackToolUsed } from '@/lib/analytics';
import { type DiffViewMode } from '@/lib/diff-checker-logic';
import { DiffDownloadMenu } from './DiffDownloadMenu';

export interface DiffCheckerTopBarProps {
  viewMode: DiffViewMode;
  onViewModeChange: (mode: DiffViewMode) => void;
  ignoreWhitespace: boolean;
  onToggleIgnoreWhitespace: () => void;
  ignoreCase: boolean;
  onToggleIgnoreCase: () => void;
  hasDiffs: boolean;
  activeChangeIndex: number;
  totalChanges: number;
  onScrollToChange: (index: number) => void;
  hasContent: boolean;
  unifiedPatchText: string;
  onDownloadPatch: () => void;
  onDownloadOriginal: () => void;
  onDownloadModified: () => void;
  isFr?: boolean;
  wordWrap?: boolean;
  onToggleWordWrap?: (next: boolean) => void;
  canUndo?: boolean;
  onUndo?: () => void;
  onSwap?: () => void;
  onClear?: () => void;
}

export function DiffCheckerTopBar({
  viewMode,
  onViewModeChange,
  ignoreWhitespace,
  onToggleIgnoreWhitespace,
  ignoreCase,
  onToggleIgnoreCase,
  hasDiffs,
  activeChangeIndex,
  totalChanges,
  onScrollToChange,
  hasContent,
  unifiedPatchText,
  onDownloadPatch,
  onDownloadOriginal,
  onDownloadModified,
  isFr: propIsFr,
}: DiffCheckerTopBarProps) {
  const { isFr: contextIsFr } = useLocale();
  const isFr = propIsFr ?? contextIsFr;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-zinc-200/80 dark:border-white/10">
      {/* Groupe 1 : Onglets d'affichage et réglages de comparaison */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Sélecteur de mode de vue unifié */}
        <div className="inline-flex items-center h-7 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs shrink-0">
          <ActionTooltip label={isFr ? 'Édition directe des deux textes' : 'Direct editing of both texts'} side="bottom">
            <button
              type="button"
              onClick={() => onViewModeChange('edit')}
              className={`inline-flex items-center gap-1.5 px-2.5 h-6 text-xs font-medium rounded-md transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                viewMode === 'edit'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isFr ? 'Édition' : 'Edit'}</span>
            </button>
          </ActionTooltip>

          <ActionTooltip label={isFr ? 'Affichage des différences côte à côte (2 colonnes)' : 'Side-by-side differences display (2 columns)'} side="bottom">
            <button
              type="button"
              onClick={() => onViewModeChange('split')}
              className={`inline-flex items-center gap-1.5 px-2.5 h-6 text-xs font-medium rounded-md transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>{isFr ? 'Côte à côte' : 'Side-by-side'}</span>
            </button>
          </ActionTooltip>

          <ActionTooltip label={isFr ? 'Affichage des différences unifié (style GitHub patch)' : 'Unified differences display (GitHub patch style)'} side="bottom">
            <button
              type="button"
              onClick={() => onViewModeChange('unified')}
              className={`inline-flex items-center gap-1.5 px-2.5 h-6 text-xs font-medium rounded-md transition-[color,background-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                viewMode === 'unified'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <AlignLeft className="w-3.5 h-3.5" />
              <span>{isFr ? 'Unifié' : 'Unified'}</span>
            </button>
          </ActionTooltip>
        </div>

        {/* Bascule Ignorer les Espaces */}
        <button
          type="button"
          aria-pressed={ignoreWhitespace}
          onClick={onToggleIgnoreWhitespace}
          className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-lg border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0 ${
            ignoreWhitespace
              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-semibold'
              : 'border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>{isFr ? 'Ignorer espaces' : 'Ignore whitespace'}</span>
        </button>

        {/* Bascule Ignorer la Casse */}
        <button
          type="button"
          aria-pressed={ignoreCase}
          onClick={onToggleIgnoreCase}
          className={`inline-flex items-center gap-1.5 h-7 px-2.5 text-xs font-medium rounded-lg border transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer shadow-2xs shrink-0 ${
            ignoreCase
              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100 font-semibold'
              : 'border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
          }`}
        >
          <span>{isFr ? 'Ignorer casse' : 'Ignore case'}</span>
        </button>

        {/* Navigation dans les différences */}
        {viewMode !== 'edit' && hasDiffs && (
          <div className="inline-flex items-center gap-1 h-7 px-2 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 text-xs shadow-2xs shrink-0">
            <span className="text-[11px] font-mono text-zinc-500 pr-1 select-none">
              Diff {activeChangeIndex + 1}/{totalChanges}
            </span>
            <ActionTooltip label={isFr ? 'Aller à la différence précédente' : 'Go to previous difference'} side="bottom">
              <button
                type="button"
                onClick={() => onScrollToChange(activeChangeIndex - 1)}
                className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 cursor-pointer transition-colors"
              >
                <ChevronUp className="w-3 h-3" />
              </button>
            </ActionTooltip>
            <ActionTooltip label={isFr ? 'Aller à la différence suivante' : 'Go to next difference'} side="bottom">
              <button
                type="button"
                onClick={() => onScrollToChange(activeChangeIndex + 1)}
                className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 cursor-pointer transition-colors"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
            </ActionTooltip>
          </div>
        )}
      </div>

      {/* Groupe 2 : Dock d'Action Unifié Droit (Copier Patch | Télécharger v) */}
      <div
        data-testid="diff-output-action-dock"
        className="flex sm:inline-flex items-stretch w-full sm:w-auto h-7 rounded-lg border border-zinc-200/80 dark:border-white/10 overflow-hidden shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 sm:ml-auto shrink-0"
      >
        <CopyButton
          text={unifiedPatchText}
          label={isFr ? 'Copier Patch' : 'Copy Patch'}
          copiedLabel={isFr ? 'Patch copié !' : 'Patch copied!'}
          variant="custom"
          size="sm"
          disabled={!hasContent || !unifiedPatchText}
          className="flex-1 sm:flex-initial h-full px-2.5 text-xs font-sans font-medium rounded-none bg-white dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-[color,background-color] duration-150 active:scale-[0.98]"
          onCopy={() => trackToolUsed('diff-checker', 'copy-patch')}
        />

        <DiffDownloadMenu
          onDownloadPatch={onDownloadPatch}
          onDownloadOriginal={onDownloadOriginal}
          onDownloadModified={onDownloadModified}
          disabled={!hasContent}
          variant="dock"
          isFr={isFr}
        />
      </div>
    </div>
  );
}
