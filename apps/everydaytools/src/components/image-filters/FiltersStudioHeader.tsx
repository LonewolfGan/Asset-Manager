import React from 'react';
import { ArrowLeft, Columns, Maximize2 } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import { getFileFormatIcon } from '@/lib/file-format-icon';
import { formatBytes, cn } from '@/lib/utils';
import type { ConversionFormat } from '@/components/conversion';
import type { OutputFormat, FormatOption } from '@/lib/image-filters-export';
import { FiltersActionDock } from './FiltersActionDock';

export interface FiltersStudioHeaderProps {
  file: File;
  originalDims: { w: number; h: number } | null;
  imageFormat: ConversionFormat;
  viewMode: 'split' | 'direct';
  onViewModeChange: (mode: 'split' | 'direct') => void;
  onFullReset: () => void;
  isExporting: boolean;
  onExportWithFormat: (format: OutputFormat) => void;
  onFastExport?: () => void;
  onOpenMoreActions?: () => void;
  formatOptions: FormatOption[];
  isFr: boolean;
}

export function FiltersStudioHeader({
  file,
  originalDims,
  imageFormat,
  viewMode,
  onViewModeChange,
  onFullReset,
  isExporting,
  onExportWithFormat,
  onFastExport,
  onOpenMoreActions,
  formatOptions,
  isFr,
}: FiltersStudioHeaderProps) {
  return (
    <div
      data-testid="filters-studio-header"
      className="w-full flex items-center justify-between gap-3 pb-3.5 border-b border-zinc-200/80 dark:border-white/10 flex-wrap"
    >
      {/* 1. Gauche : Retour Dropzone & Informations sur l'image */}
      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2.5 min-w-0 order-1">
        <div className="flex items-center gap-2.5 min-w-0">
          <ActionTooltip label={isFr ? "Changer d'image (Échap)" : 'Change photo (Esc)'}>
            <button
              type="button"
              data-testid="filters-back-btn"
              onClick={onFullReset}
              className="flex items-center gap-1.5 h-8 px-2 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isFr ? "Changer d'image" : 'Change image'}
              </span>
            </button>
          </ActionTooltip>

          <div className="h-5 w-px bg-zinc-200 dark:bg-white/10 shrink-0" />

          <div className="flex items-center gap-2 min-w-0">
            <img
              src={getFileFormatIcon(file, imageFormat.icon)}
              alt="Format"
              className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0 drop-shadow-2xs"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate max-w-[130px] sm:max-w-[200px] leading-tight">
                {file.name}
              </span>
              <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 leading-tight">
                {originalDims ? `${originalDims.w}×${originalDims.h} · ` : ''}
                {formatBytes(file.size)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Centre : Mode de comparaison Viewport (Tactile & Réactif) */}
      <div className="w-full sm:w-auto flex items-center justify-center order-2 lg:order-2">
        <div className="inline-flex items-center h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs shrink-0">
          <button
            type="button"
            data-testid="viewmode-split-btn"
            onClick={() => onViewModeChange('split')}
            className={cn(
              'flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium transition-[color,background-color,box-shadow,transform] duration-150 cursor-pointer active:scale-[0.98]',
              viewMode === 'split'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
            )}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>{isFr ? 'Avant / Après' : 'Before / After'}</span>
          </button>
          <button
            type="button"
            data-testid="viewmode-direct-btn"
            onClick={() => onViewModeChange('direct')}
            className={cn(
              'flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium transition-[color,background-color,box-shadow,transform] duration-150 cursor-pointer active:scale-[0.98]',
              viewMode === 'direct'
                ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
            )}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{isFr ? 'Vue Directe' : 'Direct View'}</span>
          </button>
        </div>
      </div>

      {/* 3. Droite : Action Dock unifié */}
      <div className="w-full lg:w-auto order-3 lg:order-3">
        <FiltersActionDock
          isExporting={isExporting}
          onExportWithFormat={onExportWithFormat}
          onFastExport={onFastExport}
          onOpenMoreActions={onOpenMoreActions}
          formatOptions={formatOptions}
          isFr={isFr}
        />
      </div>
    </div>
  );
}
