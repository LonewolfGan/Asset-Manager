import React from 'react';
import { FileCheck, Info, Layers, Sparkles } from 'lucide-react';
import { formatFileSize, type PptxToImagesExecuteOptions } from '@/lib/pptx-to-images-logic';

export interface PptxToImagesOptionsProps {
  options: PptxToImagesExecuteOptions;
  onChange: (options: PptxToImagesExecuteOptions) => void;
  isFr: boolean;
  file?: File | null;
}

export function PptxToImagesOptionsComponent({
  options,
  onChange,
  isFr,
  file,
}: PptxToImagesOptionsProps) {
  const currentFormat = options.format || 'png';
  const currentDpi = options.dpi || 150;

  return (
    <div className="w-full space-y-4">
      {/* 1. Carte informative de restitution sémantique */}
      <div className="p-4 rounded-xl border border-border/60 bg-base flex items-start gap-3 transition-colors">
        <Layers className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            {isFr
              ? 'Extraction haute résolution & archive ZIP ordonnée'
              : 'High-Resolution Extraction & Ordered ZIP Archive'}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {isFr
              ? 'Chaque diapositive de votre présentation PowerPoint est fidèlement convertie en image haute définition, puis assemblée dans une archive ZIP structurée (slide_01, slide_02...).'
              : 'Every slide in your PowerPoint presentation is faithfully converted into a high-definition image, then bundled into an organized ZIP archive (slide_01, slide_02...).'}
          </p>
        </div>
      </div>

      {/* 2. Contrôles de configuration : Format & Résolution */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Format d'export */}
        <div className="p-3.5 rounded-xl border border-border/60 bg-base space-y-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            {isFr ? "Format d'image" : 'Image Format'}
          </div>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-surface border border-border/40">
            <button
              type="button"
              onClick={() => onChange({ ...options, format: 'png' })}
              className={`py-1.5 px-3 rounded-md text-xs font-semibold tracking-wide transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                currentFormat === 'png'
                  ? 'bg-accent text-accent-foreground shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              PNG
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...options, format: 'jpeg' })}
              className={`py-1.5 px-3 rounded-md text-xs font-semibold tracking-wide transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                currentFormat === 'jpeg'
                  ? 'bg-accent text-accent-foreground shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              JPG
            </button>
          </div>
          <p className="text-[10px] text-zinc-400">
            {currentFormat === 'png'
              ? isFr ? 'Qualité maximale sans perte' : 'Lossless maximum clarity'
              : isFr ? 'Format compressé standard' : 'Standard compressed size'}
          </p>
        </div>

        {/* Résolution DPI */}
        <div className="p-3.5 rounded-xl border border-border/60 bg-base space-y-2">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            {isFr ? 'Résolution de rendu' : 'Rendering Resolution'}
          </div>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-surface border border-border/40">
            <button
              type="button"
              onClick={() => onChange({ ...options, dpi: 150 })}
              className={`py-1.5 px-3 rounded-md text-xs font-semibold tracking-wide transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                currentDpi === 150
                  ? 'bg-accent text-accent-foreground shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              150 DPI
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...options, dpi: 300 })}
              className={`py-1.5 px-3 rounded-md text-xs font-semibold tracking-wide transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer ${
                currentDpi === 300
                  ? 'bg-accent text-accent-foreground shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              300 DPI
            </button>
          </div>
          <p className="text-[10px] text-zinc-400">
            {currentDpi === 150
              ? isFr ? 'Affichage web et présentations (Standard)' : 'Web & screens (Standard)'
              : isFr ? 'Impression et projection ultra nette (Haute définition)' : 'Print & ultra sharp projection'}
          </p>
        </div>
      </div>

      {/* 3. Métriques du document source */}
      {file && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-xl border border-border/60 bg-base">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {isFr ? 'Format détecté' : 'Detected Format'}
            </div>
            <div className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100 mt-0.5 flex items-center gap-1.5 truncate">
              <FileCheck className="w-3.5 h-3.5 text-accent shrink-0" />
              <span className="truncate">{file.name}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl border border-border/60 bg-base">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {isFr ? 'Taille du fichier' : 'File Size'}
            </div>
            <div className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
              {formatFileSize(file.size)}
            </div>
          </div>

          <div className="p-3 rounded-xl border border-border/60 bg-base col-span-2 sm:col-span-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {isFr ? 'Extraction' : 'Extraction'}
            </div>
            <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {isFr ? 'Multi-diapositives' : 'Multi-slide batch'}
            </div>
          </div>
        </div>
      )}

      {/* 4. Note de restitution */}
      <div className="flex items-start gap-2 p-3 rounded-xl bg-accent/5 border border-accent/20 text-[11px] text-zinc-600 dark:text-zinc-400">
        <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
        <span>
          {isFr
            ? 'Archive ZIP résultante contenant toutes les diapositives au format sélectionné, compatible Windows, macOS et Linux.'
            : 'Resulting ZIP archive containing all extracted slides in the chosen format, compatible across Windows, macOS, and Linux.'}
        </span>
      </div>
    </div>
  );
}
