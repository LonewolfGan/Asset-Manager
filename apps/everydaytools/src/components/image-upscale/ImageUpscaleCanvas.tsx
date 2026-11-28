import React from 'react';
import { Loader2 } from 'lucide-react';
import type { LoupePosition } from '@/hooks/use-image-upscale-loupe';
import type { UpscaleDimensions } from '@/lib/image-upscale-logic';

export interface ImageUpscaleCanvasProps {
  previewUrl: string | null;
  stageImageRef: React.RefObject<HTMLImageElement | null>;
  isLoupeActive: boolean;
  loupePos: LoupePosition | null;
  isProcessing: boolean;
  scale: 2 | 4;
  targetDims: UpscaleDimensions;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerLeave: () => void;
  isFr: boolean;
}

export function ImageUpscaleCanvas({
  previewUrl,
  stageImageRef,
  isLoupeActive,
  loupePos,
  isProcessing,
  scale,
  targetDims,
  onPointerMove,
  onPointerLeave,
  isFr,
}: ImageUpscaleCanvasProps) {
  return (
    <div
      className="relative w-full rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] overflow-hidden flex flex-col items-center justify-center min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] select-none p-4 sm:p-6"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {/* Image Source dans son atelier sans encombrement */}
      <div className="relative my-auto flex items-center justify-center max-w-full">
        {previewUrl && (
          <img
            ref={stageImageRef}
            src={previewUrl}
            alt={isFr ? 'Aperçu source' : 'Source preview'}
            className="max-h-[420px] sm:max-h-[500px] w-auto max-w-full object-contain rounded-xl shadow-xs select-none"
          />
        )}

        {/* Loupe optique de précision (2.5x) */}
        {isLoupeActive && loupePos && previewUrl && (
          <div
            data-testid="upscale-loupe"
            className="fixed pointer-events-none z-50 w-44 h-44 rounded-full border-2 border-white dark:border-zinc-200 shadow-2xl overflow-hidden bg-black"
            style={{
              left: loupePos.x - 88,
              top: loupePos.y - 88,
            }}
          >
            <div
              className="w-full h-full"
              style={{
                backgroundImage: `url(${previewUrl})`,
                backgroundRepeat: 'no-repeat',
                backgroundSize: `${stageImageRef.current ? stageImageRef.current.clientWidth * 2.5 : 440}px ${
                  stageImageRef.current ? stageImageRef.current.clientHeight * 2.5 : 440
                }px`,
                backgroundPosition: `${-(
                  loupePos.relX * (stageImageRef.current ? stageImageRef.current.clientWidth * 2.5 : 440) - 88
                )}px ${-(
                  loupePos.relY * (stageImageRef.current ? stageImageRef.current.clientHeight * 2.5 : 440) - 88
                )}px`,
                imageRendering: 'pixelated',
              }}
            />
            {/* Réticule de visée */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
              <div className="w-4 h-px bg-white" />
              <div className="h-4 w-px bg-white absolute" />
            </div>
          </div>
        )}

        {/* Overlay de traitement pendant le rendu */}
        {isProcessing && (
          <div
            data-testid="upscale-processing-overlay"
            className="absolute inset-0 bg-zinc-950/85 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center text-white gap-3 z-30 p-6"
          >
            <Loader2 className="w-10 h-10 animate-spin text-zinc-100" />
            <div className="text-center space-y-1">
              <p className="text-base font-semibold text-zinc-100">
                {isFr
                  ? `Agrandissement en ${scale}x en cours...`
                  : `Upscaling to ${scale}x in progress...`}
              </p>
              <p className="text-sm text-zinc-400 font-mono">
                {targetDims.targetW} × {targetDims.targetH} px
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
