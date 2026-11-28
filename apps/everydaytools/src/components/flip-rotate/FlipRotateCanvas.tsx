import React from 'react';
import { RotateCw } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import { getTransformCss } from '@/lib/flip-rotate-logic';

export interface FlipRotateCanvasProps {
  previewUrl: string;
  imgRef: React.RefObject<HTMLImageElement | null>;
  rotation: number;
  flipH: boolean;
  flipV: boolean;
  isDraggingRotation: boolean;
  currentDims: { w: number; h: number; isSwapped: boolean } | null;
  isFr: boolean;
  onRotatePointerDown: (e: React.PointerEvent) => void;
  onRotatePointerMove: (e: React.PointerEvent) => void;
  onRotatePointerUp: (e: React.PointerEvent) => void;
}

export function FlipRotateCanvas({
  previewUrl,
  imgRef,
  rotation,
  flipH,
  flipV,
  isDraggingRotation,
  currentDims,
  isFr,
  onRotatePointerDown,
  onRotatePointerMove,
  onRotatePointerUp,
}: FlipRotateCanvasProps) {
  const normRot = Math.round(rotation);
  const formattedAngle = normRot > 0 ? `+${normRot}°` : `${normRot}°`;

  return (
    <div
      data-testid="flip-rotate-canvas"
      className="relative w-full min-h-[460px] sm:min-h-[560px] lg:min-h-[640px] rounded-2xl border border-zinc-200/80 dark:border-white/10 bg-zinc-50/70 dark:bg-zinc-950/70 p-6 sm:p-12 flex items-center justify-center overflow-hidden select-none transition-colors"
      style={{
        backgroundImage: `radial-gradient(circle, var(--dot-color, rgba(0, 0, 0, 0.08)) 1px, transparent 1px)`,
        backgroundSize: '20px 20px',
      }}
    >
      <style>{`
        :root { --dot-color: rgba(0, 0, 0, 0.08); }
        .dark { --dot-color: rgba(255, 255, 255, 0.08); }
      `}</style>

      {/* Conteneur avec transformation géométrique GPU fluide */}
      <div className="relative z-10 flex items-center justify-center">
        <div
          data-testid="flip-rotate-transform-wrapper"
          style={{
            transform: getTransformCss(rotation, flipH, flipV),
            transition: isDraggingRotation
              ? 'none'
              : 'transform 300ms cubic-bezier(0.32, 0.72, 0, 1)',
          }}
          className="relative inline-flex items-center justify-center select-none will-change-transform"
        >
          {/* Image affichée */}
          <img
            ref={imgRef}
            data-testid="flip-rotate-preview-img"
            src={previewUrl}
            alt={isFr ? 'Prévisualisation' : 'Preview'}
            draggable={false}
            className={`${
              currentDims?.isSwapped
                ? 'max-w-[420px] sm:max-w-[500px] max-h-[580px] sm:max-h-[660px]'
                : 'max-w-full max-h-[460px] sm:max-h-[560px]'
            } object-contain rounded-lg shadow-sm select-none pointer-events-none`}
          />

          {/* Poignée de rotation manuelle directe (préservée & sublimée) */}
          <div className="absolute -top-11 left-1/2 -translate-x-1/2 flex flex-col items-center z-30 group">
            <ActionTooltip
              label={
                isFr
                  ? 'Glisser pour faire pivoter manuellement (Maintenir Shift pour pas de 15°)'
                  : 'Drag to rotate manually (Hold Shift for 15° steps)'
              }
            >
              <div
                role="slider"
                data-testid="flip-rotate-handle"
                tabIndex={0}
                aria-label={isFr ? 'Faire pivoter manuellement' : 'Rotate manually'}
                aria-valuenow={normRot}
                aria-valuemin={-180}
                aria-valuemax={180}
                onPointerDown={onRotatePointerDown}
                onPointerMove={onRotatePointerMove}
                onPointerUp={onRotatePointerUp}
                onPointerCancel={onRotatePointerUp}
                className={`w-7 h-7 rounded-full bg-white dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-100 shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-110 active:scale-95 transition-transform touch-none select-none ${
                  isDraggingRotation
                    ? 'cursor-grabbing scale-110 ring-4 ring-zinc-900/15 dark:ring-zinc-100/20'
                    : ''
                }`}
              >
                <RotateCw className="w-3.5 h-3.5 text-zinc-900 dark:text-zinc-100 pointer-events-none" />
              </div>
            </ActionTooltip>
            {/* Tige de liaison subtile */}
            <div className="w-0.5 h-4 bg-zinc-400/50 dark:bg-zinc-500/50" />
          </div>

          {/* Indicateur flottant d'angle lors du glisser-déposer */}
          {isDraggingRotation && (
            <div
              data-testid="flip-rotate-drag-pill"
              className="absolute -top-18 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-zinc-950 dark:bg-zinc-100 text-white dark:text-zinc-950 font-mono text-xs font-semibold shadow-lg pointer-events-none z-40 whitespace-nowrap"
            >
              {formattedAngle}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
