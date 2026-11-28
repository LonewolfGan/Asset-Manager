import React from 'react';
import { FileText, Layout, Maximize2, ShieldCheck } from 'lucide-react';
import type { PageSizeOption, PageOrientation, PageMarginOption } from '@/lib/image-to-pdf-logic';

export interface ImageToPdfOptionsProps {
  pageSize: PageSizeOption;
  onPageSizeChange: (size: PageSizeOption) => void;
  orientation: PageOrientation;
  onOrientationChange: (orientation: PageOrientation) => void;
  margin: PageMarginOption;
  onMarginChange: (margin: PageMarginOption) => void;
  outputFilename: string;
  onOutputFilenameChange: (name: string) => void;
  disabled?: boolean;
  isFr: boolean;
}

export function ImageToPdfOptionsComponent({
  pageSize,
  onPageSizeChange,
  orientation,
  onOrientationChange,
  margin,
  onMarginChange,
  outputFilename,
  onOutputFilenameChange,
  disabled = false,
  isFr,
}: ImageToPdfOptionsProps) {
  return (
    <div className="w-full space-y-4">
      {/* Page Size & Layout Selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
          <Layout className="w-3.5 h-3.5 text-emerald-500" />
          {isFr ? 'Format des pages' : 'Page format'}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPageSizeChange('fit')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium border transition-colors active:scale-[0.98] ${
              pageSize === 'fit'
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'bg-zinc-100 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>{isFr ? 'Adapter à l’image' : 'Fit to image'}</span>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPageSizeChange('a4')}
            className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium border transition-colors active:scale-[0.98] ${
              pageSize === 'a4'
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'bg-zinc-100 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{isFr ? 'Standard A4' : 'A4 standard'}</span>
          </button>
        </div>
      </div>

      {/* A4 sub-options (Orientation & Margins) */}
      {pageSize === 'a4' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-zinc-200/60 dark:border-zinc-800/60">
          {/* Orientation */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {isFr ? 'Orientation' : 'Orientation'}
            </span>
            <div className="grid grid-cols-3 gap-1">
              {(['auto', 'portrait', 'landscape'] as PageOrientation[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  disabled={disabled}
                  onClick={() => onOrientationChange(mode)}
                  className={`py-1.5 px-2 rounded-md text-[11px] font-medium border transition-colors active:scale-[0.98] ${
                    orientation === mode
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-900 border-transparent'
                      : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700/60 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {mode === 'auto'
                    ? isFr ? 'Auto' : 'Auto'
                    : mode === 'portrait'
                    ? isFr ? 'Portrait' : 'Portrait'
                    : isFr ? 'Paysage' : 'Landscape'}
                </button>
              ))}
            </div>
          </div>

          {/* Margins */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {isFr ? 'Marges' : 'Margins'}
            </span>
            <div className="grid grid-cols-3 gap-1">
              {(['none', 'small', 'normal'] as PageMarginOption[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  disabled={disabled}
                  onClick={() => onMarginChange(m)}
                  className={`py-1.5 px-2 rounded-md text-[11px] font-medium border transition-colors active:scale-[0.98] ${
                    margin === m
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-900 border-transparent'
                      : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700/60 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {m === 'none'
                    ? isFr ? 'Sans' : 'None'
                    : m === 'small'
                    ? isFr ? 'Étroites' : 'Small'
                    : isFr ? 'Normales' : 'Normal'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Output Filename */}
      <div className="space-y-1.5 pt-1">
        <label className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
          {isFr ? 'Nom du fichier PDF' : 'PDF filename'}
        </label>
        <input
          type="text"
          disabled={disabled}
          value={outputFilename}
          onChange={(e) => onOutputFilenameChange(e.target.value)}
          placeholder={isFr ? 'images_combine.pdf' : 'combined_images.pdf'}
          className="w-full text-xs px-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700/60 text-zinc-800 dark:text-zinc-200 focus:outline-hidden focus:ring-1 focus:ring-emerald-500/50"
        />
      </div>

      {/* Privacy guarantee indicator */}
      <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-[11px] text-emerald-700 dark:text-emerald-300">
        <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-500" />
        <span>
          {isFr
            ? 'Assemblage 100% privé dans votre navigateur pour JPEG/PNG.'
            : '100% private assembly directly in your browser for JPEG/PNG.'}
        </span>
      </div>
    </div>
  );
}
