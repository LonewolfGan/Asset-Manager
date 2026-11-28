import React from 'react';
import { CompareReveal } from '@/components/ui/compare-reveal';
import type { UpscaleDimensions } from '@/lib/image-upscale-logic';

export interface ImageUpscaleResultViewProps {
  viewMode: 'split' | 'side-by-side' | 'single';
  previewUrl: string | null;
  resultUrl: string | null;
  origDims: { w: number; h: number } | null;
  targetDims: UpscaleDimensions;
  scale: 2 | 4;
  isFr: boolean;
}

export function ImageUpscaleResultView({
  viewMode,
  previewUrl,
  resultUrl,
  origDims,
  targetDims,
  scale,
  isFr,
}: ImageUpscaleResultViewProps) {
  return (
    <div className="w-full rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] p-4 sm:p-8 min-h-[460px] sm:min-h-[540px] lg:min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Mode A : Curseur Split-Screen Draggable avec CompareReveal */}
      {viewMode === 'split' && previewUrl && resultUrl && (
        <div className="w-full flex items-center justify-center">
          <CompareReveal
            className="w-full aspect-[16/10] min-h-[460px] sm:min-h-[540px] max-h-[700px] rounded-xl shadow-lg border border-black/10 dark:border-white/10"
            before={{ src: previewUrl, alt: isFr ? 'Avant' : 'Before' }}
            after={{
              src: resultUrl,
              alt: isFr ? 'Après' : 'After',
            }}
            labels={[
              isFr ? 'Avant' : 'Before',
              isFr ? 'Après' : 'After',
            ]}
            defaultPosition={50}
            introSweep={true}
            snapOnDoubleClick={50}
          />
        </div>
      )}

      {/* Mode B : Côte à côte */}
      {viewMode === 'side-by-side' && (
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 text-center">
            <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              {isFr ? 'Original' : 'Original'} ({origDims?.w} × {origDims?.h} px)
            </div>
            <div className="rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/40 aspect-[4/3] flex items-center justify-center p-3">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Original"
                  className="w-full h-full max-h-full max-w-full object-contain rounded"
                />
              )}
            </div>
          </div>

          <div className="space-y-2 text-center">
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {isFr ? `Agrandie ${scale}x` : `Upscaled ${scale}x`} ({targetDims.targetW} × {targetDims.targetH} px)
            </div>
            <div className="rounded-xl overflow-hidden border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/40 aspect-[4/3] flex items-center justify-center p-3">
              {resultUrl && (
                <img
                  src={resultUrl}
                  alt={isFr ? 'Agrandie' : 'Upscaled'}
                  className="w-full h-full max-h-full max-w-full object-contain rounded"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mode C : Image Finale Simple */}
      {viewMode === 'single' && (
        <div className="w-full flex items-center justify-center">
          {resultUrl && (
            <img
              src={resultUrl}
              alt={isFr ? 'Résultat Final' : 'Final Result'}
              className="max-h-[560px] sm:max-h-[640px] w-auto max-w-full object-contain rounded-xl shadow-xs select-none"
            />
          )}
        </div>
      )}
    </div>
  );
}
