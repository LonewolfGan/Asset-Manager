import React, { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Download, RotateCcw, ArrowRight, ChevronDown, Eye, Copy } from 'lucide-react';
import { formatBytes } from '@/lib/utils';
import { ActionTooltip } from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useLocale } from '@/hooks/use-locale';
import type { ConversionFormat } from './types';

export interface ConversionResultProps {
  targetFormat: ConversionFormat;
  resultFileName: string;
  resultFileSize?: number;
  resultMetadataText?: string;
  /**
   * Optional custom download button label. In the unified 2-button dock,
   * standard localized labels ('Télécharger' / 'Download') are used to maintain
   * uniform layout width across all conversion tools.
   */
  downloadBtnLabel?: string;
  resetBtnLabel?: string;
  onDownload: () => void;
  onReset?: () => void;
  onOpenNextAction?: () => void;
  nextActionLabel?: string;
  onPreview?: () => void;
  previewLabel?: string;
  onCopy?: () => void;
  copyLabel?: string;
  extraActions?: ReactNode;
  /** Optional custom color for primary download button; defaults to targetFormat.color */
  downloadBtnColor?: string;
  children?: ReactNode;
  isFr?: boolean;
}

export const ConversionResult: React.FC<ConversionResultProps> = ({
  targetFormat,
  resultFileName,
  resultFileSize,
  resultMetadataText,
  downloadBtnLabel: _ignoredDownloadLabel,
  resetBtnLabel,
  onDownload,
  onReset,
  onOpenNextAction,
  nextActionLabel,
  onPreview,
  previewLabel,
  onCopy,
  copyLabel,
  extraActions,
  downloadBtnColor,
  children,
  isFr: propIsFr,
}) => {
  const { isFr: localeIsFr } = useLocale();
  const isFr = propIsFr ?? localeIsFr;

  const metadata =
    resultMetadataText ??
    (resultFileSize !== undefined
      ? `${isFr ? 'Fichier' : 'File'} ${targetFormat.name} ${isFr ? 'prêt' : 'ready'} \u00B7 ${formatBytes(resultFileSize)}`
      : `${isFr ? 'Fichier' : 'File'} ${targetFormat.name} ${isFr ? 'prêt' : 'ready'}`);

  const primaryBg = downloadBtnColor ?? targetFormat.color;
  const defaultNextActionLabel = isFr ? 'Actions suivantes' : 'Next actions';
  const downloadText = isFr ? 'Télécharger' : 'Download';
  const moreActionsText = isFr ? "Plus d'actions" : "More actions";
  const defaultResetLabel = isFr ? 'Convertir un autre document' : 'Convert another file';

  const hasSecondaryActions = Boolean(
    onOpenNextAction || onPreview || onCopy || extraActions || onReset
  );

  return (
    <motion.div
      key="result-scene"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
      className="w-full py-10 sm:py-16 flex flex-col items-center text-center"
    >
      {/* Heroic Target Vector (Unboxed, Free-Standing) */}
      <div className="relative mb-5 flex items-center justify-center">
        <img
          src={targetFormat.icon}
          alt={targetFormat.name}
          className="relative w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-md hover:scale-105 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
        />
      </div>

      {/* File Identification */}
      {resultFileName.length > 25 ? (
        <ActionTooltip label={resultFileName} side="top">
          <h3 className="w-full max-w-[85vw] sm:max-w-xl text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100 truncate px-4 mb-2 cursor-default">
            {resultFileName}
          </h3>
        </ActionTooltip>
      ) : (
        <h3 className="w-full max-w-[85vw] sm:max-w-xl text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100 truncate px-4 mb-2">
          {resultFileName}
        </h3>
      )}
      <p className="w-full max-w-[85vw] sm:max-w-xl text-sm font-mono text-zinc-500 dark:text-zinc-400 mb-8 truncate px-4">
        {metadata}
      </p>

      {/* 2-Button Interactive Dock (Strictly Harmonized Download + Actions Dropdown) */}
      <div className="flex items-center justify-center gap-3 w-full max-w-md mx-auto mb-8 px-4">
        {/* 1. Primary Download Button */}
        <button
          type="button"
          onClick={onDownload}
          data-testid="conversion-result-download-btn"
          className="flex-1 whitespace-nowrap h-12 px-6 rounded-xl text-white font-medium text-sm sm:text-base shadow-sm hover:brightness-105 active:scale-[0.98] transition-[transform,filter] duration-150 flex items-center justify-center gap-2.5 cursor-pointer select-none"
          style={{
            backgroundColor: primaryBg,
          }}
        >
          <Download size={16} strokeWidth={2.2} className="shrink-0" />
          <span className="whitespace-nowrap">{downloadText}</span>
        </button>

        {/* 2. Actions Dropdown Menu */}
        {hasSecondaryActions && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                data-testid="conversion-result-actions-dropdown-btn"
                className="whitespace-nowrap shrink-0 h-12 px-4 sm:px-5 rounded-xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-neutral-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-medium text-sm sm:text-base active:scale-[0.98] transition-[transform,background-color,border-color] duration-150 flex items-center justify-center gap-2 shadow-xs cursor-pointer select-none"
              >
                <span className="whitespace-nowrap">{moreActionsText}</span>
                <ChevronDown size={14} strokeWidth={2} className="text-zinc-400 dark:text-zinc-500 shrink-0" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 p-1 rounded-xl border border-zinc-200/90 dark:border-white/10 bg-white/95 dark:bg-[#121216]/95 backdrop-blur-md shadow-xl [&_button]:!h-auto [&_button]:!px-3 [&_button]:!py-2 [&_button]:!rounded-lg [&_button]:!border-0 [&_button]:!shadow-none [&_button]:!bg-transparent [&_button]:!text-xs sm:[&_button]:!text-sm [&_button]:!font-medium [&_button]:hover:!bg-zinc-100 dark:[&_button]:hover:!bg-zinc-800/60 [&_button]:!w-full [&_button]:!justify-start [&_button]:!text-zinc-700 dark:[&_button]:!text-zinc-300 [&_button]:hover:!text-zinc-950 dark:[&_button]:hover:!text-white"
            >
              {/* Next actions follow-up item */}
              {onOpenNextAction && (
                <DropdownMenuItem
                  onClick={onOpenNextAction}
                  data-testid="conversion-result-next-action-item"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60 cursor-pointer select-none outline-none transition-colors duration-100"
                >
                  <ArrowRight size={14} strokeWidth={2} className="text-zinc-400 dark:text-zinc-500 shrink-0" />
                  <span>{nextActionLabel ?? defaultNextActionLabel}</span>
                </DropdownMenuItem>
              )}

              {/* Optional preview item */}
              {onPreview && (
                <DropdownMenuItem
                  onClick={onPreview}
                  data-testid="conversion-result-preview-item"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60 cursor-pointer select-none outline-none transition-colors duration-100"
                >
                  <Eye size={14} strokeWidth={2} className="text-zinc-400 dark:text-zinc-500 shrink-0" />
                  <span>{previewLabel ?? (isFr ? 'Aperçu du résultat' : 'Preview result')}</span>
                </DropdownMenuItem>
              )}

              {/* Optional copy item */}
              {onCopy && (
                <DropdownMenuItem
                  onClick={onCopy}
                  data-testid="conversion-result-copy-item"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60 cursor-pointer select-none outline-none transition-colors duration-100"
                >
                  <Copy size={14} strokeWidth={2} className="text-zinc-400 dark:text-zinc-500 shrink-0" />
                  <span>{copyLabel ?? (isFr ? 'Copier le contenu' : 'Copy content')}</span>
                </DropdownMenuItem>
              )}

              {/* Optional extra actions */}
              {extraActions}

              {/* Separator before reset/cycle */}
              {(onOpenNextAction || onPreview || onCopy || extraActions) && onReset && (
                <DropdownMenuSeparator className="my-1 bg-zinc-200/80 dark:bg-white/10" />
              )}

              {/* Reset / Convert another */}
              {onReset && (
                <DropdownMenuItem
                  onClick={onReset}
                  data-testid="conversion-result-reset-item"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60 cursor-pointer select-none outline-none transition-colors duration-100"
                >
                  <RotateCcw size={14} strokeWidth={2} className="shrink-0" />
                  <span>{resetBtnLabel || defaultResetLabel}</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Optional Children (e.g. inline drawer or modal if needed) */}
      {children}
    </motion.div>
  );
};
