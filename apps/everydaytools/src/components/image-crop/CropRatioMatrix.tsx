import React from 'react';
import { Smartphone, Monitor } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';

export interface CropRatioPreset {
  id: string;
  name: string;
  subFr: string;
  subEn: string;
  ratio: number | null;
  glyph: (className: string) => React.ReactNode;
}

export const CROP_RATIO_PRESETS: CropRatioPreset[] = [
  {
    id: 'free',
    name: 'Libre',
    subFr: 'Personnalisé',
    subEn: 'Custom',
    ratio: null,
    glyph: (cls) => (
      <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3" width="16" height="14" rx="2" strokeDasharray="2.5 2" />
      </svg>
    ),
  },
  {
    id: '1-1',
    name: '1:1',
    subFr: 'Carré',
    subEn: 'Square',
    ratio: 1,
    glyph: (cls) => (
      <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="3" width="14" height="14" rx="2" />
      </svg>
    ),
  },
  {
    id: '16-9',
    name: '16:9',
    subFr: 'Paysage',
    subEn: 'Screen',
    ratio: 16 / 9,
    glyph: (cls) => (
      <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="1" y="4.5" width="18" height="11" rx="2" />
      </svg>
    ),
  },
  {
    id: '9-16',
    name: '9:16',
    subFr: 'Story',
    subEn: 'Story',
    ratio: 9 / 16,
    glyph: (cls) => (
      <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="4.5" y="1" width="11" height="18" rx="2" />
      </svg>
    ),
  },
  {
    id: '4-5',
    name: '4:5',
    subFr: 'Portrait',
    subEn: 'Portrait',
    ratio: 4 / 5,
    glyph: (cls) => (
      <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="2" width="14" height="16" rx="2" />
      </svg>
    ),
  },
  {
    id: '4-3',
    name: '4:3',
    subFr: 'Standard',
    subEn: 'Classic',
    ratio: 4 / 3,
    glyph: (cls) => (
      <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3.5" width="16" height="13" rx="2" />
      </svg>
    ),
  },
  {
    id: '3-2',
    name: '3:2',
    subFr: 'Reflex',
    subEn: '35mm',
    ratio: 3 / 2,
    glyph: (cls) => (
      <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="1.5" y="3.5" width="17" height="13" rx="2" />
      </svg>
    ),
  },
  {
    id: '2-3',
    name: '2:3',
    subFr: 'Affiche',
    subEn: 'Poster',
    ratio: 2 / 3,
    glyph: (cls) => (
      <svg className={cls} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3.5" y="1.5" width="13" height="17" rx="2" />
      </svg>
    ),
  },
];

export interface CropRatioMatrixProps {
  aspectRatio: number | null;
  onSelectRatio: (ratio: number | null) => void;
  onSwapOrientation: () => void;
  isFr?: boolean;
}

export function CropRatioMatrix({
  aspectRatio,
  onSelectRatio,
  onSwapOrientation,
  isFr = true,
}: CropRatioMatrixProps) {
  const isLandscape = aspectRatio !== null && aspectRatio > 1;
  const isPortrait = aspectRatio !== null && aspectRatio < 1;
  const canSwap = aspectRatio !== null && aspectRatio !== 1;

  const handleOrientationClick = (target: 'landscape' | 'portrait') => {
    if (!canSwap) return;
    if (target === 'landscape' && isPortrait) {
      onSwapOrientation();
    } else if (target === 'portrait' && isLandscape) {
      onSwapOrientation();
    }
  };

  const isPresetActive = (presetRatio: number | null) => {
    if (aspectRatio === null && presetRatio === null) return true;
    if (aspectRatio === null || presetRatio === null) return false;
    return Math.abs(aspectRatio - presetRatio) < 0.01;
  };

  return (
    <div data-testid="crop-ratio-matrix" className="space-y-3">
      {/* En-tête avec Switch tactile d'orientation intégré */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-mono">
          {isFr ? 'Format de recadrage' : 'Aspect Ratio'}
        </span>

        {/* Switch tactile Paysage / Portrait */}
        <div
          className={`inline-flex items-center h-6 rounded-md border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs transition-opacity ${
            canSwap ? 'opacity-100' : 'opacity-40 pointer-events-none'
          }`}
        >
          <ActionTooltip label={isFr ? 'Orientation Paysage' : 'Landscape orientation'}>
            <button
              type="button"
              data-testid="crop-orientation-landscape"
              onClick={() => handleOrientationClick('landscape')}
              className={`flex items-center gap-1 h-5 px-1.5 rounded-xs text-[10px] font-medium transition-colors cursor-pointer ${
                isLandscape
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Monitor size={11} />
              <span>{isFr ? 'Paysage' : 'Land'}</span>
            </button>
          </ActionTooltip>

          <ActionTooltip label={isFr ? 'Orientation Portrait' : 'Portrait orientation'}>
            <button
              type="button"
              data-testid="crop-orientation-portrait"
              onClick={() => handleOrientationClick('portrait')}
              className={`flex items-center gap-1 h-5 px-1.5 rounded-xs text-[10px] font-medium transition-colors cursor-pointer ${
                isPortrait
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Smartphone size={11} />
              <span>{isFr ? 'Portrait' : 'Port'}</span>
            </button>
          </ActionTooltip>
        </div>
      </div>

      {/* Grille tactile de cartes de ratios 2×4 */}
      <div className="grid grid-cols-2 gap-2">
        {CROP_RATIO_PRESETS.map((preset) => {
          const active = isPresetActive(preset.ratio);
          return (
            <button
              key={preset.id}
              type="button"
              data-testid={`crop-ratio-${preset.id}`}
              data-ratio-id={preset.name}
              onClick={() => onSelectRatio(preset.ratio)}
              className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-[color,background-color,border-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)] font-semibold shadow-2xs ring-1 ring-[var(--accent)]/30'
                  : 'border-zinc-200/80 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/20 bg-white/70 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 hover:bg-neutral-50 dark:hover:bg-zinc-800/80'
              }`}
            >
              <div
                className={`w-5 h-5 flex items-center justify-center shrink-0 ${
                  active ? 'text-[var(--accent)]' : 'text-zinc-400 dark:text-zinc-500'
                }`}
              >
                {preset.glyph('w-4 h-4')}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold leading-tight">{preset.name}</span>
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-normal leading-tight truncate">
                  {isFr ? preset.subFr : preset.subEn}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
