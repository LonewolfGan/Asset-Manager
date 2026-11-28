import React from 'react';
import { Download, ChevronDown, Loader2, SlidersHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';

export type CropOutputFormat = 'png' | 'jpeg' | 'webp';

export interface CropFormatOption {
  value: CropOutputFormat;
  label: string;
  ext: string;
  descFr: string;
  descEn: string;
}

export const CROP_FORMAT_OPTIONS: CropFormatOption[] = [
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
    descFr: 'Compression universelle standard',
    descEn: 'Standard universal compression',
  },
  {
    value: 'webp',
    label: 'WebP',
    ext: 'webp',
    descFr: 'Format moderne ultra-léger',
    descEn: 'Modern lightweight format',
  },
];

export interface CropActionDockProps {
  isProcessing: boolean;
  disabled?: boolean;
  onCropWithFormat: (format: CropOutputFormat) => void;
  onFastCrop?: () => void;
  onOpenMoreActions?: () => void;
  isFr: boolean;
}

export function CropActionDock({
  isProcessing,
  disabled = false,
  onCropWithFormat,
  onFastCrop,
  onOpenMoreActions,
  isFr,
}: CropActionDockProps) {
  const handlePrimaryClick = () => {
    if (isProcessing || disabled) return;
    if (onFastCrop) {
      onFastCrop();
    } else {
      onCropWithFormat('png');
    }
  };

  return (
    <div
      data-testid="crop-action-dock"
      className="w-full lg:w-auto inline-flex items-stretch h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 overflow-hidden shrink-0"
    >
      {/* 1. Bouton Action Rapide Recadrer (PNG ou format par défaut) */}
      <button
        type="button"
        data-testid="crop-fast-export"
        disabled={isProcessing || disabled}
        onClick={handlePrimaryClick}
        className="flex-1 lg:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>{isFr ? 'Recadrage...' : 'Cropping...'}</span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5" />
            <span>{isFr ? 'Télécharger le recadrage' : 'Download cropped image'}</span>
          </>
        )}
      </button>

      {/* 2. Menu Déroulant des Formats (PNG, JPEG, WebP) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-testid="crop-dock-dropdown-trigger"
            disabled={isProcessing || disabled}
            aria-label={isFr ? "Choisir le format d'export" : 'Choose export format'}
            className="flex items-center justify-center px-2 bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[calc(100vw-2rem)] max-w-[260px] sm:w-64 p-1">
          <DropdownMenuLabel className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 border-b border-black/[0.05] dark:border-white/5">
            {isFr ? "Format d'exportation" : 'Export format'}
          </DropdownMenuLabel>
          {CROP_FORMAT_OPTIONS.map((fmt) => (
            <DropdownMenuItem
              key={fmt.value}
              onClick={() => onCropWithFormat(fmt.value)}
              className="flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-md cursor-pointer group hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Image {fmt.label}{' '}
                  <span className="font-mono text-[10px] text-zinc-500 font-normal">
                    (.{fmt.ext})
                  </span>
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {isFr ? fmt.descFr : fmt.descEn}
                </span>
              </div>
              <Download className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[var(--accent)] transition-colors shrink-0" />
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* 3. Action Secondaire : Plus d'actions */}
      {onOpenMoreActions && (
        <button
          type="button"
          onClick={onOpenMoreActions}
          data-testid="crop-more-actions-btn"
          disabled={isProcessing || disabled}
          className="flex items-center gap-1.5 px-3 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer select-none disabled:opacity-40"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
          <span>{isFr ? "Plus d'actions" : 'More actions'}</span>
        </button>
      )}
    </div>
  );
}
