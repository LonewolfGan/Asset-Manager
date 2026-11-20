import React from 'react';
import { FileCheck, Info, BookOpen } from 'lucide-react';
import { formatFileSize, type EpubToWordOptions } from '@/lib/epub-to-word-logic';

export interface EpubToWordOptionsProps {
  options: EpubToWordOptions;
  onChange: (options: EpubToWordOptions) => void;
  isFr: boolean;
  file?: File | null;
}

export function EpubToWordOptionsComponent({
  isFr,
  file,
}: EpubToWordOptionsProps) {
  return (
    <div className="w-full space-y-4">
      {/* 1. Carte informative de restitution sémantique */}
      <div className="p-4 rounded-xl border border-border/60 bg-base flex items-start gap-3 transition-colors">
        <BookOpen className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            {isFr
              ? 'Refusion typographique et synthèse Word DOCX'
              : 'Typographic Reflow & Word DOCX Synthesis'}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {isFr
              ? 'Les chapitres, styles de paragraphes, images et métadonnées du livre EPUB sont assemblés et convertis en document Microsoft Word modifiable avec préservation de la structure.'
              : 'EPUB chapters, paragraph styles, embedded graphics, and book metadata are reflowed into an editable Microsoft Word document preserving headings and continuous text flow.'}
          </p>
        </div>
      </div>

      {/* 2. Métriques du document EPUB source */}
      {file && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-xl border border-border/60 bg-base">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {isFr ? 'Format détecté' : 'Detected Format'}
            </div>
            <div className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100 mt-0.5 flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-accent" />
              {isFr ? 'Livre Numérique EPUB (.epub)' : 'EPUB E-Book (.epub)'}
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
              {isFr ? 'Fidélité de rendu' : 'Rendering Fidelity'}
            </div>
            <div className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {isFr ? 'Haute Fidélité' : 'High Fidelity'}
            </div>
          </div>
        </div>
      )}

      {/* 3. Note de compatibilité OpenXML */}
      <div className="flex items-start gap-2 p-3 rounded-xl bg-accent/5 border border-accent/20 text-[11px] text-zinc-600 dark:text-zinc-400">
        <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
        <span>
          {isFr
            ? 'Document résultant conforme au standard OpenXML (.docx), compatible avec Microsoft Word, Google Docs et les suites bureautiques modernes.'
            : 'Resulting document adheres to the standard OpenXML (.docx) format, compatible with Microsoft Word, Google Docs, and modern office suites.'}
        </span>
      </div>
    </div>
  );
}
