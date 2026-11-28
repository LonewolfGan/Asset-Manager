import React from 'react';
import { CompareReveal } from '@/components/ui/compare-reveal';

export interface FiltersViewportProps {
  previewUrl: string;
  cssFilterString: string;
  viewMode: 'split' | 'direct';
  isHoldingOriginal: boolean;
  setIsHoldingOriginal?: (holding: boolean) => void;
  error: string | null;
  isFr: boolean;
}

export function FiltersViewport({
  previewUrl,
  cssFilterString,
  viewMode,
  isHoldingOriginal,
  error,
  isFr,
}: FiltersViewportProps) {
  return (
    <div className="w-full space-y-2">
      <div
        className="relative w-full min-h-[300px] h-[400px] sm:h-[500px] lg:h-[600px] rounded-2xl overflow-hidden bg-[#F0F0EE] dark:bg-[#0c0c0e] border border-zinc-200/80 dark:border-white/10 flex items-center justify-center select-none shadow-xs text-black/[0.10] dark:text-white/[0.08]"
        style={{
          backgroundImage: 'radial-gradient(circle, currentColor 1.5px, transparent 1.5px)',
          backgroundSize: '16px 16px',
        }}
      >
        {viewMode === 'split' ? (
          <CompareReveal
            before={
              <img
                src={previewUrl}
                alt={isFr ? 'Avant' : 'Before'}
                draggable={false}
                className="w-full h-full object-contain"
              />
            }
            after={
              <img
                src={previewUrl}
                alt={isFr ? 'Après' : 'After'}
                draggable={false}
                style={{ filter: cssFilterString }}
                className="w-full h-full object-contain"
              />
            }
            labels={[isFr ? 'Avant' : 'Before', isFr ? 'Après' : 'After']}
            className="!aspect-auto h-full w-full border-none rounded-none bg-transparent"
          />
        ) : (
          <div className="relative w-full h-full flex items-center justify-center p-3 sm:p-4">
            <img
              src={previewUrl}
              alt={isFr ? 'Photo étalonnée' : 'Graded photo'}
              draggable={false}
              style={{
                filter: isHoldingOriginal ? 'none' : cssFilterString,
                transition: 'filter 120ms ease-out',
              }}
              className="max-h-full max-w-full object-contain select-none shadow-2xl rounded-lg"
            />
          </div>
        )}
      </div>

      {error && (
        <div className="w-full text-xs text-red-500 py-1 font-medium">{error}</div>
      )}
    </div>
  );
}
