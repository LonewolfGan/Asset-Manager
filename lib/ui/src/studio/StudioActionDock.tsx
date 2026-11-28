import React from 'react';
import { Download, Loader2, SlidersHorizontal } from 'lucide-react';
import { cn } from '../utils';
import { StudioActionDockProps } from './types';

export const StudioActionDock: React.FC<StudioActionDockProps> = ({
  primaryLabel = 'Télécharger',
  processingLabel = 'Traitement...',
  onPrimaryClick,
  isProcessing = false,
  disabled = false,
  primaryIcon: PrimaryIcon = Download,
  moreActionsLabel = "Plus d'actions",
  onMoreActionsClick,
  className,
}) => {
  const isPrimaryDisabled = disabled || isProcessing;
  const isMoreActionsDisabled = disabled || isProcessing;

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-xl p-0.5 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-white/10 shrink-0 shadow-xs',
        className
      )}
      role="group"
      aria-label="Actions du studio"
    >
      {/* 1. Premier Segment : Action Principale (Télécharger / Appliquer) */}
      <button
        type="button"
        onClick={onPrimaryClick}
        disabled={isPrimaryDisabled}
        data-testid="studio-primary-action-btn"
        className={cn(
          'h-8 px-3.5 rounded-l-lg rounded-r-none text-xs font-semibold flex items-center gap-1.5 transition-transform duration-160 cursor-pointer select-none',
          isPrimaryDisabled
            ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed opacity-70'
            : 'bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white hover:opacity-95 active:scale-[0.98]'
        )}
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{processingLabel}</span>
          </>
        ) : (
          <>
            <PrimaryIcon className="w-3.5 h-3.5" />
            <span>{primaryLabel}</span>
          </>
        )}
      </button>

      {/* 2. Séparation 1px nette */}
      <div
        data-testid="studio-action-dock-divider"
        className="h-4 w-px bg-zinc-300 dark:bg-white/20 mx-0.5"
        aria-hidden="true"
      />

      {/* 3. Second Segment : Plus d'actions (NextActionModal) */}
      <button
        type="button"
        onClick={onMoreActionsClick}
        disabled={isMoreActionsDisabled}
        data-testid="studio-more-actions-btn"
        className={cn(
          'h-8 px-3 rounded-r-lg rounded-l-none text-xs font-medium flex items-center gap-1.5 transition-transform duration-160 cursor-pointer select-none',
          isMoreActionsDisabled
            ? 'text-zinc-400 dark:text-zinc-600 cursor-not-allowed opacity-60'
            : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-700/60 active:scale-[0.98]'
        )}
      >
        <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
        <span>{moreActionsLabel}</span>
      </button>
    </div>
  );
};
