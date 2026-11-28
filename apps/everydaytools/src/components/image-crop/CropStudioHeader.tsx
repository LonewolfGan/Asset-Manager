import React from 'react';
import { ArrowLeft, Focus, Maximize2 } from 'lucide-react';
import { ActionTooltip } from '@/components/ui/tooltip';
import { getFileFormatIcon } from '@/lib/file-format-icon';
import { formatBytes } from '@/lib/utils';
import type { ConversionFormat } from '@/components/conversion';
import { CropActionDock, type CropOutputFormat } from './CropActionDock';

export interface CropStudioHeaderProps {
  file: File;
  origW: number;
  origH: number;
  imageFormat: ConversionFormat;
  onFullReset: () => void;
  onCenterCrop: () => void;
  onMaximizeCrop: () => void;
  isProcessing: boolean;
  disabled: boolean;
  onCropWithFormat: (format: CropOutputFormat) => void;
  onFastCrop: () => void;
  onOpenMoreActions?: () => void;
  isFr: boolean;
}

export function CropStudioHeader({
  file,
  origW,
  origH,
  imageFormat,
  onFullReset,
  onCenterCrop,
  onMaximizeCrop,
  isProcessing,
  disabled,
  onCropWithFormat,
  onFastCrop,
  onOpenMoreActions,
  isFr,
}: CropStudioHeaderProps) {
  return (
    <div
      data-testid="crop-studio-header"
      className="w-full flex items-center justify-between gap-3 pb-3.5 border-b border-zinc-200/80 dark:border-white/10 flex-wrap"
    >
      {/* 1. Gauche : Retour Dropzone & Informations sur l'image */}
      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2.5 min-w-0 order-1">
        <div className="flex items-center gap-2.5 min-w-0">
          <ActionTooltip label={isFr ? "Changer d'image" : 'Change image'}>
            <button
              type="button"
              data-testid="crop-back-btn"
              onClick={onFullReset}
              className="flex items-center gap-1.5 h-8 px-2 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isFr ? "Changer d'image" : 'Change image'}
              </span>
            </button>
          </ActionTooltip>

          <div className="h-5 w-px bg-zinc-200 dark:bg-white/10 shrink-0" />

          <div className="flex items-center gap-2 min-w-0">
            <img
              src={getFileFormatIcon(file, imageFormat.icon)}
              alt="Format"
              className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0 drop-shadow-2xs"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate max-w-[130px] sm:max-w-[200px] leading-tight">
                {file.name}
              </span>
              <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 leading-tight">
                {origW > 0 && origH > 0 ? `${origW}×${origH} · ` : ''}
                {formatBytes(file.size)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Centre : Actions rapides de cadrage (Centrer & Plein cadre) */}
      <div className="w-full sm:w-auto flex items-center justify-center order-2 lg:order-2">
        <div className="inline-flex items-center h-8 rounded-lg border border-zinc-200/80 dark:border-white/10 bg-zinc-100/70 dark:bg-zinc-900/60 p-0.5 shadow-2xs shrink-0">
          <ActionTooltip label={isFr ? 'Centrer le cadre' : 'Center crop'}>
            <button
              type="button"
              data-testid="crop-center-btn"
              onClick={onCenterCrop}
              className="flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-white dark:hover:bg-zinc-800 transition-[color,background-color,box-shadow,transform] duration-150 cursor-pointer active:scale-[0.98]"
            >
              <Focus className="w-3.5 h-3.5" />
              <span>{isFr ? 'Centrer' : 'Center'}</span>
            </button>
          </ActionTooltip>
          <div className="h-4 w-px bg-zinc-200 dark:bg-white/10 shrink-0" />
          <ActionTooltip label={isFr ? 'Sélectionner toute la surface' : 'Select entire surface'}>
            <button
              type="button"
              data-testid="crop-maximize-btn"
              onClick={onMaximizeCrop}
              className="flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-white dark:hover:bg-zinc-800 transition-[color,background-color,box-shadow,transform] duration-150 cursor-pointer active:scale-[0.98]"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{isFr ? 'Plein cadre' : 'Full frame'}</span>
            </button>
          </ActionTooltip>
        </div>
      </div>

      {/* 3. Droite : Action Dock unifié */}
      <div className="w-full lg:w-auto order-3 lg:order-3">
        <CropActionDock
          isProcessing={isProcessing}
          disabled={disabled}
          onCropWithFormat={onCropWithFormat}
          onFastCrop={onFastCrop}
          onOpenMoreActions={onOpenMoreActions}
          isFr={isFr}
        />
      </div>
    </div>
  );
}
