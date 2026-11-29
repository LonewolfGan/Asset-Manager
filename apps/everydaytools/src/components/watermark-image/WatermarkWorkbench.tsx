import React from 'react';
import { motion } from 'framer-motion';
import { StudioCommandBar } from '@workspace/ui';
import { getFileFormatIcon } from '@/lib/file-format-icon';
import { ActionTooltip } from '@/components/ui/tooltip';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Download, ChevronDown, Loader2, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { WatermarkCanvasViewport } from './WatermarkCanvasViewport';
import { WatermarkControlPanel } from './WatermarkControlPanel';
import type {
  WatermarkConfig,
  OutputFormat,
  NinePointPosition,
  FontOption,
} from '@/lib/watermark-logic';

export interface WatermarkWorkbenchProps {
  file: File;
  originalDims: { w: number; h: number } | null;
  config: WatermarkConfig;
  setConfig: React.Dispatch<React.SetStateAction<WatermarkConfig>>;
  onTogglePosition: (pos: NinePointPosition) => void;
  selectedFont: FontOption;
  colorSwatches: Array<{ hex: string; label: string }>;
  hasModifications: boolean;
  isHoldingOriginal: boolean;
  setIsHoldingOriginal: (v: boolean) => void;
  isExportMenuOpen: boolean;
  setIsExportMenuOpen: (v: boolean) => void;
  isExporting: boolean;
  error: string | null;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  viewportContainerRef: React.RefObject<HTMLDivElement | null>;
  isFr: boolean;
  onFullReset: () => void;
  onResetConfig: () => void;
  onExportWithFormat: (fmt: OutputFormat) => void;
  onOpenMoreActions?: () => void;
}

const EXPORT_FORMATS: {
  value: OutputFormat;
  label: string;
  ext: string;
  descFr: string;
  descEn: string;
}[] = [
  {
    value: 'png',
    label: 'PNG',
    ext: 'png',
    descFr: 'Sans perte avec transparence',
    descEn: 'Lossless with transparency',
  },
  {
    value: 'jpeg',
    label: 'JPEG',
    ext: 'jpg',
    descFr: 'Compression photo universelle',
    descEn: 'Universal photo compression',
  },
  {
    value: 'webp',
    label: 'WebP',
    ext: 'webp',
    descFr: 'Format moderne ultra-léger',
    descEn: 'Modern lightweight format',
  },
];

export const WatermarkWorkbench: React.FC<WatermarkWorkbenchProps> = ({
  file,
  originalDims,
  config,
  setConfig,
  onTogglePosition,
  selectedFont,
  colorSwatches,
  hasModifications,
  isHoldingOriginal,
  setIsHoldingOriginal,
  isExportMenuOpen,
  setIsExportMenuOpen,
  isExporting,
  error,
  canvasRef,
  viewportContainerRef,
  isFr,
  onFullReset,
  onResetConfig,
  onExportWithFormat,
  onOpenMoreActions,
}) => {
  return (
    <motion.div
      key="watermark-studio"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
      className="w-full space-y-4"
    >
      <StudioCommandBar
        meta={{
          name: file.name,
          size: file.size,
          icon: getFileFormatIcon(file, '/icons/image.svg'),
          dimensions: originalDims ? { width: originalDims.w, height: originalDims.h } : undefined,
        }}
        onReset={onFullReset}
        resetLabel={isFr ? "Changer d'image" : 'Change image'}
        isModified={hasModifications}
        onResetChanges={onResetConfig}
        centerControls={
          <ActionTooltip
            label={
              isFr
                ? 'Maintenir enfoncé pour voir sans filigrane (Touche Espace)'
                : 'Hold to view without watermark (Space key)'
            }
          >
            <button
              type="button"
              onMouseDown={() => setIsHoldingOriginal(true)}
              onMouseUp={() => setIsHoldingOriginal(false)}
              onTouchStart={() => setIsHoldingOriginal(true)}
              onTouchEnd={() => setIsHoldingOriginal(false)}
              className="hidden md:flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors cursor-pointer select-none"
            >
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-mono text-[11px] transition-colors',
                  isHoldingOriginal
                    ? 'bg-[#FF6B35] text-white border-transparent'
                    : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200/80 dark:border-white/10 text-zinc-700 dark:text-zinc-300'
                )}
              >
                {isFr ? 'Espace' : 'Space'}
              </span>
              <span>
                {isHoldingOriginal
                  ? isFr
                    ? 'Original affiché'
                    : 'Original shown'
                  : isFr
                    ? 'Maintenir pour voir sans filigrane'
                    : 'Hold to view without watermark'}
              </span>
            </button>
          </ActionTooltip>
        }
        actionSlot={
          <div className="flex items-center gap-2">
            <Popover open={isExportMenuOpen} onOpenChange={setIsExportMenuOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  disabled={isExporting}
                  className="flex items-center gap-2 h-9 px-4 rounded-xl font-semibold text-xs text-white dark:text-zinc-950 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white active:scale-[0.98] transition-[color,background-color,border-color,opacity,box-shadow,transform] cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{isFr ? 'Exportation...' : 'Exporting...'}</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>{isFr ? 'Exporter' : 'Export'}</span>
                      <ChevronDown
                        className={cn(
                          'w-3 h-3 transition-transform duration-200',
                          isExportMenuOpen && 'rotate-180'
                        )}
                      />
                    </>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-64 p-1">
                <div className="px-3 py-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 border-b border-black/[0.05] dark:border-white/5">
                  {isFr ? "Choisir le format d'image" : 'Choose image format'}
                </div>
                {EXPORT_FORMATS.map((fmt) => (
                  <button
                    key={fmt.value}
                    type="button"
                    onClick={() => onExportWithFormat(fmt.value)}
                    className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 rounded-lg transition-colors cursor-pointer group"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs font-semibold whitespace-nowrap text-zinc-900 dark:text-zinc-100">
                        Image {fmt.label}{' '}
                        <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 font-normal">
                          (.{fmt.ext})
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                        {isFr ? fmt.descFr : fmt.descEn}
                      </div>
                    </div>
                    <Download className="w-3.5 h-3.5 text-zinc-400 group-hover:text-foreground transition-colors shrink-0" />
                  </button>
                ))}
              </PopoverContent>
            </Popover>

            {onOpenMoreActions && (
              <button
                type="button"
                onClick={onOpenMoreActions}
                data-testid="watermark-more-actions-btn"
                disabled={isExporting}
                className="flex items-center gap-1.5 h-9 px-3 rounded-xl border border-zinc-200/80 dark:border-white/10 bg-zinc-100 dark:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-700/60 transition-transform active:scale-[0.98] cursor-pointer shadow-xs disabled:opacity-50 select-none"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                <span>{isFr ? "Plus d'actions" : 'More actions'}</span>
              </button>
            )}
          </div>
        }
      />

      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <WatermarkCanvasViewport
          canvasRef={canvasRef}
          viewportContainerRef={viewportContainerRef}
          error={error}
          isFr={isFr}
        />

        <WatermarkControlPanel
          config={config}
          setConfig={setConfig}
          onTogglePosition={onTogglePosition}
          selectedFont={selectedFont}
          colorSwatches={colorSwatches}
          isFr={isFr}
        />
      </div>
    </motion.div>
  );
};
