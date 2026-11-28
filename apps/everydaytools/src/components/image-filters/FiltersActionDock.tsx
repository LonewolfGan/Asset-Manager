import React from 'react';
import { Download, ChevronDown, Loader2, SlidersHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import type { OutputFormat, FormatOption } from '@/lib/image-filters-export';

export interface FiltersActionDockProps {
  isExporting: boolean;
  onExportWithFormat: (format: OutputFormat) => void;
  onFastExport?: () => void;
  onOpenMoreActions?: () => void;
  formatOptions: FormatOption[];
  isFr: boolean;
}

export function FiltersActionDock({
  isExporting,
  onExportWithFormat,
  onFastExport,
  onOpenMoreActions,
  formatOptions,
  isFr,
}: FiltersActionDockProps) {
  const handlePrimaryClick = () => {
    if (isExporting) return;
    if (onFastExport) {
      onFastExport();
    } else {
      onExportWithFormat('image/png');
    }
  };

  return (
    <div
      data-testid="filters-action-dock"
      className="w-full lg:w-auto inline-flex items-stretch h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 overflow-hidden shrink-0"
    >
      {/* 1. Bouton Action Rapide Exporter (PNG par défaut) */}
      <button
        type="button"
        data-testid="filters-fast-export"
        disabled={isExporting}
        onClick={handlePrimaryClick}
        className="flex-1 lg:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
      >
        {isExporting ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{isFr ? 'Exportation...' : 'Exporting...'}</span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5" />
            <span>{isFr ? 'Exporter' : 'Export'}</span>
          </>
        )}
      </button>

      {/* 2. Menu Déroulant des Formats (PNG, JPEG, WebP) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-testid="filters-dock-dropdown-trigger"
            disabled={isExporting}
            aria-label={isFr ? "Choisir le format d'export" : 'Choose export format'}
            className="flex items-center justify-center px-2 bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 p-1">
          <DropdownMenuLabel className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 border-b border-black/[0.05] dark:border-white/5">
            {isFr ? "Format d'exportation" : 'Export format'}
          </DropdownMenuLabel>
          {formatOptions.map((fmt) => (
            <DropdownMenuItem
              key={fmt.value}
              onClick={() => onExportWithFormat(fmt.value)}
              className="flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-md cursor-pointer group hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Image {fmt.label}{' '}
                  <span className="font-mono text-[10px] text-zinc-500 font-normal">
                    (.{fmt.ext})
                  </span>
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {fmt.description}
                </span>
              </div>
              <Download className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[var(--accent)] transition-colors shrink-0" />
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 3. Action Secondaire : Plus d'actions */}
      {onOpenMoreActions && (
        <button
          type="button"
          onClick={onOpenMoreActions}
          data-testid="filters-more-actions-btn"
          disabled={isExporting}
          className="flex items-center gap-1.5 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer select-none disabled:opacity-40"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
          <span>{isFr ? "Plus d'actions" : 'More actions'}</span>
        </button>
      )}
    </div>
  );
}
