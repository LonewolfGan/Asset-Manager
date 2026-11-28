import React from 'react';
import { Maximize2, Download, Sliders, Columns, Eye, ZoomIn, Loader2 } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import { calculateUpscaleDimensions } from '@/lib/image-upscale-logic';

export interface ImageUpscaleActionDockProps {
  isResult: boolean;
  scale: 2 | 4;
  onScaleChange: (scale: 2 | 4) => void;
  origDims: { w: number; h: number } | null;
  isLoupeActive: boolean;
  onToggleLoupe: () => void;
  isProcessing: boolean;
  onUpscale: () => void;
  viewMode: 'split' | 'side-by-side' | 'single';
  onViewModeChange: (mode: 'split' | 'side-by-side' | 'single') => void;
  onDownload: () => void;
  isFr: boolean;
}

export function ImageUpscaleActionDock({
  isResult,
  scale,
  onScaleChange,
  origDims,
  isLoupeActive,
  onToggleLoupe,
  isProcessing,
  onUpscale,
  viewMode,
  onViewModeChange,
  onDownload,
  isFr,
}: ImageUpscaleActionDockProps) {
  const dims2x = origDims
    ? calculateUpscaleDimensions(origDims.w, origDims.h, 2)
    : { targetW: 0, targetH: 0 };
  const dims4x = origDims
    ? calculateUpscaleDimensions(origDims.w, origDims.h, 4)
    : { targetW: 0, targetH: 0 };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {!isResult ? (
        /* ─── SCÈNE 2 : SÉLECTION D'ÉCHELLE & CTA PRINCIPAL ORANGE ─── */
        <>
          {/* Sélecteur d'échelle 2x / 4x */}
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-850 rounded-lg p-0.5 border border-zinc-200/80 dark:border-white/10">
            <button
              type="button"
              data-testid="scale-2x-btn"
              onClick={() => onScaleChange(2)}
              className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                scale === 2
                  ? 'bg-white dark:bg-zinc-750 text-zinc-950 dark:text-zinc-50 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
              }`}
            >
              <span>2x</span>
              <span className="text-[10px] text-zinc-400 font-mono hidden sm:inline">
                ({dims2x.targetW}×{dims2x.targetH})
              </span>
            </button>
            <button
              type="button"
              data-testid="scale-4x-btn"
              onClick={() => onScaleChange(4)}
              className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                scale === 4
                  ? 'bg-white dark:bg-zinc-750 text-zinc-950 dark:text-zinc-50 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
              }`}
            >
              <span>4x</span>
              <span className="text-[10px] text-zinc-400 font-mono hidden sm:inline">
                ({dims4x.targetW}×{dims4x.targetH})
              </span>
            </button>
          </div>

          {/* Commande Loupe optique */}
          <ActionTooltip label={isLoupeActive ? (isFr ? 'Désactiver la loupe' : 'Disable magnifier') : (isFr ? 'Activer la loupe de détail' : 'Enable detail magnifier')}>
            <button
              type="button"
              data-testid="upscale-loupe-btn"
              onClick={onToggleLoupe}
              className={`h-8 px-2.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] border shadow-2xs ${
                isLoupeActive
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 border-zinc-900 dark:border-zinc-100 font-semibold'
                  : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-100 border-zinc-200/80 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-zinc-800'
              }`}
              aria-label={isFr ? 'Loupe de détail' : 'Detail magnifier'}
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isFr ? 'Loupe' : 'Loupe'}</span>
            </button>
          </ActionTooltip>

          {/* Bouton d'action principal CTA - Couleur Orange Signature [var(--accent)] */}
          <button
            type="button"
            data-testid="upscale-primary-cta"
            onClick={onUpscale}
            disabled={isProcessing}
            className="flex items-center gap-2 h-8 px-4 rounded-lg text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:opacity-50 disabled:pointer-events-none shadow-2xs active:scale-[0.98] transition-colors cursor-pointer select-none"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-current" />
                <span>{isFr ? 'Agrandissement...' : 'Upscaling...'}</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>
                  {isFr ? `Agrandir en ${scale}x` : `Upscale to ${scale}x`}
                </span>
              </>
            )}
          </button>
        </>
      ) : (
        /* ─── SCÈNE 3 : MODE D'INSPECTION & TÉLÉCHARGEMENT ORANGE ─── */
        <>
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-850 rounded-lg p-0.5 border border-zinc-200/80 dark:border-white/10">
            <button
              type="button"
              data-testid="view-split-btn"
              onClick={() => onViewModeChange('split')}
              aria-label={isFr ? 'Avant / Après' : 'Before / After'}
              className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                viewMode === 'split'
                  ? 'bg-white dark:bg-zinc-750 text-zinc-950 dark:text-zinc-50 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isFr ? 'Avant / Après' : 'Before / After'}</span>
            </button>
            <button
              type="button"
              data-testid="view-side-by-side-btn"
              onClick={() => onViewModeChange('side-by-side')}
              aria-label={isFr ? 'Côte à côte' : 'Side by side'}
              className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                viewMode === 'side-by-side'
                  ? 'bg-white dark:bg-zinc-750 text-zinc-950 dark:text-zinc-50 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isFr ? 'Côte à côte' : 'Side by side'}</span>
            </button>
            <button
              type="button"
              data-testid="view-single-btn"
              onClick={() => onViewModeChange('single')}
              aria-label={isFr ? 'Image finale' : 'Final image'}
              className={`h-7 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] ${
                viewMode === 'single'
                  ? 'bg-white dark:bg-zinc-750 text-zinc-950 dark:text-zinc-50 shadow-2xs font-semibold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isFr ? 'Image finale' : 'Final image'}</span>
            </button>
          </div>

          <button
            type="button"
            data-testid="upscale-download-btn"
            onClick={onDownload}
            className="flex items-center gap-2 h-8 px-4 rounded-lg text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] shadow-2xs active:scale-[0.98] transition-colors cursor-pointer select-none"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isFr ? 'Télécharger' : 'Download'}</span>
          </button>
        </>
      )}
    </div>
  );
}
