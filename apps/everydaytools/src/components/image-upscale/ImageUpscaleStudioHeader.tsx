import React from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { getFileFormatIcon } from '@/lib/file-format-icon';
import { IMAGE_FORMAT, formatBytes, type UpscaleDimensions } from '@/lib/image-upscale-logic';

export interface ImageUpscaleStudioHeaderProps {
  file: File;
  origDims: { w: number; h: number } | null;
  targetDims: UpscaleDimensions;
  scale: 2 | 4;
  isResult: boolean;
  onFullReset: () => void;
  onBackToEditor: () => void;
  isFr: boolean;
  children?: React.ReactNode;
}

export function ImageUpscaleStudioHeader({
  file,
  origDims,
  targetDims,
  scale,
  isResult,
  onFullReset,
  onBackToEditor,
  isFr,
  children,
}: ImageUpscaleStudioHeaderProps) {
  const iconUrl = getFileFormatIcon(file, IMAGE_FORMAT.icon);

  return (
    <div
      data-testid="image-upscale-studio-header"
      className="w-full flex items-center justify-between gap-3 pb-3.5 border-b border-zinc-200/80 dark:border-white/10 flex-wrap"
    >
      {/* Côté Gauche : Bouton Retour Déboxé + Métadonnées Fichier + Bouton Réajuster */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          data-testid="upscale-back-btn"
          onClick={onFullReset}
          aria-label={isFr ? "Changer d'image" : 'Change image'}
          className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 active:scale-[0.98] transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {isFr ? "Changer d'image" : 'Change image'}
          </span>
        </button>

        <div className="h-4 w-px bg-black/[0.08] dark:bg-white/10 shrink-0 mx-0.5" />

        <div className="flex items-center gap-2 min-w-0">
          <img
            src={iconUrl}
            alt="Format"
            className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0 drop-shadow-xs"
          />

          <span
            className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate max-w-[140px] sm:max-w-[220px]"
            title={file.name}
          >
            {file.name}
          </span>

          <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 shrink-0">
            {isResult ? (
              <span className="text-zinc-900 dark:text-zinc-200 font-medium">
                {targetDims.targetW}×{targetDims.targetH} · {scale}x
              </span>
            ) : (
              <span>
                {origDims ? `(${origDims.w}×${origDims.h}) · ` : ''}
              </span>
            )}
            {' '}
            {formatBytes(file.size)}
          </span>
        </div>

        {/* Bouton Réajuster en mode Résultat */}
        {isResult && (
          <button
            type="button"
            data-testid="upscale-reconfig-btn"
            onClick={onBackToEditor}
            className="flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 bg-zinc-100 dark:bg-zinc-850 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200/80 dark:border-white/10 active:scale-[0.98] transition-colors cursor-pointer shrink-0 ml-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isFr ? 'Réajuster' : 'Readjust'}</span>
          </button>
        )}
      </div>

      {/* Côté Droit : Dock d'Action Intégré */}
      {children && <div className="flex items-center gap-2 flex-wrap">{children}</div>}
    </div>
  );
}
