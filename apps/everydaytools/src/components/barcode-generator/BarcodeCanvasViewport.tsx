import React from 'react';
import { Barcode } from 'lucide-react';
import type { BarcodeValidationResult } from '@/lib/barcode-logic';
import type { BarcodeBackgroundMode } from '@/hooks/use-barcode-generator-state';

interface BarcodeCanvasViewportProps {
  zoomLevel: number;
  onZoomChange: (zoom: number) => void;
  validation: BarcodeValidationResult;
  backgroundMode: BarcodeBackgroundMode;
  svgRef: React.RefObject<SVGSVGElement | null>;
  isFr: boolean;
}

export function BarcodeCanvasViewport({
  zoomLevel,
  onZoomChange,
  validation,
  backgroundMode,
  svgRef,
  isFr,
}: BarcodeCanvasViewportProps) {
  return (
    <div className="relative flex-1 min-h-[300px] sm:min-h-[460px] w-full max-w-full overflow-hidden flex flex-col bg-zinc-100/40 dark:bg-zinc-900/40">
      {/* Contrôles de Zoom (Flottant discret en haut à droite avec z-20 - Desktop uniquement) */}
      <div className="hidden sm:flex absolute top-3 right-3 items-center gap-0.5 p-0.5 rounded-md border border-zinc-200/80 dark:border-white/10 bg-white/95 dark:bg-zinc-900/95 shadow-2xs z-20 backdrop-blur-xs">
        {[100, 150, 200].map((z) => (
          <button
            key={z}
            type="button"
            onClick={() => onZoomChange(z)}
            className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer ${
              zoomLevel === z
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-bold shadow-2xs'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            {z}%
          </button>
        ))}
      </div>

      {!validation.isValid ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-zinc-400 max-w-sm m-auto">
          <Barcode className="w-12 h-12 stroke-[1.2] mb-3 opacity-25" />
          <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
            {isFr ? "En attente d'un code valide" : 'Waiting for valid barcode data'}
          </p>
          <p className="text-xs text-zinc-500">{validation.message}</p>
        </div>
      ) : (
        /* Zone de défilement sécurisée pour le spécimen zoomé */
        <div className="flex-1 w-full overflow-x-auto overflow-y-auto flex p-4 sm:p-8">
          <div className="m-auto p-4 sm:p-6 flex items-center justify-center shrink-0">
            <div
              style={{
                zoom: zoomLevel / 100,
              }}
              className={`relative p-6 sm:p-8 transition-transform duration-200 select-none shrink-0 ${
                backgroundMode === 'transparent'
                  ? 'border border-dashed border-zinc-300 dark:border-zinc-700'
                  : 'bg-white rounded-xl shadow-xs border border-zinc-200/80'
              }`}
            >
              {/* Repères d'angles suisses (+) */}
              <span className="absolute top-1.5 left-1.5 text-zinc-300 dark:text-zinc-600 font-mono text-[10px] leading-none pointer-events-none">
                +
              </span>
              <span className="absolute top-1.5 right-1.5 text-zinc-300 dark:text-zinc-600 font-mono text-[10px] leading-none pointer-events-none">
                +
              </span>
              <span className="absolute bottom-1.5 left-1.5 text-zinc-300 dark:text-zinc-600 font-mono text-[10px] leading-none pointer-events-none">
                +
              </span>
              <span className="absolute bottom-1.5 right-1.5 text-zinc-300 dark:text-zinc-600 font-mono text-[10px] leading-none pointer-events-none">
                +
              </span>

              {/* SVG du Code-barres */}
              <svg ref={svgRef} className="max-w-none h-auto block" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
