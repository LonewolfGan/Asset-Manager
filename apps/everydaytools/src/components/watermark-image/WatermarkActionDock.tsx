import React from 'react';
import { Download, ChevronDown, Loader2, Image as ImageIcon, FileCheck } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

export interface WatermarkActionDockProps {
  isExporting: boolean;
  isExportMenuOpen?: boolean;
  onExportMenuOpenChange?: (open: boolean) => void;
  onExportWithFormat: (format: 'png' | 'jpeg' | 'webp') => void;
  onFastExport?: () => void;
  isFr: boolean;
}

export function WatermarkActionDock({
  isExporting,
  onExportWithFormat,
  onFastExport,
  isFr,
}: WatermarkActionDockProps) {
  const formats: Array<{
    id: 'png' | 'jpeg' | 'webp';
    ext: string;
    label: string;
    descFr: string;
    descEn: string;
  }> = [
    {
      id: 'png',
      ext: '.png',
      label: 'PNG',
      descFr: 'Sans perte avec transparence',
      descEn: 'Lossless with transparency',
    },
    {
      id: 'jpeg',
      ext: '.jpg',
      label: 'JPEG',
      descFr: 'Compression photo universelle',
      descEn: 'Universal photo compression',
    },
    {
      id: 'webp',
      ext: '.webp',
      label: 'WebP',
      descFr: 'Format moderne ultra-léger',
      descEn: 'Modern lightweight format',
    },
  ];

  const handlePrimaryClick = () => {
    if (isExporting) return;
    if (onFastExport) {
      onFastExport();
    } else {
      onExportWithFormat('png');
    }
  };

  return (
    <div
      data-testid="watermark-action-dock"
      className="w-full lg:w-auto inline-flex items-stretch h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xs divide-x divide-zinc-200/80 dark:divide-white/10 overflow-hidden shrink-0"
    >
      {/* 1. Bouton Action Rapide Exporter (PNG par défaut) */}
      <button
        type="button"
        data-testid="watermark-fast-export"
        disabled={isExporting}
        onClick={handlePrimaryClick}
        className="flex-1 lg:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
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
          </>
        )}
      </button>

      {/* 2. Menu Déroulant des Formats (PNG, JPEG, WebP) */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            data-testid="watermark-dock-dropdown-trigger"
            disabled={isExporting}
            aria-label={isFr ? "Choisir le format d'export" : 'Choose export format'}
            className="flex items-center justify-center px-2 bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors duration-150 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none"
          >
            <ChevronDown className="w-3.5 h-3.5 opacity-90" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-[calc(100vw-2rem)] max-w-[260px] sm:w-60 p-1">
          <DropdownMenuLabel className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {isFr ? "Format d'exportation" : 'Export format'}
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-zinc-200/80 dark:bg-white/10 my-1" />

          {formats.map((fmt) => (
            <DropdownMenuItem
              key={fmt.id}
              onSelect={() => onExportWithFormat(fmt.id)}
              className="flex items-center gap-2.5 px-2.5 py-2 text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg cursor-pointer transition-colors"
            >
              <ImageIcon className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <div className="min-w-0">
                <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1">
                  <span>Image {fmt.label}</span>
                  <span className="text-[10px] font-mono text-zinc-400 font-normal">{fmt.ext}</span>
                </div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {isFr ? fmt.descFr : fmt.descEn}
                </div>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
