import React from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import { getFileFormatIcon } from '@/lib/file-format-icon';
import { formatBytes } from '@/lib/utils';
import { IMAGE_FORMAT } from '@/lib/flip-rotate-format-logic';

export interface FlipRotateStudioHeaderProps {
  file: File;
  currentDims: { w: number; h: number; isSwapped: boolean } | null;
  rotation: number;
  hasTransform: boolean;
  onFullReset: () => void;
  onResetTransform: () => void;
  isFr: boolean;
  children?: React.ReactNode;
}

export function FlipRotateStudioHeader({
  file,
  currentDims,
  rotation,
  hasTransform,
  onFullReset,
  onResetTransform,
  isFr,
  children,
}: FlipRotateStudioHeaderProps) {
  const normRot = Math.round(rotation);
  const formattedAngle = normRot > 0 ? `+${normRot}°` : `${normRot}°`;

  return (
    <div
      data-testid="flip-rotate-studio-header"
      className="w-full flex items-center justify-between gap-3 pb-3.5 border-b border-zinc-200/80 dark:border-white/10 flex-wrap"
    >
      {/* 1. Gauche : Retour, Métadonnées et statut de rotation */}
      <div className="flex items-center gap-2.5 min-w-0">
        <ActionTooltip label={isFr ? "Changer d'image" : 'Change image'}>
          <button
            type="button"
            data-testid="flip-rotate-back-btn"
            onClick={onFullReset}
            aria-label={isFr ? "Changer d'image" : 'Change image'}
            className="flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shadow-2xs active:scale-[0.98] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </ActionTooltip>

        <img
          src={getFileFormatIcon(file, IMAGE_FORMAT.icon)}
          alt=""
          className="w-4 h-4 shrink-0 pointer-events-none select-none"
        />

        <div className="flex items-center gap-1.5 min-w-0 text-xs">
          <span
            className="font-medium text-zinc-900 dark:text-zinc-100 truncate max-w-[140px] sm:max-w-[220px]"
            title={file.name}
          >
            {file.name}
          </span>

          <span className="text-zinc-400 dark:text-zinc-500 font-mono text-[11px] shrink-0">
            {currentDims ? `${currentDims.w}×${currentDims.h}` : ''}
            {' · '}
            {formatBytes(file.size)}
          </span>

          {normRot !== 0 && (
            <span
              data-testid="flip-rotate-angle-badge"
              className="font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium shrink-0 ml-1"
            >
              {formattedAngle}
            </span>
          )}
        </div>

        {/* Bouton contextuel Réinitialiser l'orientation */}
        {hasTransform && (
          <ActionTooltip label={isFr ? "Rétablir l'image d'origine" : 'Reset to original'}>
            <button
              type="button"
              data-testid="flip-rotate-reset-transform-btn"
              onClick={onResetTransform}
              className="inline-flex items-center gap-1 h-7 px-2 text-[11px] font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors active:scale-[0.98] cursor-pointer shrink-0 ml-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isFr ? 'Réinitialiser' : 'Reset'}</span>
            </button>
          </ActionTooltip>
        )}
      </div>

      {/* 2. Droite : Actions Dock */}
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}
