import React from 'react';

export interface WatermarkCanvasViewportProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  viewportContainerRef: React.RefObject<HTMLDivElement | null>;
  error: string | null;
  isFr?: boolean;
}

export function WatermarkCanvasViewport({
  canvasRef,
  viewportContainerRef,
  error,
}: WatermarkCanvasViewportProps) {
  return (
    <div className="lg:col-span-8 flex flex-col space-y-2">
      <div
        ref={viewportContainerRef}
        className="relative w-full min-h-[280px] h-[360px] sm:h-[480px] lg:h-[580px] rounded-2xl overflow-hidden bg-[#F0F0EE] dark:bg-[#0c0c0e] border border-zinc-200/80 dark:border-white/10 flex items-center justify-center p-3 sm:p-4 select-none shadow-xs text-black/[0.10] dark:text-white/[0.08]"
        style={{
          backgroundImage: 'radial-gradient(circle, currentColor 1.5px, transparent 1.5px)',
          backgroundSize: '16px 16px',
        }}
      >
        {/* Interactive Canvas - 100% propre, sans aucun bouton flottant intrusif */}
        <canvas
          ref={canvasRef}
          className="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
        />
      </div>

      {error && (
        <div className="w-full text-xs text-red-500 py-1 font-medium">{error}</div>
      )}
    </div>
  );
}
