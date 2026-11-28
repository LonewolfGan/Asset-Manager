import React from 'react';
import { FileCheck, Info, FileCode } from 'lucide-react';
import { formatFileSize, type HtmlToWordOptions } from '@/lib/html-to-word-logic';

export interface HtmlToWordOptionsProps {
  options: HtmlToWordOptions;
  onChange: (options: HtmlToWordOptions) => void;
  isFr: boolean;
  file?: File | null;
}

export function HtmlToWordOptionsComponent({
  isFr,
  file,
}: HtmlToWordOptionsProps) {
  return (
    <div className="w-full space-y-4">
      {/* 1. Carte informative de restitution sémantique */}
      <div className="p-4 rounded-xl border border-border/60 bg-base flex items-start gap-3 transition-colors">
        <FileCode className="w-5 h-5 text-accent shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            {isFr
              ? 'Reconstitution sémantique Word OpenXML (.docx)'
              : 'Semantic Word OpenXML (.docx) Reconstruction'}
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {isFr
              ? 'Les balises de structure (titres, paragraphes, tableaux, listes), styles CSS et images de votre fichier HTML sont analysés et reconstitués en éléments natifs Word éditables.'
              : 'HTML structural elements (headings, paragraphs, tables, lists), CSS styles, and images are parsed and compiled into native editable Word document objects.'}
          </p>
        </div>
      </div>

      {/* 2. Métriques du document HTML source */}
      {file && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3 rounded-xl border border-border/60 bg-base">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              {isFr ? 'Format détecté' : 'Detected Format'}
            </div>
            <div className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100 mt-0.5 flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-accent" />
              Document HTML (.html)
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

      {/* 3. Note d'information de compatibilité universelle */}
      <div className="flex items-start gap-2 p-3 rounded-xl bg-accent/5 border border-accent/20 text-[11px] text-zinc-600 dark:text-zinc-400">
        <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />
        <span>
          {isFr
            ? 'Document résultant au format standard Office OpenXML (.docx), compatible avec Microsoft Word 2007+, Apple Pages et Google Docs.'
            : 'Resulting document formatted in standard Office OpenXML (.docx), compatible with Microsoft Word 2007+, Apple Pages, and Google Docs.'}
        </span>
      </div>
    </div>
  );
}
