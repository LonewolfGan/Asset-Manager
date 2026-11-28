import React from 'react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import { formatBytes, cn } from '@/lib/utils';
import { getFileFormatIcon } from '@/lib/file-format-icon';
import { WatermarkActionDock } from './WatermarkActionDock';

export interface WatermarkStudioHeaderProps {
  file: File;
  originalDims: { w: number; h: number } | null;
  sourceFormatIcon: string;
  onFullReset: () => void;
  isHoldingOriginal: boolean;
  onToggleOriginal: () => void;
  isExporting: boolean;
  onExportWithFormat: (format: 'png' | 'jpeg' | 'webp') => void;
  onFastExport?: () => void;
  isFr: boolean;
}

export function WatermarkStudioHeader({
  file,
  originalDims,
  sourceFormatIcon,
  onFullReset,
  isHoldingOriginal,
  onToggleOriginal,
  isExporting,
  onExportWithFormat,
  onFastExport,
  isFr,
}: WatermarkStudioHeaderProps) {
  return (
    <div
      data-testid="watermark-studio-header"
      className="w-full flex items-center justify-between gap-3 pb-3.5 border-b border-zinc-200/80 dark:border-white/10 flex-wrap"
    >
      {/* 1. Gauche : Retour Dropzone & Informations sur l'image source */}
      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2.5 min-w-0 order-1">
        <div className="flex items-center gap-2.5 min-w-0">
          <ActionTooltip label={isFr ? "Changer d'image" : 'Change image'}>
            <button
              type="button"
              onClick={onFullReset}
              className="flex items-center gap-1.5 h-8 px-2 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isFr ? "Changer d'image" : 'Change image'}</span>
            </button>
          </ActionTooltip>

          <div className="h-5 w-px bg-zinc-200 dark:bg-white/10 shrink-0" />

          <div className="flex items-center gap-2 min-w-0">
            <img
              src={getFileFormatIcon(file, sourceFormatIcon)}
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

      {/* 2. Centre : Bouton Comparateur Original / Filigrane (Non-intrusif & Accessible) */}
      <div className="w-full sm:w-auto flex items-center justify-center order-2 lg:order-2">
        <ActionTooltip
          label={
            isFr
              ? 'Basculer entre vue originale et vue filigranée (Raccourci Espace)'
              : 'Toggle between original and watermarked view (Space shortcut)'
          }
        >
          <button
            type="button"
            data-testid="watermark-compare-toggle"
            aria-pressed={isHoldingOriginal}
            onClick={onToggleOriginal}
            className={cn(
              'h-8 px-2.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-[color,background-color,box-shadow,transform] duration-150 cursor-pointer select-none active:scale-[0.98]',
              isHoldingOriginal
                ? 'bg-zinc-200/90 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 font-semibold shadow-2xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
            )}
          >
            {isHoldingOriginal ? (
              <EyeOff className="w-3.5 h-3.5 text-zinc-700 dark:text-zinc-300" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            )}
            <span>
              {isHoldingOriginal
                ? isFr
                  ? 'Original affiché'
                  : 'Original shown'
                : isFr
                  ? 'Voir sans filigrane'
                  : 'View without watermark'}
            </span>
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded border border-zinc-200/80 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400">
              {isFr ? 'Espace' : 'Space'}
            </kbd>
          </button>
        </ActionTooltip>
      </div>

      {/* 3. Droite : Action Dock unifié */}
      <div className="w-full lg:w-auto order-3 lg:order-3">
        <WatermarkActionDock
          isExporting={isExporting}
          onExportWithFormat={onExportWithFormat}
          onFastExport={onFastExport}
          isFr={isFr}
        />
      </div>
    </div>
  );
}
