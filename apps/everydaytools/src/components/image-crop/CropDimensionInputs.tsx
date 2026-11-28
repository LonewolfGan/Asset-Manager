import React from 'react';
import { Lock, Unlock } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import type { CropRect } from '../../lib/image-crop-logic';

export interface CropDimensionInputsProps {
  crop: CropRect;
  origW: number;
  origH: number;
  aspectRatio: number | null;
  isRatioLocked: boolean;
  onDimensionChange: (w: number, h: number) => void;
  onToggleRatioLock?: (locked: boolean) => void;
  isFr?: boolean;
}

export function CropDimensionInputs({
  crop,
  origW,
  origH,
  aspectRatio,
  isRatioLocked,
  onDimensionChange,
  onToggleRatioLock,
  isFr = true,
}: CropDimensionInputsProps) {
  const currentW = Math.round(crop.w);
  const currentH = Math.round(crop.h);

  const handleWidthChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.FormEvent<HTMLInputElement>
  ) => {
    const val = parseInt((e.currentTarget as HTMLInputElement).value, 10);
    if (isNaN(val) || val <= 0) return;
    const clampedW = Math.max(10, Math.min(val, origW));

    let clampedH = currentH;
    if (isRatioLocked && aspectRatio && aspectRatio > 0) {
      clampedH = Math.max(10, Math.min(Math.round(clampedW / aspectRatio), origH));
    }

    onDimensionChange(clampedW, clampedH);
  };

  const handleHeightChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.FormEvent<HTMLInputElement>
  ) => {
    const val = parseInt((e.currentTarget as HTMLInputElement).value, 10);
    if (isNaN(val) || val <= 0) return;
    const clampedH = Math.max(10, Math.min(val, origH));

    let clampedW = currentW;
    if (isRatioLocked && aspectRatio && aspectRatio > 0) {
      clampedW = Math.max(10, Math.min(Math.round(clampedH * aspectRatio), origW));
    }

    onDimensionChange(clampedW, clampedH);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-mono">
          {isFr ? 'Dimensions personnalisées' : 'Custom Dimensions'}
        </label>
        <span className="text-[10px] font-mono text-zinc-400">
          max {origW}×{origH}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {/* Largeur */}
        <div className="relative flex-1">
          <input
            type="number"
            data-testid="crop-input-width"
            aria-label={isFr ? 'Largeur en pixels' : 'Width in pixels'}
            min={10}
            max={origW}
            value={currentW}
            onChange={handleWidthChange}
            onInput={handleWidthChange}
            className="w-full h-8 px-2.5 pr-7 text-xs font-mono font-medium rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/50 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-1 focus:ring-[var(--accent)] transition-[border-color,box-shadow,color,background-color] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-400 pointer-events-none">
            W
          </span>
        </div>

        {/* Verrou de proportion */}
        <ActionTooltip
          label={
            isRatioLocked
              ? isFr
                ? 'Proportions verrouillées (cliquer pour libérer)'
                : 'Aspect ratio locked (click to unlock)'
              : isFr
              ? 'Proportions libres (cliquer pour verrouiller)'
              : 'Aspect ratio unlocked (click to lock)'
          }
        >
          <button
            type="button"
            data-testid="crop-ratio-lock-btn"
            onClick={() => onToggleRatioLock?.(!isRatioLocked)}
            className={`flex items-center justify-center w-8 h-8 rounded-lg border transition-colors shrink-0 cursor-pointer active:scale-[0.98] ${
              isRatioLocked
                ? 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]'
                : 'border-zinc-200 dark:border-white/10 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            {isRatioLocked ? <Lock size={13} /> : <Unlock size={13} />}
          </button>
        </ActionTooltip>

        {/* Hauteur */}
        <div className="relative flex-1">
          <input
            type="number"
            data-testid="crop-input-height"
            aria-label={isFr ? 'Hauteur en pixels' : 'Height in pixels'}
            min={10}
            max={origH}
            value={currentH}
            onChange={handleHeightChange}
            onInput={handleHeightChange}
            className="w-full h-8 px-2.5 pr-7 text-xs font-mono font-medium rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-zinc-900/50 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-1 focus:ring-[var(--accent)] transition-[border-color,box-shadow,color,background-color] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-400 pointer-events-none">
            H
          </span>
        </div>
      </div>
    </div>
  );
}
