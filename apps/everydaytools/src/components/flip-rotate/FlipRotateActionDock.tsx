import React from 'react';
import {
  RotateCcw,
  RotateCw,
  RefreshCw,
  FlipHorizontal,
  FlipVertical,
  Download,
  ChevronDown,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  type OutputFormat,
  FORMAT_OPTIONS,
} from '@/lib/flip-rotate-format-logic';

export interface FlipRotateActionDockProps {
  flipH: boolean;
  flipV: boolean;
  outputFormat: OutputFormat;
  isProcessing: boolean;
  disabled?: boolean;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onRotate180: () => void;
  onToggleFlipH: () => void;
  onToggleFlipV: () => void;
  onDownload: () => void;
  onOpenMoreActions?: () => void;
  onSelectFormat?: (format: OutputFormat) => void;
  isFr: boolean;
}

export function FlipRotateActionDock({
  flipH,
  flipV,
  outputFormat,
  isProcessing,
  disabled = false,
  onRotateLeft,
  onRotateRight,
  onRotate180,
  onToggleFlipH,
  onToggleFlipV,
  onDownload,
  onOpenMoreActions,
  onSelectFormat,
  isFr,
}: FlipRotateActionDockProps) {
  const currentFormatLabel =
    FORMAT_OPTIONS.find((f) => f.value === outputFormat)?.label ?? 'PNG';

  return (
    <div
      data-testid="flip-rotate-action-dock"
      className="flex items-center gap-2 flex-wrap"
    >
      {/* 1. Groupe Rotations par crans */}
      <div className="inline-flex items-center h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs p-0.5 gap-0.5">
        <ActionTooltip label={isFr ? 'Pivoter de 90° vers la gauche' : 'Rotate 90° counter-clockwise'}>
          <button
            type="button"
            data-testid="flip-rotate-left-btn"
            disabled={disabled || isProcessing}
            onClick={onRotateLeft}
            aria-label="-90°"
            className="flex items-center gap-1 h-7 px-2 rounded-md text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-[0.98] transition-colors cursor-pointer disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="font-mono text-[11px]">-90°</span>
          </button>
        </ActionTooltip>

        <ActionTooltip label={isFr ? 'Pivoter de 90° vers la droite' : 'Rotate 90° clockwise'}>
          <button
            type="button"
            data-testid="flip-rotate-right-btn"
            disabled={disabled || isProcessing}
            onClick={onRotateRight}
            aria-label="+90°"
            className="flex items-center gap-1 h-7 px-2 rounded-md text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-[0.98] transition-colors cursor-pointer disabled:opacity-40"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span className="font-mono text-[11px]">+90°</span>
          </button>
        </ActionTooltip>

        <ActionTooltip label={isFr ? 'Demi-tour à 180°' : 'Rotate 180°'}>
          <button
            type="button"
            data-testid="flip-rotate-180-btn"
            disabled={disabled || isProcessing}
            onClick={onRotate180}
            aria-label="180°"
            className="flex items-center gap-1 h-7 px-2 rounded-md text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-[0.98] transition-colors cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="font-mono text-[11px]">180°</span>
          </button>
        </ActionTooltip>
      </div>

      {/* 2. Groupe Miroirs (Flip H / V) */}
      <div className="inline-flex items-center h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs p-0.5 gap-0.5">
        <ActionTooltip label={isFr ? 'Miroir horizontal' : 'Flip horizontal'}>
          <button
            type="button"
            data-testid="flip-toggle-h-btn"
            disabled={disabled || isProcessing}
            onClick={onToggleFlipH}
            aria-pressed={flipH}
            aria-label={isFr ? 'Miroir horizontal' : 'Flip horizontal'}
            className={cn(
              'flex items-center justify-center h-7 w-7 rounded-md text-xs font-medium transition-colors cursor-pointer active:scale-[0.98] disabled:opacity-40',
              flipH
                ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold shadow-2xs'
                : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            )}
          >
            <FlipHorizontal className="w-3.5 h-3.5" />
          </button>
        </ActionTooltip>

        <ActionTooltip label={isFr ? 'Miroir vertical' : 'Flip vertical'}>
          <button
            type="button"
            data-testid="flip-toggle-v-btn"
            disabled={disabled || isProcessing}
            onClick={onToggleFlipV}
            aria-pressed={flipV}
            aria-label={isFr ? 'Miroir vertical' : 'Flip vertical'}
            className={cn(
              'flex items-center justify-center h-7 w-7 rounded-md text-xs font-medium transition-colors cursor-pointer active:scale-[0.98] disabled:opacity-40',
              flipV
                ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 font-semibold shadow-2xs'
                : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            )}
          >
            <FlipVertical className="w-3.5 h-3.5" />
          </button>
        </ActionTooltip>
      </div>

      {/* 3. Bouton Split Téléchargement avec sélection de format */}
      <div className="inline-flex items-stretch h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 overflow-hidden shrink-0">
        <button
          type="button"
          data-testid="flip-rotate-download-btn"
          disabled={disabled || isProcessing}
          onClick={onDownload}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{isFr ? 'Génération...' : 'Generating...'}</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5" />
              <span>{isFr ? "Télécharger l'image" : 'Download image'}</span>
            </>
          )}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              data-testid="flip-rotate-format-dropdown-btn"
              disabled={disabled || isProcessing}
              aria-label={isFr ? "Choisir le format d'export" : 'Choose export format'}
              className="flex items-center justify-center px-2 bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 p-1">
            <DropdownMenuLabel className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 border-b border-black/[0.05] dark:border-white/5">
              {isFr ? "Format d'exportation" : 'Export format'}
            </DropdownMenuLabel>
            {FORMAT_OPTIONS.map((fmt) => (
              <DropdownMenuItem
                key={fmt.value}
                onClick={() => onSelectFormat?.(fmt.value)}
                className={cn(
                  'flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-md cursor-pointer group hover:bg-zinc-100 dark:hover:bg-zinc-800',
                  outputFormat === fmt.value && 'bg-zinc-100/80 dark:bg-zinc-800/80 font-medium'
                )}
              >
                <div className="flex flex-col min-w-0">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Image {fmt.label}{' '}
                    <span className="font-mono text-[10px] text-zinc-500 font-normal">
                      (.{fmt.ext})
                    </span>
                  </span>
                </div>
                {outputFormat === fmt.value && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 4. Action Secondaire : Plus d'actions */}
      {onOpenMoreActions && (
        <button
          type="button"
          onClick={onOpenMoreActions}
          data-testid="flip-rotate-more-actions-btn"
          disabled={disabled || isProcessing}
          className="h-8 px-3 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer select-none disabled:opacity-40"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
          <span>{isFr ? "Plus d'actions" : 'More actions'}</span>
        </button>
      )}
    </div>
  );
}
